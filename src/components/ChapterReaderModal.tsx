import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Pencil, X } from 'lucide-react';
import { MediaItem } from '../types/memory';
import { formatChapterNum, getDateStatusLabel, IndexedMemoryChapter } from '../lib/sortMemories';
import { MediaFrame, useMediaObjectUrl } from './MediaFrame';
import { MessengerCard } from './MessengerCard';
import { LightboxModal } from './LightboxModal';

interface ChapterReaderModalProps {
  chapter: IndexedMemoryChapter;
  prevChapter: IndexedMemoryChapter | null;
  nextChapter: IndexedMemoryChapter | null;
  onClose: () => void;
  onNavigate: (chapterId: string) => void;
  onEdit: (chapterId: string) => void;
}

function MediaThumbnail({
  item,
  index,
  onSelect
}: {
  item: MediaItem;
  index: number;
  onSelect: (index: number) => void;
}) {
  const url = useMediaObjectUrl(item);
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#DECFC4] bg-[#EFE6DE] hover:border-[#A66A72] transition-colors"
    >
      {url ? (
        item.type === 'video' ? (
          <video src={url} muted className="h-full w-full object-cover" />
        ) : (
          <img
            src={url}
            alt={item.caption || `Attachment ${index + 1}`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        )
      ) : (
        <span className="text-[10px] text-[#84726B]">Media</span>
      )}
    </button>
  );
}

