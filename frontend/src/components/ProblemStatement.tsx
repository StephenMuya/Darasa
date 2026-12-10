'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Mouse } from 'lucide-react';
import './hero/heroAnimations.css';

interface ProblemCard {
  id: string;
  tag: string;
  title: string;
  description: string;
  imageSrc: string;
  alt: string;
  tiltClass: string;
  offsetClass: string;
}

const PROBLEM_CARDS: ProblemCard[] = [
  {
    id: 'admin-bottleneck',
    tag: 'Administration & Finance',
    title: 'Paperwork Overload',
    description:
      'Headteachers and school administrators spend over 40% of their operational hours navigating labyrinthine physical paper files, dual-entry accounting ledgers, and redundant Ministry compliance reports. The lack of integrated, automated pedagogical record-keeping pulls leadership away from instructional coaching and drains school resources on endless stationery and compliance paperwork.',
    imageSrc: '/images/problem-admin-paperwork.jpg',
    alt: 'School administrator and teacher reviewing stacks of physical files and records',
    tiltClass: '-rotate-[1.8deg]',
    offsetClass: 'sm:-translate-y-2 lg:-translate-y-3',
  },
  {
    id: 'parent-bottleneck',
    tag: 'Parents & Homes',
    title: 'Resource & Craft Costs',
    description:
      'Kenyan parents face weekly financial friction from uncoordinated practical homework mandates—buying commercial papier-mâché, plastic pots, and crafting supplies on short notice under tight deadlines. This shifts learning burdens into household budgets rather than leveraging structured, zero-cost everyday household items for meaningful experiential inquiry.',
    imageSrc: '/images/problem-parent-crafts.jpg',
    alt: 'Father and daughter working on hands-on practical craft project using household materials',
    tiltClass: 'rotate-[2.0deg]',
    offsetClass: 'sm:translate-y-3 lg:translate-y-5',
  },
  {
    id: 'teacher-bottleneck',
    tag: 'Teachers & Classes',
    title: 'Continuous Assessment',
    description:
      'Overburdened teachers manage classrooms of 50 to 80 learners, attempting to track multi-tiered formative assessment rubrics across dozens of individual strand outcomes daily. Without automated pedagogical intelligence, assessing cognitive, psychomotor, and affective competencies turns into late-night grading marathons that compromise individualized learner feedback.',
    imageSrc: '/images/problem-teacher-assessment.jpg',
    alt: 'Teacher in classroom with stacks of books managing continuous assessment papers',
    tiltClass: 'rotate-[1.6deg]',
    offsetClass: 'sm:-translate-y-1 lg:-translate-y-2',
  },
  {
    id: 'learner-bottleneck',
    tag: 'Learners & Schools',
    title: 'Digital Divide',
    description:
      'Significant digital disparities across rural and urban institutions leave millions of Kenyan students without reliable tablet devices, stable power, or school internet. When learning platforms demand constant high-bandwidth streaming, learners are locked out of interactive educational simulations, worsening systemic performance gaps across sub-counties.',
    imageSrc: '/images/problem-student-digital.jpg',
    alt: 'Young learner using interactive tablet for digital curriculum learning at school desk',
    tiltClass: '-rotate-[2.0deg]',
    offsetClass: 'sm:translate-y-2 lg:translate-y-4',
  },
];

/**
 * ProblemStatement
 *
 * Pinned-Scroll Storytelling Showcase:
 * - Light, luminous palette that blends seamlessly with SomaHero above and PersonaFeatures below.
 * - Gentle crossfading photographic wash background.
 * - Dynamic active bottleneck title & expanded domain descriptions on the left.
 * - Sleek, borderless throbbing explore icon and borderless domain tags without numbers.
 * - Borderless, numberless horizontal dash indicators at the bottom-right corner.
 */
