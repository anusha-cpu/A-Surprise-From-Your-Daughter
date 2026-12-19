import { useMemo, useState } from 'react';
import { Lock, Pencil, Plus, Search } from 'lucide-react';
import { formatChapterNum, getDateStatusLabel, IndexedMemoryChapter } from '../lib/sortMemories';
import { MediaFrame } from './MediaFrame';

interface MemoriesSectionProps {
  chapters: IndexedMemoryChapter[];
  lockedCount: number;
  totalCount: number;
  editMode: boolean;
  onOpenChapter: (id: string) => void;
  onEditChapter: (id: string) => void;
  onOpenPrivateFolder: () => void;
}

type FilterKey = 'written' | 'all' | 'conversations' | 'open';

export function MemoriesSection({
  chapters,
  lockedCount,
  totalCount,
  editMode,
  onOpenChapter,
  onEditChapter,
  onOpenPrivateFolder
}: MemoriesSectionProps) {
  const [filter, setFilter] = useState<FilterKey>('written');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => {
    const written = chapters.filter((c) => c.isFilled).length;
    const conversations = chapters.filter((c) => c.conversations.length > 0).length;
    const open = chapters.length - written;
    return { all: chapters.length, written, conversations, open };
  }, [chapters]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chapters.filter((c) => {
      if (filter === 'written' && !c.isFilled) return false;
      if (filter === 'open' && c.isFilled) return false;
      if (filter === 'conversations' && c.conversations.length === 0) return false;

      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.dateLabel.toLowerCase().includes(q) ||
        (c.pdfPage && `pdf page ${c.pdfPage}`.includes(q)) ||
        c.story.some((p) => p.toLowerCase().includes(q)) ||
        `chapter ${c.chapterNumber}`.includes(q)
      );
    });
  }, [chapters, filter, query]);

  const showLockedCard = !query.trim() && (filter === 'all' || filter === 'written');

  return (
    <section
      id="memories"
      className="bg-[#FBF7F2] py-24 sm:py-28 px-6 border-t border-[#ECE0D7]"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-hand text-2xl text-[#A66A72]">
              {totalCount} memories for your {totalCount}rd birthday
            </p>
            <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-[#2E2320]">
              Our {totalCount} Memories
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#66554F]">
              {chapters.length} chapters are open to read here in chronological order, and {lockedCount} special {lockedCount === 1 ? 'memory is' : 'memories are'} kept sealed inside your private locked folder — making {totalCount} memories in total.
            </p>
          </div>

          <div className="relative w-full md:w-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D786E]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search memories or dates..."
              className="w-full rounded-full border border-[#DECFC4] bg-[#FDFBF8] py-2.5 pl-10 pr-4 text-sm text-[#2E2320] placeholder:text-[#9A8880] focus:border-[#A66A72] focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive segmented filter buttons */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5D8CE] pb-5">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F1E8E0] p-1">
            {(
              [
                ['written', `Written (${counts.written})`],
                ['all', `All Seen (${counts.all})`],
                ['conversations', `Conversations (${counts.conversations})`],
                ['open', `Open Slots (${counts.open})`]
              ] as Array<[FilterKey, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                  filter === key
                    ? 'bg-[#FDFBF8] text-[#2E2320] shadow-[0_2px_6px_rgba(46,35,32,0.08)]'
                    : 'text-[#66554F] hover:text-[#2E2320]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <p className="text-xs text-[#84726B] tabular-nums">
            Showing {filtered.length} open · {lockedCount} hidden · {totalCount} total
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl italic text-[#66554F]">
              No matching chapters found.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-3 text-sm font-medium text-[#A66A72] underline underline-offset-4"
            >
              Show all {chapters.length} open chapters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((chapter) => {
              const statusNote = getDateStatusLabel(chapter.dateStatus);
              return (
                <div
                  key={chapter.id}
                  onClick={() => onOpenChapter(chapter.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenChapter(chapter.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`group flex h-full flex-col rounded-[22px] border p-4 transition-all duration-300 text-left cursor-pointer ${
                    chapter.isFilled
                      ? 'border-[#E6D9CE] bg-[#FDFBF8] hover:-translate-y-1 hover:border-[#D4B8BC] hover:shadow-[0_14px_34px_rgba(46,35,32,0.07)]'
                      : 'border-dashed border-[#DCCBC0] bg-[#FAF4EE]/70 hover:border-[#A66A72]'
                  }`}
                >
                  <MediaFrame
                    chapterNumber={chapter.chapterNumber}
                    title={chapter.title || `Chapter ${chapter.chapterNumber}`}
                    pdfPage={chapter.pdfPage}
                    media={chapter.media}
                    isFilled={chapter.isFilled}
                    tint={chapter.bookplateTint}
                    aspect="card"
                    onQuickUpload={
                      editMode
                        ? () => onEditChapter(chapter.id)
                        : undefined
                    }
                  />

                  <div className="mt-4 flex flex-1 flex-col px-1">
                    {/* Clean unboxed metadata line */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#84726B] tabular-nums">
                      <span className="font-medium text-[#A66A72]">
                        Ch. {formatChapterNum(chapter.chapterNumber)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.dateLabel}</span>
                      {chapter.pdfPage && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>PDF p. {chapter.pdfPage}</span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-1.5 font-serif text-[23px] font-medium leading-[1.2] text-[#2E2320] group-hover:text-[#875058] transition-colors">
                      {chapter.isFilled && chapter.title
                        ? chapter.title
                        : 'Waiting for your memory'}
                    </h3>

                    <p className="mt-2 line-clamp-3 text-[13.5px] leading-[1.68] text-[#66554F]">
                      {chapter.isFilled
                        ? chapter.story[0]
                        : `This open slot preserves space in our ${totalCount}-memory journey until you add its real date, photo, and story.`}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                      <span className="text-[#8D786E] italic">
                        {statusNote || (chapter.conversations.length > 0 ? 'Includes conversation' : 'Read memory')}
                      </span>

                      {editMode ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditChapter(chapter.id);
                          }}
                          className="inline-flex items-center gap-1 font-medium text-[#A66A72] hover:text-[#875058]"
                        >
                          {chapter.isFilled ? (
                            <>
                              <Pencil className="h-3 w-3" /> Edit
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" /> Add
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="font-medium text-[#2E2320] group-hover:text-[#A66A72] transition-colors">
                          {chapter.isFilled ? 'Open page' : 'Open slot'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Sealed keepsake card representing the 2 hidden memories inside the password folder */}
            {showLockedCard && (
              <div
                onClick={onOpenPrivateFolder}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenPrivateFolder();
                  }
                }}
                role="button"
                tabIndex={0}
                className="group flex h-full flex-col rounded-[22px] border border-[#D8CBDC] bg-[#F5EFF7] p-4 transition-all duration-300 text-left cursor-pointer hover:-translate-y-1 hover:border-[#A66A72] hover:shadow-[0_14px_34px_rgba(94,78,107,0.09)]"
              >
                <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#EFEBF4] via-[#FAF7FB] to-[#E6DFEE] p-6 text-center border border-[#DDD3E4]">
                  <span aria-hidden="true" className="absolute top-3 left-3 h-4 w-4 border-t border-l border-[#C1B1CD]" />
                  <span aria-hidden="true" className="absolute top-3 right-3 h-4 w-4 border-t border-r border-[#C1B1CD]" />
                  <span aria-hidden="true" className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#C1B1CD]" />
                  <span aria-hidden="true" className="absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#C1B1CD]" />

                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDFBF8] text-[#6D5B7B] shadow-sm">
                    <Lock className="h-5 w-5" />
                  </div>
                  <p className="mt-3 font-serif text-xl italic text-[#4F405B]">
                    {lockedCount} Protected {lockedCount === 1 ? 'Memory' : 'Memories'}
                  </p>
                  <p className="mt-1 text-[11px] text-[#7B6B88]">
                    Password required to view
                  </p>
                </div>

                <div className="mt-4 flex flex-1 flex-col px-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#7B6B88] tabular-nums">
                    <span className="font-medium text-[#6D5B7B]">
                      {lockedCount === 1
                        ? `Ch. ${totalCount}`
                        : `Ch. ${chapters.length + 1} & ${totalCount}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Hidden in locked folder</span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-[23px] font-medium leading-[1.2] text-[#2E2320] group-hover:text-[#6D5B7B] transition-colors">
                    Private Keepsake Folder
                  </h3>

                  <p className="mt-2 text-[13.5px] leading-[1.68] text-[#66554F]">
                    {lockedCount === 1
                      ? `This final memory is kept safely out of sight inside the password-protected folder, completing all ${totalCount} memories for your ${totalCount}rd birthday.`
                      : `These final ${lockedCount} memories are kept safely out of sight inside the password-protected folder, completing all ${totalCount} memories for your ${totalCount}rd birthday.`}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                    <span className="text-[#7B6B88] italic">Locked</span>
                    <span className="font-medium text-[#5E4E6B] group-hover:text-[#A66A72] transition-colors">
                      Go to folder
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {filter === 'written' && counts.open > 0 && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="rounded-full border border-[#D9C7BC] bg-[#FDFBF8] px-6 py-2.5 text-sm text-[#4E3F39] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors"
            >
              Show all {chapters.length} open chapters ({counts.open} waiting for stories) · {lockedCount} hidden
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
