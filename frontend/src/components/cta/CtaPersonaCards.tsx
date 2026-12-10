'use client';

import { useState, useCallback, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PERSONA_CARDS } from './ctaTypes';

interface CtaPersonaCardsProps {
  onSelectPrompt: (prompt: string) => void;
}

export default function CtaPersonaCards({ onSelectPrompt }: CtaPersonaCardsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDropping, setIsDropping] = useState(false);
  const [droppingIndex, setDroppingIndex] = useState<number | null>(null);

  // Advance card with smooth dropping exit and stack advance animation
  const advanceCard = useCallback(() => {
    if (isDropping) return;
    setIsDropping(true);
    setDroppingIndex(activeIndex);

    setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % PERSONA_CARDS.length);
      setIsDropping(false);
      setDroppingIndex(null);
    }, 520);
  }, [activeIndex, isDropping]);

  // Previous card navigation
  const prevCard = useCallback(() => {
    if (isDropping) return;
    setActiveIndex((prev) => (prev - 1 + PERSONA_CARDS.length) % PERSONA_CARDS.length);
  }, [isDropping]);

  // Jump to specific card
  const goToCard = useCallback(
    (targetIndex: number) => {
      if (isDropping || targetIndex === activeIndex) return;
      setIsDropping(true);
      setDroppingIndex(activeIndex);

      setTimeout(() => {
        setActiveIndex(targetIndex);
        setIsDropping(false);
        setDroppingIndex(null);
      }, 520);
    },
    [activeIndex, isDropping]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        advanceCard();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        prevCard();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [advanceCard, prevCard]);

  return (
    <div
      id="curriculum"
      className="relative w-full max-w-4xl mx-auto flex flex-col items-center justify-center mt-8 sm:mt-12 lg:mt-14"
    >
      {/* ── Ambient Radial Underwater Caustic Light behind the active card ── */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[460px] md:w-[540px] h-[340px] sm:h-[460px] md:h-[540px] rounded-full blur-3xl pointer-events-none select-none opacity-40 transition-all duration-700"
        style={{
          background:
            activeIndex === 0
              ? 'radial-gradient(circle, rgba(52, 211, 153, 0.55) 0%, rgba(16, 185, 129, 0.3) 45%, transparent 75%)'
              : activeIndex === 1
              ? 'radial-gradient(circle, rgba(16, 185, 129, 0.5) 0%, rgba(6, 182, 212, 0.28) 45%, transparent 75%)'
              : 'radial-gradient(circle, rgba(245, 158, 11, 0.45) 0%, rgba(238, 155, 46, 0.25) 45%, transparent 75%)',
        }}
      />

      {/* ── 3D Fanned Stack Deck Stage ── */}
      <div
        className="relative w-[310px] sm:w-[350px] md:w-[380px] h-[520px] sm:h-[550px] flex items-center justify-center select-none"
        style={{ perspective: '1200px' }}
      >
        {PERSONA_CARDS.map((card, idx) => {
          const offset = (idx - activeIndex + PERSONA_CARDS.length) % PERSONA_CARDS.length;
          const isCurrentDropping = droppingIndex === idx;

          // Compute 3D stacked transform and visual styles
          let transformStyle = '';
          let opacityStyle = 1;
          let zIndexStyle = 30;
          let filterStyle = 'none';

          if (isCurrentDropping) {
            transformStyle = 'translateY(140%) rotate(8deg) scale(0.95)';
            opacityStyle = 0;
            filterStyle = 'blur(2px)';
            zIndexStyle = 35;
          } else if (offset === 0) {
            transformStyle = 'translateY(0) translateX(0) rotate(0deg) scale(1)';
            opacityStyle = 1;
            zIndexStyle = 30;
          } else if (offset === 1) {
            transformStyle = isDropping
              ? 'translateY(0) translateX(0) rotate(0deg) scale(1)'
              : 'translateY(-12px) translateX(-22px) rotate(-8deg) scale(0.94)';
            opacityStyle = isDropping ? 1 : 0.85;
            zIndexStyle = isDropping ? 30 : 20;
          } else if (offset === 2) {
            transformStyle = isDropping
              ? 'translateY(-12px) translateX(-22px) rotate(-8deg) scale(0.94)'
              : 'translateY(-24px) translateX(-42px) rotate(-16deg) scale(0.88)';
            opacityStyle = isDropping ? 0.85 : 0.70;
            zIndexStyle = isDropping ? 20 : 10;
          }

          const isFront = offset === 0 && !isCurrentDropping;

          return (
            <div
              key={card.id}
              id={card.id}
              role="group"
              aria-label={card.title}
              onClick={() => {
                if (!isFront) {
                  goToCard(idx);
                }
              }}
              style={{
                transform: transformStyle,
                opacity: opacityStyle,
                zIndex: zIndexStyle,
                filter: filterStyle,
                transition: isCurrentDropping
                  ? 'transform 520ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 440ms ease, filter 440ms ease'
                  : 'all 520ms cubic-bezier(0.2, 0.8, 0.2, 1)',
                boxShadow: isFront
                  ? '0 24px 60px -12px rgba(0, 0, 0, 0.65), 0 0 25px rgba(31, 122, 77, 0.25)'
                  : '0 16px 40px -10px rgba(0, 0, 0, 0.45)',
              }}
              className={`absolute inset-0 rounded-[28px] sm:rounded-[32px] p-5 sm:p-6 flex flex-col justify-between text-left border border-white/10 transition-colors ${
                isFront
                  ? 'bg-gradient-to-b from-[#1A241E] via-[#121814] to-[#0A0E0C] cursor-pointer'
                  : 'bg-gradient-to-b from-[#151D18] via-[#0E1310] to-[#080B09] cursor-pointer hover:border-emerald-500/40'
              }`}
            >
              <div>
                {/* ── Top Bar: Icon + Up-Right Launch Action Button ── */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-emerald-300">
                    {card.icon}
                  </div>
                  <button
                    type="button"
                    aria-label={`Open ${card.categoryTitle}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPrompt(card.samplePrompt);
                    }}
                    className="w-9 h-9 rounded-full bg-white/10 hover:bg-emerald-500 hover:text-slate-950 text-emerald-300 border border-white/15 flex items-center justify-center transition-all cursor-pointer group/btn"
                  >
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </button>
                </div>

                {/* ── Category Title in Bold Uppercase ── */}
                <h4 className="text-center text-lg sm:text-xl font-black uppercase tracking-wider text-white font-['Outfit'] mt-1 drop-shadow-sm">
                  {card.categoryTitle}
                </h4>

                {/* ── Centerpiece Featured Image with Bottom Badge Pill ── */}
                <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden mt-3 border border-white/15 shadow-inner bg-black/40">
                  <img
                    src={card.imageSrc}
                    alt={card.title}
                    className="w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                  {/* Overlaid Floating Badge Pill */}
                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md text-[11px] sm:text-xs font-semibold text-emerald-300 border border-emerald-400/30 shadow-md whitespace-nowrap flex items-center gap-1.5">
                    <span>{card.badgeLabel}</span>
                  </div>
                </div>

                {/* ── Title & Description ── */}
                <div className="mt-3 text-center">
                  <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] text-slate-300/85 leading-relaxed max-w-[94%] mx-auto line-clamp-2">
                    {card.description}
                  </p>
                </div>
              </div>

              {/* ── Bottom Action Button (tested & accessible) ── */}
              <div className="pt-3 border-t border-white/10 mt-auto">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPrompt(card.samplePrompt);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md group/act"
                >
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover/act:translate-x-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Interactive Controls: Prev/Next Arrows & Pagination Dots ── */}
      <div className="flex items-center justify-center gap-4 mt-6 z-20">
        <button
          type="button"
          onClick={prevCard}
          aria-label="Previous persona card"
          className="w-8 h-8 rounded-full bg-white/70 hover:bg-white border border-[#1F7A4D]/20 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* 3 Pagination Indicator Dots */}
        <div className="flex items-center gap-2" role="tablist" aria-label="Persona Cards Pagination">
          {PERSONA_CARDS.map((card, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to ${card.categoryTitle}`}
                onClick={() => goToCard(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ease-out cursor-pointer ${
                  isActive
                    ? 'w-8 bg-[#1F7A4D] shadow-[0_0_8px_rgba(31,122,77,0.4)]'
                    : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={advanceCard}
          aria-label="Next persona card"
          className="w-8 h-8 rounded-full bg-white/70 hover:bg-white border border-[#1F7A4D]/20 text-slate-700 hover:text-slate-950 flex items-center justify-center transition-all cursor-pointer shadow-2xs"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Directive Helper Text */}
      <div className="mt-2 text-xs font-mono text-emerald-900/60 select-none">
        <span>Click card, use arrows, or select dots to cycle</span>
      </div>
    </div>
  );
}
