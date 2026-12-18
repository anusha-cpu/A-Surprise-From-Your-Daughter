interface JourneyOverviewProps {
  filledCount: number;
  totalCount: number;
  mappedPdfCount: number;
  onJumpTimeline: () => void;
}

export function JourneyOverview({
  filledCount,
  totalCount,
  mappedPdfCount,
  onJumpTimeline
}: JourneyOverviewProps) {
  return (
    <section
      id="journey"
      className="bg-[#F4ECE4] py-20 sm:py-24 px-6 border-t border-[#E5D8CE]"
    >
      <div className="mx-auto max-w-5xl">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="text-xs tracking-wide text-[#84726B]">
              Our Journey
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium leading-[1.2] text-[#2E2320]">
              From an ordinary school assembly to moments I never want to lose
            </h2>
            <p className="mt-4 max-w-[65ch] text-[15.5px] leading-[1.82] text-[#5B4B45]">
              Every chapter inside this book is written straight to you—preserving the actual dates I remember, the honest feelings I felt, and the conversations just as they happened. Nothing here is invented or exaggerated. What isn’t filled in yet stays open, waiting for the day I add the rest of our story.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <button
              type="button"
              onClick={onJumpTimeline}
              className="text-sm font-medium text-[#A66A72] underline decoration-[#D3B0B5] underline-offset-4 hover:text-[#875058] transition-colors whitespace-nowrap"
            >
              View chronological timeline
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-y-8 gap-x-6 border-t border-[#DECFC4] pt-8">
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-medium text-[#2E2320] tabular-nums">
              2019
            </p>
            <p className="mt-1 text-xs text-[#66554F]">
              First met as strangers · 25 Oct
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-medium text-[#2E2320] tabular-nums">
              {filledCount} / {totalCount}
            </p>
            <p className="mt-1 text-xs text-[#66554F]">
              Memories written so far
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-medium text-[#2E2320] tabular-nums">
              {mappedPdfCount}
            </p>
            <p className="mt-1 text-xs text-[#66554F]">
              PDF pages linked to chapters
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-medium text-[#2E2320]">
              You
            </p>
            <p className="mt-1 text-xs text-[#66554F]">
              Second-person personal narration
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
