/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { INITIAL_BOOK_DATA } from './data/initialMemories';
import { BookData, FinalLetterData, MemoryChapter, SpecialEmotionalMessage } from './types/memory';
import { getMediaBlob, saveMediaBlob } from './lib/mediaStore';
import { sortAndIndexMemories } from './lib/sortMemories';
import { TopNav } from './components/TopNav';
import { WelcomeSection } from './components/WelcomeSection';
import { BirthdaySection } from './components/BirthdaySection';
import { JourneyOverview } from './components/JourneyOverview';
import { MemoriesSection } from './components/MemoriesSection';
import { SpecialConversationsSection } from './components/SpecialConversationsSection';
import { TimelineSection } from './components/TimelineSection';
import { EmotionalMessageSection } from './components/EmotionalMessageSection';
import { PrivateFolderSection } from './components/PrivateFolderSection';
import { FinalLetterSection } from './components/FinalLetterSection';
import { ChapterReaderModal } from './components/ChapterReaderModal';
import { ChapterEditorModal } from './components/ChapterEditorModal';
import { AudioControl } from './components/AudioControl';
import { EditToolbar } from './components/EditToolbar';

const STORAGE_KEY = 'journey_two_souls_book_v1';
const VISIBLE_CHAPTER_COUNT = 32;
const LOCKED_CHAPTER_COUNT = 1;
const TOTAL_MEMORY_COUNT = VISIBLE_CHAPTER_COUNT + LOCKED_CHAPTER_COUNT; // 33 memories for 33rd birthday

function syncVisibleSlotCount(memories: MemoryChapter[], targetVisible: number): MemoryChapter[] {
  if (memories.length === targetVisible) return memories;
  if (memories.length > targetVisible) {
    const filled = memories.filter((m) => m.isFilled);
    const empty = memories.filter((m) => !m.isFilled);
    const emptySlotsNeeded = Math.max(0, targetVisible - filled.length);
    return [...filled, ...empty.slice(0, emptySlotsNeeded)];
  }
  // Add open empty slots without modifying any existing saved memory
  const tints: Array<'rose' | 'beige' | 'lavender' | 'blush'> = ['beige', 'lavender', 'blush', 'rose'];
  const existingIds = new Set(memories.map((m) => m.id));
  const added: MemoryChapter[] = [];
  let slotNum = memories.length + 1;
  while (memories.length + added.length < targetVisible) {
    let candidateId = `slot-${String(slotNum).padStart(2, '0')}`;
    while (existingIds.has(candidateId)) {
      slotNum += 1;
      candidateId = `slot-${String(slotNum).padStart(2, '0')}`;
    }
    existingIds.add(candidateId);
    added.push({
      id: candidateId,
      pdfPage: '',
      pdfNote: '',
      title: '',
      dateSort: '',
      dateLabel: 'Date to be added',
      dateStatus: 'unassigned',
      story: [],
      conversations: [],
      feelings: '',
      closingNote: '',
      authorNote: 'This chapter is waiting for your memory. Open Edit Book to write the title, date, story, dialogue, and attach photos or videos from your PDF.',
      media: [],
      isFilled: false,
      bookplateTint: tints[(slotNum - 1) % tints.length]
    });
    slotNum += 1;
  }
  return [...memories, ...added];
}

function loadBookData(): BookData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BOOK_DATA;
    const parsed = JSON.parse(raw) as BookData;
    if (!parsed || !Array.isArray(parsed.memories)) return INITIAL_BOOK_DATA;
    const syncedMemories =
      parsed.version >= 2
        ? parsed.memories
        : syncVisibleSlotCount(parsed.memories, VISIBLE_CHAPTER_COUNT);
    const updatedBirthday =
      parsed.birthday && parsed.birthday.eyebrow === 'Happy Birthday, Anna'
        ? {
            ...parsed.birthday,
            eyebrow: 'Happy 33rd Birthday, Anna',
            heading:
              parsed.birthday.heading === 'To you, on your birthday'
                ? 'To you, on your 33rd birthday'
                : parsed.birthday.heading
          }
        : parsed.birthday;
    return {
      ...parsed,
      totalTargetChapters: TOTAL_MEMORY_COUNT,
      birthday: updatedBirthday,
      memories: syncedMemories
    };
  } catch {
    return INITIAL_BOOK_DATA;
  }
}

