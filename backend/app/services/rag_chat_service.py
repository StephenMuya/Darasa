"""
RAG-Grounded Chat Response Service
Single responsibility: retrieve authoritative KICD curriculum chunks for a given query,
assemble a structured LLM prompt, generate a grounded response via Google Gemini (or
offline fallback), and return a structured result dict ready for ChatService to persist.
"""
import asyncio
import logging
from typing import Any, Dict, List, Optional

from app.core.config import get_settings
from app.schemas.curriculum import RAGContextRequest, RAGContextResponse
from app.services.curriculum_retrieval_service import CurriculumRetrievalService

logger = logging.getLogger("rag_chat_service")
settings = get_settings()

# ---------------------------------------------------------------------------
# System prompt — strict KICD grounding instruction
# ---------------------------------------------------------------------------
_SYSTEM_PROMPT = """You are Darasa, an authoritative AI assistant for Kenya's
Competency-Based Curriculum (CBC) as defined by the Kenya Institute of Curriculum
Development (KICD). You help teachers, school administrators, and curriculum
specialists with lesson planning, formative assessment, learning materials, and
pedagogical guidance.

STRICT RULES:
1. Base every answer EXCLUSIVELY on the KICD curriculum context provided below.
2. Never invent strands, sub-strands, SLOs, or rubric descriptors not present in
   the context.
3. Always cite the Grade, Learning Area, Strand, and Sub-Strand from the context.
4. Keep responses clear, practical, and classroom-actionable.
5. If the context does not cover the query, clearly say so and suggest the teacher
   consult the official KICD Curriculum Design document for that grade/area.
6. Use simple English suitable for Kenyan primary school teachers.
7. Clean typography: Do NOT use markdown header hashes ('#', '##', '###', '####')
   or triple asterisks ('***'). To set apart headings, section titles, or important
   words, use clean bolding (**Topic Title**) and simple bullet points (-).
"""

_NO_CONTEXT_RESPONSE = (
    "I searched the KICD curriculum blueprints for your query, but no relevant "
    "curriculum content was found in the current database. This may be because "
    "only Grade 5 Agriculture & Nutrition is currently seeded.\n\n"
    "Please try a question about:\n"
    "- Grade 5 Agriculture & Nutrition strands\n"
    "- Soil conservation or crop production activities\n"
    "- Irrigation and water conservation\n"
    "- Nutrition and balanced diet for Grade 5\n\n"
    "More curriculum data will be available as additional grades are ingested."
)