export function ChapterReaderModal({
  chapter,
  prevChapter,
  nextChapter,
  onClose,
  onNavigate,
  onEdit
}: ChapterReaderModalProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setLightboxIndex(null);
  }, [chapter.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && prevChapter) onNavigate(prevChapter.id);
      if (e.key === 'ArrowRight' && nextChapter) onNavigate(nextChapter.id);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxIndex, onClose, onNavigate, prevChapter, nextChapter]);

  const dateStatusLabel = getDateStatusLabel(chapter.dateStatus);

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Chapter ${chapter.chapterNumber}: ${chapter.title || 'Unwritten chapter'}`}
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#2E2320]/45 backdrop-blur-[3px] p-0 sm:p-6 md:p-10"
        onClick={onClose}
      >
        <article
          onClick={(e) => e.stopPropagation()}
          className="relative my-0 sm:my-auto w-full max-w-3xl min-h-screen sm:min-h-0 sm:rounded-[28px] bg-[#FDFBF8] border border-[#E5D8CE] shadow-[0_24px_64px_rgba(46,35,32,0.16)] overflow-hidden"
        >
          {/* Diary top utility bar */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#EAE0D8] bg-[#FDFBF8]/95 backdrop-blur-md px-5 py-3.5 sm:px-8">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66554F] hover:text-[#2E2320] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to timeline
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onEdit(chapter.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D9C7BC] px-3.5 py-1.5 text-xs font-medium text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors whitespace-nowrap"
              >
                <Pencil className="h-3 w-3" />
                Edit chapter
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chapter"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#66554F] hover:bg-[#F3E4E6] hover:text-[#2E2320] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="px-6 py-8 sm:px-10 sm:py-10">
            {/* Chapter identifiers kept strictly separate */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#84726B] tabular-nums">
              <span className="font-medium text-[#A66A72]">
                Chapter {formatChapterNum(chapter.chapterNumber)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{chapter.dateLabel}</span>
              {dateStatusLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="italic">{dateStatusLabel}</span>
                </>
              )}
              {chapter.pdfPage && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>PDF Page {chapter.pdfPage}</span>
                </>
              )}
            </div>

            <h2 className="mt-3 font-serif text-3xl sm:text-4xl lg:text-[42px] font-medium leading-[1.15] text-[#2E2320]">
              {chapter.isFilled && chapter.title
                ? chapter.title
                : `Chapter ${formatChapterNum(chapter.chapterNumber)} — Waiting for Your Story`}
            </h2>

            {/* Primary photo/video frame */}
            <div className="mt-7">
              <MediaFrame
                chapterNumber={chapter.chapterNumber}
                title={chapter.title || `Chapter ${chapter.chapterNumber}`}
                pdfPage={chapter.pdfPage}
                pdfNote={chapter.pdfNote}
                media={chapter.media}
                isFilled={chapter.isFilled}
                tint={chapter.bookplateTint}
                aspect="reader"
                onOpenLightbox={chapter.media.length > 0 ? (idx) => setLightboxIndex(idx) : undefined}
                onQuickUpload={() => onEdit(chapter.id)}
              />

              {chapter.media.length > 1 && (
                <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                  {chapter.media.map((m, idx) => (
                    <MediaThumbnail
                      key={m.id}
                      item={m}
                      index={idx}
                      onSelect={(i) => setLightboxIndex(i)}
                    />
                  ))}
                </div>
              )}
            </div>

            {chapter.isFilled ? (
              <>
                {/* Narrative */}
                <div className="mt-9 space-y-4 max-w-[66ch] text-[15.5px] sm:text-base leading-[1.88] text-[#3F312C]">
                  {chapter.story.map((paragraph, i) => (
                    <p
                      key={i}
                      className={
                        i === 0
                          ? 'first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-medium first-letter:leading-[0.85] first-letter:text-[#A66A72]'
                          : ''
                      }
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Conversation block */}
                {chapter.conversations.length > 0 && (
                  <div className="mt-9">
                    <MessengerCard
                      messages={chapter.conversations}
                      style={chapter.conversationStyle || 'bubbles'}
                      title={chapter.conversationTitle || 'Our Conversation'}
                      dateHeader={chapter.conversationDateHeader || chapter.dateLabel}
                      isSummary={chapter.conversationIsSummary}
                    />
                  </div>
                )}

                {/* Feelings */}
                {chapter.feelings && (
                  <div className="mt-9 border-t border-b border-[#EAE0D8] py-6">
                    <p className="text-xs tracking-wide text-[#84726B] mb-2">
                      What I Felt in That Moment
                    </p>
                    <p className="font-serif italic text-lg sm:text-[21px] leading-[1.65] text-[#4E3F39]">
                      “{chapter.feelings}”
                    </p>
                  </div>
                )}

                {/* Personal closing note */}
                {chapter.closingNote && (
                  <p className="mt-7 font-hand text-2xl sm:text-[27px] leading-snug text-[#875058]">
                    {chapter.closingNote}
                  </p>
                )}

                {/* Editable author note */}
                {chapter.authorNote && (
                  <p className="mt-6 rounded-xl bg-[#F6EFE9] px-4 py-3 text-xs leading-relaxed text-[#726058]">
                    {chapter.authorNote}
                  </p>
                )}
              </>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-[#D9C7BC] bg-[#FBF7F2] px-6 py-10 text-center">
                <p className="font-serif text-2xl italic text-[#5B4B45]">
                  This page is intentionally left blank.
                </p>
                <p className="mt-2 mx-auto max-w-md text-sm leading-relaxed text-[#7A6760]">
                  Whenever you are ready to explain this memory—with its real date, story, conversations, feelings, and PDF photo or video—click below to write it.
                </p>
                <button
                  type="button"
                  onClick={() => onEdit(chapter.id)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#A66A72] px-6 py-2.5 text-sm font-medium text-[#FDFBF8] hover:bg-[#875058] transition-colors"
                >
                  Write this memory
                </button>
              </div>
            )}

            {/* Previous / Next chapter navigation */}
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-[#EAE0D8] pt-6">
              {prevChapter ? (
                <button
                  type="button"
                  onClick={() => onNavigate(prevChapter.id)}
                  className="group flex items-center gap-2 text-left text-sm text-[#66554F] hover:text-[#2E2320] transition-colors max-w-[46%]"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#8D786E] tabular-nums">
                      Previous · Ch. {formatChapterNum(prevChapter.chapterNumber)}
                    </span>
                    <span className="block truncate font-serif text-base text-[#2E2320]">
                      {prevChapter.title || 'Unwritten chapter'}
                    </span>
                  </div>
                </button>
              ) : (
                <span />
              )}

              {nextChapter ? (
                <button
                  type="button"
                  onClick={() => onNavigate(nextChapter.id)}
                  className="group flex items-center gap-2 text-right text-sm text-[#66554F] hover:text-[#2E2320] transition-colors max-w-[46%]"
                >
                  <div className="min-w-0">
                    <span className="block text-[11px] text-[#8D786E] tabular-nums">
                      Next · Ch. {formatChapterNum(nextChapter.chapterNumber)}
                    </span>
                    <span className="block truncate font-serif text-base text-[#2E2320]">
                      {nextChapter.title || 'Unwritten chapter'}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
              ) : (
                <span />
              )}
            </div>
          </div>
        </article>
      </div>

      {lightboxIndex !== null && (
        <LightboxModal
          items={chapter.media}
          initialIndex={lightboxIndex}
          chapterTitle={chapter.title || `Chapter ${chapter.chapterNumber}`}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
