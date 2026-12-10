'use client';

interface AuthFuturisticVisualProps {
  initialPrompt?: string;
  onEnterChat?: (prompt?: string) => void;
}

/**
 * AuthFuturisticVisual
 *
 * Single responsibility: Displays the majestic water-waving glowing ring visual
 * on the right side of the unified auth container.
 * Features:
 * - Green & white theme styling applied to the attached glowing points ring image.
 * - Majestic, slow, fluid dancing/waving animation like water.
 * - Retains solely "CBC Pedagogical Intelligence" and the descriptive text below it.
 */
export default function AuthFuturisticVisual(_props: AuthFuturisticVisualProps) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center relative select-none py-8 px-4 sm:px-8">
      {/* ── Background Subtle Holographic Grid ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(rgba(52, 211, 153, 0.4) 1px, transparent 1px), radial-gradient(rgba(16, 185, 129, 0.2) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0, 12px 12px',
        }}
      />

      {/* ── Ambient Radial Underwater Caustic Lighting ── */}
      <div
        aria-hidden="true"
        className="water-caustic-halo absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-96 lg:w-[480px] h-80 sm:h-96 lg:h-[480px] rounded-full blur-3xl pointer-events-none opacity-45"
        style={{
          background: 'radial-gradient(circle, #10B981 0%, #059669 35%, rgba(6, 78, 59, 0.2) 65%, transparent 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="water-caustic-halo absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 sm:w-64 h-48 sm:h-64 rounded-full blur-2xl pointer-events-none opacity-50"
        style={{
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.75) 0%, rgba(167, 243, 208, 0.4) 40%, transparent 75%)',
        }}
      />

      {/* ── Centerpiece: Majestic Waving / Dancing Water Visual ── */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto py-4 sm:py-6 w-full">
        <div className="relative flex items-center justify-center">
          {/* Dancing Water Visual Image with Green & White Themes (Transparent Background) */}
          <div className="water-dancing-visual flex items-center justify-center">
            <img
              src="/images/darasa-glowing-ring.png"
              alt="CBC Pedagogical Intelligence Luminous Water Ring"
              className="w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 object-contain pointer-events-none select-none filter brightness-110 drop-shadow-[0_0_30px_rgba(255,255,255,0.75)] drop-shadow-[0_0_60px_rgba(167,243,208,0.6)]"
            />
          </div>

          {/* Holographic Water Pedestal Reflection */}
          <div
            aria-hidden="true"
            className="absolute -bottom-6 w-52 sm:w-72 h-8 rounded-full blur-md opacity-45 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(52, 211, 153, 0.7) 0%, transparent 70%)',
            }}
          />
        </div>

        {/* ── Sub-Title & Description (Sole text remaining) ── */}
        <div className="mt-6 sm:mt-8 space-y-2 max-w-lg mx-auto">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white font-['Outfit'] drop-shadow-md">
            CBC Pedagogical Intelligence
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-emerald-100/85 max-w-md mx-auto leading-relaxed drop-shadow-xs">
            Instant KICD strand alignment, formative rubric synthesis, and guided socratic learning.
          </p>
        </div>
      </div>
    </div>
  );
}