export default function App() {
  const [book, setBook] = useState<BookData>(() => loadBookData());
  const [editMode, setEditMode] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState('welcome');
  const [showTop, setShowTop] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // Do not persist untouched initial baseline over future bundled book-data.json
    if (book.lastUpdated === INITIAL_BOOK_DATA.lastUpdated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
    } catch {
      // Silently ignore quota issues
    }
  }, [book]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Track visible section for subtle nav underline
  useEffect(() => {
    const ids = ['welcome', 'birthday', 'memories', 'conversations', 'timeline', 'letter'];
    const onScroll = () => {
      setShowTop(window.scrollY > 600);
      const scrollMark = window.scrollY + 200;
      let current = 'welcome';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMark) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const indexedChapters = useMemo(
    () => sortAndIndexMemories(book.memories),
    [book.memories]
  );

  const filledCount = useMemo(
    () => indexedChapters.filter((c) => c.isFilled).length,
    [indexedChapters]
  );

  const mappedPdfCount = useMemo(
    () => indexedChapters.filter((c) => Boolean(c.pdfPage)).length,
    [indexedChapters]
  );

  const activeIndex = activeChapterId
    ? indexedChapters.findIndex((c) => c.id === activeChapterId)
    : -1;
  const activeChapter = activeIndex >= 0 ? indexedChapters[activeIndex] : null;
  const prevChapter = activeIndex > 0 ? indexedChapters[activeIndex - 1] : null;
  const nextChapter =
    activeIndex >= 0 && activeIndex < indexedChapters.length - 1
      ? indexedChapters[activeIndex + 1]
      : null;

  const editingChapter = editingChapterId
    ? indexedChapters.find((c) => c.id === editingChapterId) ?? null
    : null;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveChapter = (updated: MemoryChapter) => {
    setBook((prev) => ({
      ...prev,
      version: Math.max(prev.version || 1, 2),
      memories: prev.memories.map((m) => (m.id === updated.id ? updated : m)),
      lastUpdated: new Date().toISOString()
    }));
    setEditingChapterId(null);
    setToast('Chapter saved and ordered chronologically.');
  };

  const handleDeleteChapter = (chapterId: string) => {
    setBook((prev) => ({
      ...prev,
      version: 2,
      memories: prev.memories.filter((m) => m.id !== chapterId),
      lastUpdated: new Date().toISOString()
    }));
    if (activeChapterId === chapterId) setActiveChapterId(null);
    setEditingChapterId(null);
    setToast('Chapter deleted and numbering updated.');
  };

  const handleSaveMessage = (updated: SpecialEmotionalMessage) => {
    setBook((prev) => ({
      ...prev,
      specialMessage: updated,
      lastUpdated: new Date().toISOString()
    }));
    setToast('Personal message updated.');
  };

  const handleSaveLetter = (updated: FinalLetterData) => {
    setBook((prev) => ({
      ...prev,
      finalLetter: updated,
      lastUpdated: new Date().toISOString()
    }));
    setToast('Your letter has been saved.');
  };

  // Auto-load bundled book-data.json when visitors open the published site
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await fetch('./book-data.json', { cache: 'no-store' });
        if (!res.ok) return;
        const text = await res.text();
        if (!text.trim().startsWith('{')) return;
        const parsed = JSON.parse(text) as BookData & {
          embeddedMedia?: Record<string, { dataUrl: string; mimeType: string }>;
        };
        if (!active || !parsed || !Array.isArray(parsed.memories)) return;

        // Only apply bundled file if visitor has no real local edits or bundled copy is newer
        const localRaw = window.localStorage.getItem(STORAGE_KEY);
        if (localRaw) {
          try {
            const localParsed = JSON.parse(localRaw) as BookData;
            const localHasPhotos = Array.isArray(localParsed?.memories) && localParsed.memories.some((m) => m.media?.length > 0);
            const bundledHasPhotos = parsed.memories.some((m) => m.media?.length > 0);
            const localIsNewer =
              localParsed?.lastUpdated &&
              parsed.lastUpdated &&
              localParsed.lastUpdated !== INITIAL_BOOK_DATA.lastUpdated &&
              localParsed.lastUpdated >= parsed.lastUpdated;
            // If visitor already has newer real edits (and isn't just missing bundled photos from an old empty cache), keep local
            if (localIsNewer && !(bundledHasPhotos && !localHasPhotos)) {
              return;
            }
          } catch {
            // Proceed to load bundled copy if local JSON is unreadable
          }
        }

        if (parsed.embeddedMedia && typeof parsed.embeddedMedia === 'object') {
          for (const [key, entry] of Object.entries(parsed.embeddedMedia)) {
            if (!entry?.dataUrl?.startsWith('data:')) continue;
            try {
              const blobRes = await fetch(entry.dataUrl);
              const blob = await blobRes.blob();
              await saveMediaBlob(key, blob);
            } catch {
              // Skip unreadable media item
            }
          }
        }
        const { embeddedMedia: _ignored, ...cleanBook } = parsed;
        if (active) {
          setBook({
            ...cleanBook,
            lastUpdated: cleanBook.lastUpdated || new Date().toISOString()
          });
        }
      } catch {
        // No bundled book-data.json present; keep initial chapters
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });

  const handleExportJson = async () => {
    setToast('Preparing full backup with photos...');
    const embeddedMedia: Record<string, { dataUrl: string; mimeType: string }> = {};

    for (const mem of book.memories) {
      for (const item of mem.media) {
        if (!item.storageKey) continue;
        try {
          const blob = await getMediaBlob(item.storageKey);
          if (blob) {
            const dataUrl = await blobToDataUrl(blob);
            embeddedMedia[item.storageKey] = {
              dataUrl,
              mimeType: blob.type || item.mimeType || 'application/octet-stream'
            };
          }
        } catch {
          // Skip missing blob safely
        }
      }
    }

    // Also include optional custom background audio if present
    try {
      const audioBlob = await getMediaBlob('custom_bg_audio_track');
      if (audioBlob) {
        const dataUrl = await blobToDataUrl(audioBlob);
        embeddedMedia['custom_bg_audio_track'] = {
          dataUrl,
          mimeType: audioBlob.type || 'audio/mpeg'
        };
      }
    } catch {
      // Ignore missing audio
    }

    const payload = {
      ...book,
      embeddedMedia
    };

    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'book-data.json';
    a.click();
    URL.revokeObjectURL(url);
    const mediaCount = Object.keys(embeddedMedia).length;
    setToast(
      mediaCount > 0
        ? `Backup saved with ${mediaCount} media file(s)!`
        : 'Backup downloaded (book-data.json).'
    );
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BookData & {
        embeddedMedia?: Record<string, { dataUrl: string; mimeType: string }>;
      };
      if (!parsed || !Array.isArray(parsed.memories)) {
        setToast('Could not read that backup file.');
        return;
      }

      if (parsed.embeddedMedia && typeof parsed.embeddedMedia === 'object') {
        for (const [key, entry] of Object.entries(parsed.embeddedMedia)) {
          if (!entry?.dataUrl?.startsWith('data:')) continue;
          try {
            const blobRes = await fetch(entry.dataUrl);
            const blob = await blobRes.blob();
            await saveMediaBlob(key, blob);
          } catch {
            // Skip unreadable media item
          }
        }
      }

      const { embeddedMedia: _ignored, ...cleanBook } = parsed;
      setBook(cleanBook);
      setToast('Full memory book backup restored!');
    } catch {
      setToast('Invalid JSON backup file.');
    }
  };

  const handleResetBook = () => {
    setBook(INITIAL_BOOK_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setToast('Book reset to initial memories.');
  };

  return (
    <div className="min-h-screen bg-[#FBF7F2] text-[#2E2320]">
      <TopNav
        editMode={editMode}
        onToggleEditMode={() => setEditMode((e) => !e)}
        activeSection={activeSection}
      />

      <main>
        <WelcomeSection
          title={book.title}
          subtitle={book.subtitle}
          centralIdea={book.centralIdea}
          onStartJourney={() => scrollTo('birthday')}
        />

        <BirthdaySection
          birthday={book.birthday}
          onContinue={() => scrollTo('memories')}
        />

        <JourneyOverview
          filledCount={filledCount}
          visibleCount={indexedChapters.length}
          lockedCount={LOCKED_CHAPTER_COUNT}
          totalCount={TOTAL_MEMORY_COUNT}
          mappedPdfCount={mappedPdfCount}
          onJumpTimeline={() => scrollTo('timeline')}
        />

        <MemoriesSection
          chapters={indexedChapters}
          lockedCount={LOCKED_CHAPTER_COUNT}
          totalCount={TOTAL_MEMORY_COUNT}
          editMode={editMode}
          onOpenChapter={(id) => setActiveChapterId(id)}
          onEditChapter={(id) => setEditingChapterId(id)}
          onOpenPrivateFolder={() => scrollTo('private-folder')}
        />

        <SpecialConversationsSection
          chapters={indexedChapters}
          onOpenChapter={(id) => setActiveChapterId(id)}
        />

        <TimelineSection
          chapters={indexedChapters}
          lockedCount={LOCKED_CHAPTER_COUNT}
          totalCount={TOTAL_MEMORY_COUNT}
          editMode={editMode}
          onOpenChapter={(id) => setActiveChapterId(id)}
          onEditChapter={(id) => setEditingChapterId(id)}
          onOpenPrivateFolder={() => scrollTo('private-folder')}
        />

        <EmotionalMessageSection
          message={book.specialMessage}
          editMode={editMode}
          onSave={handleSaveMessage}
        />

        <PrivateFolderSection onNotify={(msg) => setToast(msg)} />

        <FinalLetterSection
          letter={book.finalLetter}
          editMode={editMode}
          onSave={handleSaveLetter}
        />
      </main>

      <footer className="border-t border-[#E5D8CE] bg-[#F4ECE4] px-6 py-12 text-center">
        <p className="font-serif text-xl text-[#2E2320]">A Journey of Two Souls</p>
        <p className="mt-1.5 font-serif italic text-sm text-[#66554F]">
          “From Strangers to My Last 7 Minutes Priority”
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#66554F]">
          <button
            type="button"
            onClick={() => scrollTo('memories')}
            className="hover:text-[#A66A72] transition-colors"
          >
            Our 33 Memories
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => scrollTo('private-folder')}
            className="hover:text-[#A66A72] transition-colors"
          >
            Private Keepsake Folder
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => scrollTo('letter')}
            className="hover:text-[#A66A72] transition-colors"
          >
            A Letter to You
          </button>
        </div>
        <p className="mt-5 text-xs text-[#84726B]">
          A personal birthday gift memory book made for Anna.
        </p>
      </footer>

      {/* Discreet background music controller */}
      <AudioControl />

      {/* Back to top button (hidden when edit toolbar occupies bottom-right) */}
      {showTop && !editMode && (
        <button
          type="button"
          onClick={() => scrollTo('welcome')}
          aria-label="Back to top"
          className="fixed bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DECFC4] bg-[#FDFBF8]/92 text-[#2E2320] backdrop-blur-md shadow-[0_8px_24px_rgba(46,35,32,0.08)] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Edit mode floating toolbar */}
      {editMode && (
        <EditToolbar
          unmappedPdfRefs={book.unmappedPdfRefs}
          chapters={indexedChapters}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onResetBook={handleResetBook}
          onCloseEditMode={() => setEditMode(false)}
        />
      )}

      {/* Chapter Reader Modal */}
      {activeChapter && (
        <ChapterReaderModal
          chapter={activeChapter}
          prevChapter={prevChapter}
          nextChapter={nextChapter}
          onClose={() => setActiveChapterId(null)}
          onNavigate={(id) => setActiveChapterId(id)}
          onEdit={(id) => setEditingChapterId(id)}
        />
      )}

      {/* Chapter Editor Modal */}
      {editingChapter && (
        <ChapterEditorModal
          chapter={editingChapter}
          onSave={handleSaveChapter}
          onDelete={handleDeleteChapter}
          onClose={() => setEditingChapterId(null)}
        />
      )}

      {/* Subtle status toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-[#2E2320] px-5 py-2 text-xs font-medium text-[#FDFBF8] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
