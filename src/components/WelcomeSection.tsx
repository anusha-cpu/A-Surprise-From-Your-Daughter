import { ArrowDown } from 'lucide-react';
import { AmbientParticles } from './AmbientParticles';

interface WelcomeSectionProps {
  title: string;
  subtitle: string;
  centralIdea: string;
  onStartJourney: () => void;
}

export function WelcomeSection({
  title,
  subtitle,
  centralIdea,
  onStartJourney
}: WelcomeSectionProps) {
  return (
    <section
      id="welcome"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#FBF7F2] via-[#F7EDE9] to-[#F4ECE4] px-6 pt-24 pb-20 paper-grain"
    >
      {/* Subtle botanical glow washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[540px] w-[540px] -translate-x-1/2 rounded-full bg-[#EED8DC]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[-80px] h-[380px] w-[380px] rounded-full bg-[#E6DFEE]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-[-60px] h-[320px] w-[320px] rounded-full bg-[#EAD9BE]/40 blur-3xl"
      />

      <AmbientParticles />

      {/* Delicate double hairline archival border frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 sm:inset-7 lg:inset-10 rounded-[28px] border border-[#E2D3C8]/80"
      />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center animate-fade-up">
        <p className="font-hand text-2xl sm:text-3xl text-[#A66A72] mb-4">
          Happy 33rd Birthday, Anna
        </p>

        {/* Fine gold ornament */}
        <div aria-hidden="true" className="mb-7 flex items-center gap-3 text-[#B08B4F]">
          <span className="h-px w-10 bg-[#D3BC96]" />
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M12 3L14.3 9.7L21 12L14.3 14.3L12 21L9.7 14.3L3 12L9.7 9.7L12 3Z" />
          </svg>
          <span className="h-px w-10 bg-[#D3BC96]" />
        </div>

        <h1 className="font-serif text-[clamp(2.85rem,6.6vw,5.4rem)] font-medium leading-[1.06] tracking-[-0.01em] text-[#2E2320]">
          {title}
        </h1>

        <p className="mt-5 font-serif italic text-xl sm:text-2xl text-[#66554F] tracking-[0.01em]">
          “{subtitle}”
        </p>

        <div aria-hidden="true" className="my-8 h-px w-20 bg-[#D9C7BC]" />

        <p className="max-w-xl text-[15px] sm:text-base leading-[1.85] text-[#5B4B45]">
          {centralIdea}
        </p>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#7E6B64]">
          We did not know each other since childhood. We began as two strangers—and page by page, this book keeps the moments that quietly changed that.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button
            type="button"
            onClick={onStartJourney}
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#A66A72] px-8 py-3.5 text-sm font-medium text-[#FDFBF8] shadow-[0_10px_28px_rgba(166,106,114,0.28)] transition-all duration-200 hover:bg-[#875058] hover:-translate-y-0.5 whitespace-nowrap"
          >
            <span>Start Our Journey</span>
            <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
          </button>
        </div>

        <p className="mt-12 text-xs text-[#8A7770] tracking-wide">
          A Personal Digital Memory Book · 33 Memories for Your 33rd Birthday
        </p>
      </div>
    </section>
  );
}
