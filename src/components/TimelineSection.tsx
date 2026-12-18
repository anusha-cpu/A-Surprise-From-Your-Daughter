import { Pencil } from 'lucide-react';
import { formatChapterNum, getDateStatusLabel, IndexedMemoryChapter } from '../lib/sortMemories';

interface TimelineSectionProps {
  chapters: IndexedMemoryChapter[];
  editMode: boolean;
  onOpenChapter: (id: string) => void;
  onEditChapter: (id: string) => void;
}

export function TimelineSection({
  chapters,
  editMode,
  onOpenChapter,
  onEditChapter
}: TimelineSectionProps) {
  const filled = chapters.filter((c) => c.isFilled);
  const openCount = chapters.length - filled.length;

  return (
    <section
      id="timeline"
      className="bg-[#FDFBF8] py-24 sm:py-28 px-6 border-t border-[#ECE0D7]"
    >
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="font-hand text-2xl text-[#A66A72]">Chronological order</p>
          <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-[#2E2320]">
            Our Timeline
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-[#66554F]">
            Chapter number, actual date, and PDF page reference are kept completely separate. Whenever you remember an older memory and change its date, the timeline rearranges itself automatically.
          </p>
        </div>

        {/* Hairline legend row */}
        <div className="mt-10 hidden sm:grid grid-cols-12 gap-4 border-b border-[#DFD2C7] pb-3 text-[11px] uppercase tracking-wider text-[#8D786E]">
          <span className="col-span-2">Chapter</span>
          <span className="col-span-3">Memory Date</span>
          <span className="col-span-5">Incident</span>
          <span className="col-span-2 text-right">PDF Page</span>
        </div>

        <ol className="divide-y divide-[#ECE0D7]">
          {filled.map((chapter) => {
            const status = getDateStatusLabel(chapter.dateStatus);
            return (
              <li key={chapter.id}>
                <div
                  onClick={() => onOpenChapter(chapter.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenChapter(chapter.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 py-5 sm:py-6 sm:items-center cursor-pointer transition-colors hover:bg-[#FBF5F1] -mx-3 px-3 rounded-xl"
                >
                  <div className="sm:col-span-2 flex items-center gap-2.5">
                    <span className="font-serif text-2xl font-medium text-[#A66A72] tabular-nums">
                      {formatChapterNum(chapter.chapterNumber)}
                    </span>
                    <span className="sm:hidden text-xs text-[#84726B]">
                      {chapter.pdfPage ? `PDF p. ${chapter.pdfPage}` : 'PDF TBD'}
                    </span>
                  </div>

                  <div className="sm:col-span-3">
                    <p className="text-sm font-medium text-[#2E2320] tabular-nums">
                      {chapter.dateLabel}
                    </p>
                    {status && (
                      <p className="text-xs italic text-[#84726B]">{status}</p>
                    )}
                  </div>

                  <div className="sm:col-span-5">
                    <p className="font-serif text-xl sm:text-[22px] font-medium text-[#2E2320] group-hover:text-[#875058] transition-colors">
                      {chapter.title}
                    </p>
                    {chapter.feelings && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#7A6760]">
                        {chapter.feelings}
                      </p>
                    )}
                  </div>

                  <div className="hidden sm:flex sm:col-span-2 items-center justify-end gap-2">
                    <span className="text-xs text-[#66554F] tabular-nums">
                      {chapter.pdfPage ? `Page ${chapter.pdfPage}` : 'To confirm'}
                    </span>
                    {editMode && (
                      <button
                        type="button"
                        aria-label={`Edit date for ${chapter.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditChapter(chapter.id);
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#DECFC4] text-[#66554F] hover:border-[#A66A72] hover:text-[#A66A72]"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {openCount > 0 && (
          <p className="mt-8 text-center text-xs text-[#84726B]">
            Plus {openCount} open chapter slots ready to slide into their exact chronological place as you add them.
          </p>
        )}
      </div>
    </section>
  );
}
