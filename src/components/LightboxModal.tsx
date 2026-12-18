import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { MediaItem } from '../types/memory';
import { useMediaObjectUrl } from './MediaFrame';

interface LightboxModalProps {
  items: MediaItem[];
  initialIndex: number;
  chapterTitle: string;
  onClose: () => void;
}

export function LightboxModal({
  items,
  initialIndex,
  chapterTitle,
  onClose
}: LightboxModalProps) {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  const current = items[index];
  const url = useMediaObjectUrl(current);

  useEffect(() => {
    setZoomed(false);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) {
        setIndex((i) => (i + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && items.length > 1) {
        setIndex((i) => (i - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [items.length, onClose]);

  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fullscreen media viewer for ${chapterTitle}`}
      className="fixed inset-0 z-[70] flex flex-col bg-[#1F1715]/95 text-[#FBF7F2] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between px-5 py-4 sm:px-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-serif text-lg truncate">{chapterTitle}</p>
          <p className="text-xs text-[#C8B9B2] tabular-nums">
            {index + 1} of {items.length}
            {current.caption ? ` · ${current.caption}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {current.type === 'image' && (
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#FBF7F2] hover:bg-white/20 transition-colors"
            >
              {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen viewer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[#FBF7F2] hover:bg-white/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        className="relative flex flex-1 items-center justify-center overflow-auto px-4 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
            aria-label="Previous image"
            className="fixed left-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[#FBF7F2] hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        {url ? (
          current.type === 'video' ? (
            <video
              src={url}
              controls
              autoPlay
              className="max-h-[80vh] max-w-[90vw] rounded-lg shadow-2xl"
            />
          ) : (
            <img
              src={url}
              alt={current.caption || chapterTitle}
              referrerPolicy="no-referrer"
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-[82vh] rounded-lg transition-transform duration-300 cursor-zoom-in ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 max-w-[90vw] object-contain'
              }`}
            />
          )
        ) : (
          <p className="text-sm text-[#C8B9B2]">Loading memory media...</p>
        )}

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % items.length)}
            aria-label="Next image"
            className="fixed right-4 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[#FBF7F2] hover:bg-white/20 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