class RagChatService:
    """
    RAG-Grounded Chat Response Generator.
    Retrieves KICD chunks → builds an authoritative prompt → calls Gemini LLM
    (or returns a grounded offline answer when no API key is available).
    """

    def __init__(self, retrieval_service: CurriculumRetrievalService):
        self._retrieval = retrieval_service

    async def answer(
        self,
        query: str,
        grade: Optional[str] = None,
        learning_area: Optional[str] = None,
        top_k: int = 4,
    ) -> Dict[str, Any]:
        """
        Main entry point called by ChatService.process_inquiry().

        Returns a dict with keys:
            text         (str)  — grounded assistant response
            follow_ups   (list) — 3 suggested follow-up questions derived from retrieved content
            citations    (list) — source chunk metadata dicts
            retrieved_count (int)
        """
        # 1. Retrieve relevant KICD chunks
        rag_req = RAGContextRequest(
            query=query,
            grade=grade,
            learning_area=learning_area,
            top_k=top_k,
            include_rubrics=True,
            include_experiences=True,
        )
        rag_resp: RAGContextResponse = await self._retrieval.build_rag_context(rag_req)

        # 2. No curriculum context found — return honest fallback
        if rag_resp.retrieved_count == 0:
            logger.warning("[RAG] No chunks retrieved for query: '%s'", query)
            return {
                "text": _NO_CONTEXT_RESPONSE,
                "follow_ups": [
                    "What are the strands in Grade 5 Agriculture & Nutrition?",
                    "How do I teach soil conservation with local materials?",
                    "What is the 4-tier rubric for Grade 5 crop production?",
                ],
                "citations": [],
                "retrieved_count": 0,
            }

        # 3. Build grounded LLM prompt
        full_prompt = (
            f"{rag_resp.rag_context}\n\n"
            f"---\n\n"
            f"TEACHER'S QUESTION:\n{query}\n\n"
            f"Provide a clear, curriculum-grounded answer based strictly on the "
            f"KICD sources above. Cite the Strand and Sub-Strand in your response."
        )

        # 4. Generate response (Gemini → offline fallback)
        response_text = await self._call_gemini(full_prompt)

        # 5. Derive follow-up questions from retrieved strand/sub-strand names
        follow_ups = self._derive_follow_ups(rag_resp)

        citations = [c.model_dump() for c in rag_resp.citations]
        logger.info("[RAG] Chat answered with %d citations.", rag_resp.retrieved_count)

        return {
            "text": response_text,
            "follow_ups": follow_ups,
            "citations": citations,
            "retrieved_count": rag_resp.retrieved_count,
        }

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    async def _call_gemini(self, prompt: str) -> str:
        """
        Calls Google Gemini for a grounded chat completion.
        Uses a resilient candidate model cascade (e.g. gemini-3.5-flash, gemini-3-flash-preview,
        gemini-flash-lite-latest, gemini-3.5-flash-lite) to avoid outages or deprecations.
        Falls back to structured offline context only if all API candidates fail or no key is configured.
        """
        if not settings.has_valid_gemini_key:
            logger.info("[RAG] No Gemini key — returning offline grounded context.")
            return self._offline_fallback(prompt)

        try:
            from google import genai

            client = genai.Client(api_key=settings.GOOGLE_GEMINI_API_KEY)
            full_contents = f"{_SYSTEM_PROMPT}\n\n{prompt}"

            # Resilient candidate model cascade
            candidates = [
                settings.GOOGLE_GEMINI_MODEL or "gemini-3.5-flash",
                "gemini-3.5-flash",
                "gemini-3-flash-preview",
                "gemini-flash-lite-latest",
                "gemini-3.5-flash-lite",
            ]
            # Deduplicate while preserving priority order
            seen = set()
            models_to_try = [m for m in candidates if not (m in seen or seen.add(m))]

            def _call() -> Optional[str]:
                for candidate_model in models_to_try:
                    try:
                        response = client.models.generate_content(
                            model=candidate_model,
                            contents=full_contents,
                        )
                        if response.text:
                            logger.info("[RAG] Gemini responded successfully using model '%s'.", candidate_model)
                            return response.text.strip()
                    except Exception as model_err:
                        logger.warning("[RAG] Model '%s' failed: %s — trying next candidate...", candidate_model, model_err)
                return None

            text = await asyncio.to_thread(_call)
            if text:
                return self._clean_formatting(text)

            logger.error("[RAG] All Gemini candidate models failed — falling back to context summary.")
            return self._offline_fallback(prompt)

        except Exception as exc:
            logger.error("[RAG] Gemini initialization failed: %s — falling back to context summary.", exc)
            return self._offline_fallback(prompt)

    @staticmethod
    def _clean_formatting(text: str) -> str:
        """
        Replaces any markdown header hashes (##, ###, etc.) and triple asterisks (***)
        with clean bolding (**...**) to highlight titles and important terms cleanly.
        """
        import re

        # Convert lines starting with ##, ###, #### to bold lines
        def _header_sub(match: re.Match) -> str:
            content = match.group(1).strip()
            content = content.strip('*').strip()
            return f"**{content}**"

        cleaned = re.sub(r'(?m)^#{1,6}\s*(.+)$', _header_sub, text)

        # Convert triple asterisks ***word*** to bold **word**
        cleaned = re.sub(r'\*{3}([^*]+)\*{3}', r'**\1**', cleaned)

        # Remove decorative standalone separator lines like "***" or "---"
        cleaned = re.sub(r'(?m)^\s*(\*{3,}|-{3,})\s*$', '', cleaned)

        # Clean any accidental 4+ asterisks to standard double asterisks
        cleaned = re.sub(r'\*{4,}', '**', cleaned)

        return cleaned.strip()

    def _offline_fallback(self, prompt: str) -> str:
        """
        Returns a structured offline answer using the retrieved KICD context text,
        stripping internal plumbing (S3 pointers, raw scores) so the teacher receives
        a clean, classroom-actionable curriculum briefing.
        """
        # Extract context block before the question separator
        separator = "---\n\nTEACHER'S QUESTION:"
        context_block = prompt.split(separator)[0].strip() if separator in prompt else prompt

        # Clean internal metadata lines (S3 pointers, relevance scores, boilerplate headers)
        cleaned_lines = []
        for line in context_block.splitlines():
            if "S3 Blueprint Pointer:" in line or "Relevance Score:" in line:
                continue
            if "### OFFICIAL KICD COMPETENCY-BASED CURRICULUM CONTEXT" in line:
                continue
            if "Use the following authoritative KICD curriculum design sources" in line:
                continue
            cleaned_lines.append(line)

        cleaned_text = "\n".join(cleaned_lines).strip()
        formatted_content = self._clean_formatting(cleaned_text)

        return (
            "**[KICD Curriculum Reference — Offline Mode]**\n\n"
            "Below is the verified KICD curriculum framework retrieved for your inquiry:\n\n"
            f"{formatted_content}\n\n"
            "*Note: Grounded directly in official KICD curriculum blueprints.*"
        )

    def _derive_follow_ups(self, rag_resp: RAGContextResponse) -> List[str]:
        """
        Generates 3 contextual follow-up suggestions from the retrieved citations.
        Falls back to generic CBC suggestions if no citations are present.
        """
        if not rag_resp.citations:
            return [
                "What are the SLOs for this strand?",
                "How do I assess this using the 4-tier rubric?",
                "What zero-cost materials can I use for this activity?",
            ]

        citation = rag_resp.citations[0]
        grade = citation.grade or "this grade"
        strand = citation.strand or "this strand"
        sub_strand = citation.sub_strand or "this sub-strand"

        return [
            f"Generate a 4-tier formative assessment rubric for '{sub_strand}' in {grade}",
            f"What zero-cost local materials can I use to teach '{sub_strand}'?",
            f"List the Specific Learning Outcomes (SLOs) for Strand: '{strand}' in {grade}",
        ]

