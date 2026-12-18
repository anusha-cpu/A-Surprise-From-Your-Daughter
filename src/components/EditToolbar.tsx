import { useRef, useState } from 'react';
import { BookOpen, Download, RotateCcw, Upload, X } from 'lucide-react';
import { UnmappedPdfReference } from '../types/memory';
import { formatChapterNum, IndexedMemoryChapter } from '../lib/sortMemories';

interface EditToolbarProps {
  unmappedPdfRefs: UnmappedPdfReference[];
  chapters: IndexedMemoryChapter[];
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onResetBook: () => void;
  onCloseEditMode: () => void;
}

export function EditToolbar({
  unmappedPdfRefs,
  chapters,
  onExportJson,
  onImportJson,
  onResetBook,
  onCloseEditMode
}: EditToolbarProps) {
  const [showRefs, setShowRefs] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2">
      {showRefs && (
        <div className="w-80 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-[#DFD2C7] bg-[#FDFBF8] p-4 shadow-[0_14px_38px_rgba(46,35,32,0.12)]">
          <div className="flex items-center justify-between border-b border-[#EAE0D8] pb-2">
            <p className="font-serif text-lg font-medium text-[#2E2320]">Known PDF References</p>
            <button
              type="button"
              onClick={() => setShowRefs(false)}
              aria-label="Close PDF reference list"
              className="text-[#84726B] hover:text-[#2E2320]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto text-xs">
            {unmappedPdfRefs.map((ref) => {
              const linkedChapter = chapters.find((c) => c.pdfPage.trim() === ref.pdfPage);
              return (
                <li
                  key={ref.pdfPage}
                  className="flex items-start justify-between gap-2 border-b border-[#F2E9E1] pb-2 last:border-b-0"
                >
                  <div>
                    <span className="font-medium text-[#A66A72] tabular-nums">
                      PDF Page {ref.pdfPage}
                    </span>
                    <p className="text-[#5B4B45] leading-snug">{ref.note}</p>
                  </div>
                  <span className="shrink-0 text-[10px] italic text-[#8D786E] tabular-nums">
                    {linkedChapter ? `Ch. ${formatChapterNum(linkedChapter.chapterNumber)}` : 'Open'}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[11px] text-[#84726B] leading-relaxed">
            PDF Page 5 (Corridor conversation) is kept open until you explain that story.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-1.5 rounded-full border border-[#D4B8BC] bg-[#FDFBF8]/95 px-2.5 py-2 backdrop-blur-md shadow-[0_10px_28px_rgba(46,35,32,0.1)]">
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportJson(file);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => setShowRefs((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#2E2320] hover:bg-[#F3E4E6] transition-colors whitespace-nowrap"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#A66A72]" />
          PDF Map
        </button>

        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#2E2320] hover:bg-[#F3E4E6] transition-colors whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 text-[#66554F]" />
          Export
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#2E2320] hover:bg-[#F3E4E6] transition-colors whitespace-nowrap"
        >
          <Upload className="h-3.5 w-3.5 text-[#66554F]" />
          Import
        </button>

        {confirmReset ? (
          <button
            type="button"
            onClick={() => {
              onResetBook();
              setConfirmReset(false);
            }}
            className="rounded-full bg-[#9E3A47] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap"
          >
            Confirm reset
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            title="Reset book text to initial version"
            className="inline-flex items-center justify-center rounded-full p-1.5 text-[#84726B] hover:bg-[#F3E4E6] hover:text-[#2E2320]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={onCloseEditMode}
          className="rounded-full bg-[#A66A72] px-3.5 py-1.5 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058] whitespace-nowrap"
        >
          Done
        </button>
      </div>
    </div>
  );
}
