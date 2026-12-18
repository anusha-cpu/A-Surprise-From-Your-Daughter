import { formatChapterNum, IndexedMemoryChapter } from '../lib/sortMemories';
import { MessengerCard } from './MessengerCard';

interface SpecialConversationsSectionProps {
  chapters: IndexedMemoryChapter[];
  onOpenChapter: (id: string) => void;
}

export function SpecialConversationsSection({
  chapters,
  onOpenChapter
}: SpecialConversationsSectionProps) {
  const convoChapters = chapters.filter((c) => c.conversations.length > 0);

  return (
    <section
      id="conversations"
      className="bg-[#F4ECE4] py-24 sm:py-28 px-6 border-t border-[#E5D8CE] paper-grain"
    >
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <p className="font-hand text-2xl text-[#A66A72]">Saved messages & timestamps</p>
          <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-[#2E2320]">
            Special Conversations
          </h2>
          <p className="mt-3 text-[15px] leading-[1.8] text-[#5B4B45]">
            Some memories live inside a handful of lines typed on a phone screen. Every message here preserves your actual wording, order, and time—nothing added, nothing altered.
          </p>
        </div>

        {convoChapters.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-[#D9C7BC] bg-[#FDFBF8] p-10 text-center">
            <p className="font-serif text-xl italic text-[#66554F]">
              Add conversations inside any chapter using Edit Book to see them featured here.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start">
            {convoChapters.map((chapter) => (
              <div key={chapter.id} className="flex flex-col">
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#84726B] tabular-nums">
                      Chapter {formatChapterNum(chapter.chapterNumber)} · {chapter.dateLabel}
                      {chapter.pdfPage ? ` · PDF p. ${chapter.pdfPage}` : ''}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-[#2E2320]">
                      {chapter.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenChapter(chapter.id)}
                    className="text-xs font-medium text-[#A66A72] underline underline-offset-4 hover:text-[#875058] whitespace-nowrap shrink-0"
                  >
                    Read full chapter
                  </button>
                </div>

                <MessengerCard
                  messages={chapter.conversations}
                  style={chapter.conversationStyle || 'messenger'}
                  title={chapter.conversationTitle || 'Facebook Messenger'}
                  dateHeader={chapter.conversationDateHeader || chapter.dateLabel}
                  isSummary={chapter.conversationIsSummary}
                />

                {chapter.closingNote && (
                  <p className="mt-4 font-serif italic text-[15px] leading-relaxed text-[#5B4B45]">
                    “{chapter.closingNote}”
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
