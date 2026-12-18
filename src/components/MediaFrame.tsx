import { useEffect, useState } from 'react';
import { Expand, Film, ImagePlus, Play } from 'lucide-react';
import { MediaItem } from '../types/memory';
import { getMediaBlob } from '../lib/mediaStore';
import { formatChapterNum } from '../lib/sortMemories';

const TINT_CLASSES: Record<string, string> = {
  rose: 'from-[#F4E6E7] via-[#FBF5F3] to-[#EFE1DF]',
  beige: 'from-[#F4ECE3] via-[#FBF7F2] to-[#EBE0D4]',
  lavender: 'from-[#EFEBF4] via-[#FAF8FC] to-[#E6DFEE]',
  blush: 'from-[#F6E9EA] via-[#FCF7F6] to-[#F0DFE2]'
};

export function useMediaObjectUrl(media: MediaItem | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!media?.storageKey) {
      setUrl(null);
      return;
    }
    let active = true;
    let objectUrl: string | null = null;
    getMediaBlob(media.storageKey)
      .then((blob) => {
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (active) setUrl(null);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [media?.storageKey]);

  return url;
}

interface MediaFrameProps {
  chapterNumber: number;
  title: string;
  pdfPage: string;
  pdfNote?: string;
  media: MediaItem[];
  isFilled: boolean;
  tint?: 'rose' | 'beige' | 'lavender' | 'blush';
  aspect?: 'card' | 'reader';
  onOpenLightbox?: (index: number) => void;
  onQuickUpload?: () => void;
}

export function MediaFrame({
  chapterNumber,
  title,
  pdfPage,
  pdfNote,
  media,
  isFilled,
  tint = 'beige',
  aspect = 'card',
  onOpenLightbox,
  onQuickUpload
}: MediaFrameProps) {
  const primary = media[0];
  const primaryUrl = useMediaObjectUrl(primary);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [primaryUrl]);

  const aspectClass = aspect === 'reader' ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[4/3]';
  const gradient = TINT_CLASSES[tint] || TINT_CLASSES.beige;

  if (primary && primaryUrl && !imgFailed) {
    return (
      <div className={`group relative ${aspectClass} w-full overflow-hidden rounded-xl bg-[#EFE6DE]`}>
        {primary.type === 'video' ? (
          <video
            src={primaryUrl}
            controls={aspect === 'reader'}
            playsInline
            muted={aspect === 'card'}
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src={primaryUrl}
            alt={primary.caption || title || `Chapter ${chapterNumber} memory`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        )}

        {onOpenLightbox && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(0);
            }}
            aria-label="Open media in fullscreen viewer"
            className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2E2320]/70 text-[#FDFBF8] backdrop-blur-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-[#2E2320]"
          >
            {primary.type === 'video' ? <Play className="h-4 w-4 ml-0.5" /> : <Expand className="h-4 w-4" />}
          </button>
        )}

        {media.length > 1 && (
          <span className="absolute top-3 right-3 rounded-full bg-[#2E2320]/70 px-2.5 py-0.5 text-[11px] text-[#FDFBF8] backdrop-blur-sm tabular-nums">
            +{media.length - 1} more
          </span>
        )}
      </div>
    );
  }

  // Intentional Heirloom Bookplate Placeholder (never fake stock/AI photo)
  return (
    <div
      className={`relative flex ${aspectClass} w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${gradient} p-6 text-center border border-[#E4D6CB]/80`}
    >
      {/* Delicate corner marks */}
      <span aria-hidden="true" className="absolute top-3 left-3 h-4 w-4 border-t border-l border-[#C9B3A1]" />
      <span aria-hidden="true" className="absolute top-3 right-3 h-4 w-4 border-t border-r border-[#C9B3A1]" />
      <span aria-hidden="true" className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#C9B3A1]" />
      <span aria-hidden="true" className="absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#C9B3A1]" />

      <span className="font-serif text-xs tracking-[0.2em] text-[#8D786E] uppercase">
        Chapter {formatChapterNum(chapterNumber)}
      </span>

      <div aria-hidden="true" className="my-2.5 h-px w-10 bg-[#D3BC96]" />

      {pdfPage ? (
        <p className="font-serif text-xl sm:text-2xl italic text-[#4E3F39]">
          PDF Page {pdfPage}
        </p>
      ) : (
        <p className="font-serif text-lg sm:text-xl italic text-[#6C5B55]">
          {isFilled ? 'Photo to be attached' : 'Open memory page'}
        </p>
      )}

      {pdfNote && aspect === 'reader' && (
        <p className="mt-1.5 max-w-xs text-xs text-[#7E6B64]">
          {pdfNote}
        </p>
      )}

      {onQuickUpload ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickUpload();
          }}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#CBB4A3] bg-[#FDFBF8]/80 px-3.5 py-1.5 text-xs font-medium text-[#4E3F39] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Add photo or video
        </button>
      ) : (
        aspect === 'reader' && (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[#8C7971]">
            <Film className="h-3.5 w-3.5" />
            <span>Original image from your PDF can be uploaded via Edit Book</span>
          </p>
        )
      )}
    </div>
  );
}