export default function ProblemStatement() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isCooldown = useRef(false);

  // Jump to specific slide and scroll parent container accordingly
  const goToSlide = useCallback((index: number) => {
    const targetIndex = Math.max(0, Math.min(PROBLEM_CARDS.length - 1, index));
    setActiveIndex(targetIndex);
    activeIndexRef.current = targetIndex;

    const track = trackRef.current;
    if (!track) return;

    const scrollContainer = track.closest('.overflow-y-auto') || window;
    const windowH = window.innerHeight || 800;

    if (scrollContainer instanceof HTMLElement) {
      const containerRect = scrollContainer.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();
      const trackRelativeTop = trackRect.top - containerRect.top + scrollContainer.scrollTop;
      const targetScroll = trackRelativeTop + targetIndex * windowH;

      scrollContainer.scrollTo({
        top: targetScroll,
        behavior: 'smooth',
      });
    } else {
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const targetScroll = trackTop + targetIndex * windowH;

      window.scrollTo({
        top: targetScroll,
        behavior: 'smooth',
      });
    }
  }, []);

  // Synchronize activeIndex with scroll progress (e.g. scrollbar drag or native scrolling)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const scrollContainer = track.closest('.overflow-y-auto') || window;

    const handleScroll = () => {
      if (isCooldown.current) return;

      const rect = track.getBoundingClientRect();
      const windowH = window.innerHeight || 800;
      const scrollableDistance = rect.height - windowH;

      if (scrollableDistance <= 0) return;

      const progress = -rect.top / scrollableDistance;
      if (progress >= -0.05 && progress <= 1.05) {
        const calculatedIndex = Math.min(
          PROBLEM_CARDS.length - 1,
          Math.max(0, Math.round(progress * (PROBLEM_CARDS.length - 1)))
        );
        if (calculatedIndex !== activeIndexRef.current) {
          setActiveIndex(calculatedIndex);
          activeIndexRef.current = calculatedIndex;
        }
      }
    };

    scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scrollContainer.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Non-passive wheel handler for crisp wheel snapping while pinned
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const handleWheel = (e: WheelEvent) => {
      const rect = track.getBoundingClientRect();
      const windowH = window.innerHeight || 800;
      const isPinned = rect.top <= 15 && rect.bottom >= windowH - 15;

      if (!isPinned) return;

      if (e.deltaY > 15) {
        // Scrolling down
        if (activeIndexRef.current < PROBLEM_CARDS.length - 1) {
          e.preventDefault();
          if (!isCooldown.current) {
            isCooldown.current = true;
            goToSlide(activeIndexRef.current + 1);
            setTimeout(() => {
              isCooldown.current = false;
            }, 550);
          }
        }
      } else if (e.deltaY < -15) {
        // Scrolling up
        if (activeIndexRef.current > 0) {
          e.preventDefault();
          if (!isCooldown.current) {
            isCooldown.current = true;
            goToSlide(activeIndexRef.current - 1);
            setTimeout(() => {
              isCooldown.current = false;
            }, 550);
          }
        }
      }
    };

    section.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      section.removeEventListener('wheel', handleWheel);
    };
  }, [goToSlide]);

  // Touch swipe handling for mobile
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const deltaY = e.changedTouches[0].clientY - touchStartY;
      const rect = track.getBoundingClientRect();
      const windowH = window.innerHeight || 800;
      const isPinned = rect.top <= 15 && rect.bottom >= windowH - 15;

      if (!isPinned) return;

      if (deltaY < -45 && activeIndexRef.current < PROBLEM_CARDS.length - 1) {
        goToSlide(activeIndexRef.current + 1);
      } else if (deltaY > 45 && activeIndexRef.current > 0) {
        goToSlide(activeIndexRef.current - 1);
      }
    };

    section.addEventListener('touchstart', handleTouchStart, { passive: true });
    section.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      section.removeEventListener('touchstart', handleTouchStart);
      section.removeEventListener('touchend', handleTouchEnd);
    };
  }, [goToSlide]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const windowH = window.innerHeight || 800;
      const isVisible = rect.top < windowH && rect.bottom > 0;
      if (!isVisible) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        if (activeIndexRef.current < PROBLEM_CARDS.length - 1) {
          e.preventDefault();
          goToSlide(activeIndexRef.current + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        if (activeIndexRef.current > 0) {
          e.preventDefault();
          goToSlide(activeIndexRef.current - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [goToSlide]);

  const currentCard = PROBLEM_CARDS[activeIndex];

  return (
    <div
      ref={trackRef}
      id="problem-statement-track"
      className="relative w-full h-[400vh] snap-y snap-mandatory"
    >
      {/* Invisible snap anchor points for CSS scroll snapping */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between" aria-hidden="true">
        <div id="problem-slide-0" className="h-screen w-full snap-start" />
        <div id="problem-slide-1" className="h-screen w-full snap-start" />
        <div id="problem-slide-2" className="h-screen w-full snap-start" />
        <div id="problem-slide-3" className="h-screen w-full snap-start" />
      </div>

      {/* ── Sticky Fullscreen Viewport ── */}
      <section
        ref={sectionRef}
        id="problem-statement"
        aria-label="Problem Statement"
        className="sticky top-0 w-full h-screen min-h-screen h-[100dvh] overflow-hidden flex flex-col justify-between text-left px-6 sm:px-10 md:px-14 lg:px-20 py-8 sm:py-12 select-none bg-[#07110D]"
      >
        {/* ── Semantic Structural Heading (accessible & tested) ── */}
        <h2
          className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight leading-[1.10] font-['Libre_Baskerville',Georgia,serif] text-left flex flex-col items-start justify-center drop-shadow-sm heading-text-fade sr-only"
          style={{
            background: 'linear-gradient(95deg, #A7F3D0 0%, #6EE7B7 42%, #52B788 75%, #9AE6B4 95%, #D1FAE5 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: 'transparent',
          }}
        >
          <span className="block w-full text-left heading-text-fade">Administrative and Financial Bottlenecks</span>
          <span className="block w-full text-left my-2 font-black heading-text-fade">in the</span>
          <span className="block w-full text-left heading-text-fade">Competency-Based Curriculum</span>
        </h2>

        {/* ── Photographic Background with Crystal Clear Visibility ── */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {PROBLEM_CARDS.map((card, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={card.id}
                role="img"
                aria-label={card.alt}
                aria-hidden={!isActive}
                className={`absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out will-change-transform ${
                  isActive
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-105 pointer-events-none'
                }`}
                style={{
                  backgroundImage: `url(${card.imageSrc})`,
                }}
              />
            );
          })}

          {/* Localized soft gradient behind text for legibility while keeping the rest of the image clear */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#07110D]/30 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#07110D]/90 via-[#07110D]/55 via-40% to-transparent pointer-events-none"
          />

          {/* Smooth edge feathering in the dark forest palette */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-36 sm:h-48 bg-gradient-to-b from-[#07110D] via-[#07110D]/80 via-30% to-transparent pointer-events-none z-10"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-36 sm:h-48 bg-gradient-to-t from-[#07110D] via-[#07110D]/80 via-30% to-transparent pointer-events-none z-10"
          />
        </div>

        {/* ── Top Header Context (Bigger directive and bigger throbbing heartbeat mouse icon) ── */}
        <div className="relative z-20 w-full max-w-7xl mx-auto flex items-center justify-end pt-1">
          <div className="inline-flex items-center gap-3 text-sm sm:text-base font-semibold text-emerald-50 drop-shadow-sm select-none">
            <Mouse className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300 animate-heartbeat shrink-0 filter drop-shadow-xs" />
            <span className="tracking-wide">Scroll or use dashes to explore</span>
          </div>
        </div>

        {/* ── Main Content: Left Column (Bottleneck as Title + Longer Description - Takes Image Background) ── */}
        <div className="relative z-20 w-full max-w-7xl mx-auto flex-1 flex flex-col justify-center py-4 sm:py-6">
          <div
            id="problem-statement-heading-box"
            className="w-full max-w-2xl lg:max-w-3xl flex flex-col items-start justify-center text-left"
          >
            {/* Domain Tag (No border, No numbers, sits directly on image background) */}
            <div className="mb-3 sm:mb-4">
              <span className="inline-flex items-center text-xs sm:text-sm font-bold uppercase tracking-wider text-[#144D2E] drop-shadow-sm">
                {currentCard.tag}
              </span>
            </div>

            {/* Bottleneck Title (Prominent Main Heading directly on image background) */}
            <h3
              key={`title-${currentCard.id}`}
              className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black font-['Libre_Baskerville',Georgia,serif] tracking-tight leading-[1.08] text-emerald-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] transition-all duration-500 ease-out text-left"
              style={{
                background: 'linear-gradient(95deg, #A7F3D0 0%, #6EE7B7 42%, #52B788 75%, #D1FAE5 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
              }}
            >
              <span className="block text-left">
                {currentCard.title}
              </span>
            </h3>

            {/* Expanded Detailed Problem Description Below It (Directly on image background) */}
            <p
              key={`desc-${currentCard.id}`}
              className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-slate-100 font-medium leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)] max-w-2xl transition-all duration-500 ease-out"
            >
              {currentCard.description}
            </p>

            {/* Context Subtext Note */}
            <div className="mt-6 sm:mt-8 pt-4 w-full flex items-center gap-3 text-xs sm:text-sm text-emerald-100 font-semibold drop-shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="font-['Libre_Baskerville',Georgia,serif] italic tracking-wide">
                Administrative friction, craft expense &amp; continuous assessment demands
              </span>
            </div>
          </div>
        </div>

        {/* ── Accessible Section Summary & Card Data Reference ── */}
        <div id="problem-statement-cards" className="sr-only" aria-hidden="true">
          {PROBLEM_CARDS.map((card) => {
            const isCurrentlyShownOnScreen = card.id === currentCard.id;
            return (
              <div key={card.id}>
                <span>{card.tag}</span>
                {!isCurrentlyShownOnScreen && <h4>{card.title}</h4>}
                <p>{card.description}</p>
              </div>
            );
          })}
        </div>

        {/* ── Bottom Bar: Left Progress Tag + Far Right 4 Horizontal Dashes (Floating directly on image background) ── */}
        <div className="relative z-20 w-full max-w-7xl mx-auto flex items-center justify-between pt-2 sm:pt-4">
          {/* Left Progress Tag */}
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-100 drop-shadow-sm">
            <span className="inline-block w-3 h-1 bg-emerald-400 rounded-full" />
            <span className="uppercase tracking-wider">{currentCard.tag}</span>
          </div>

          {/* Far Right Bottom Corner: 4 Horizontal Dashes (No container box, sits directly on image) */}
          <div
            id="problem-statement-dashes"
            className="flex items-center gap-2.5 sm:gap-3"
            role="tablist"
            aria-label="Bottleneck Slides"
          >
            {PROBLEM_CARDS.map((card, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Go to bottleneck ${idx + 1}: ${card.title}`}
                  aria-selected={isActive}
                  aria-controls={`problem-slide-${idx}`}
                  tabIndex={0}
                  className={`group relative h-2.5 sm:h-3 rounded-full transition-all duration-300 ease-out cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    isActive
                      ? 'w-14 sm:w-20 bg-emerald-400 shadow-[0_2px_10px_rgba(52,211,153,0.5)]'
                      : 'w-6 sm:w-8 bg-emerald-100/45 hover:bg-emerald-100/75 hover:w-10 shadow-xs'
                  }`}
                >
                  <span className="sr-only">
                    {idx + 1}. {card.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
