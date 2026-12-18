/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { INITIAL_BOOK_DATA } from './data/initialMemories';
import { BookData, FinalLetterData, MemoryChapter, SpecialEmotionalMessage } from './types/memory';
import { sortAndIndexMemories } from './lib/sortMemories';
import { TopNav } from './components/TopNav';
import { WelcomeSection } from './components/WelcomeSection';
import { BirthdaySection } from './components/BirthdaySection';
import { JourneyOverview } from './components/JourneyOverview';
import { MemoriesSection } from './components/MemoriesSection';
import { SpecialConversationsSection } from './components/SpecialConversationsSection';
import { TimelineSection } from './components/TimelineSection';
import { EmotionalMessageSection } from './components/EmotionalMessageSection';
import { FinalLetterSection } from './components/FinalLetterSection';
import { ChapterReaderModal } from './components/ChapterReaderModal';
import { ChapterEditorModal } from './components/ChapterEditorModal';
import { AudioControl } from './components/AudioControl';
import { EditToolbar } from './components/EditToolbar';

const STORAGE_KEY = 'journey_two_souls_book_v1';

function loadBookData(): BookData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_BOOK_DATA;
    const parsed = JSON.parse(raw) as BookData;
    if (!parsed || !Array.isArray(parsed.memories)) return INITIAL_BOOK_DATA;
    return parsed;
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
      memories: prev.memories.map((m) => (m.id === updated.id ? updated : m)),
      lastUpdated: new Date().toISOString()
    }));
    setEditingChapterId(null);
    setToast('Chapter saved and ordered chronologically.');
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

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(book, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'a-journey-of-two-souls-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    setToast('Backup downloaded.');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BookData;
      if (!parsed || !Array.isArray(parsed.memories)) {
        setToast('Could not read that backup file.');
        return;
      }
      setBook(parsed);
      setToast('Memory book backup restored.');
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
          totalCount={indexedChapters.length}
          mappedPdfCount={mappedPdfCount}
          onJumpTimeline={() => scrollTo('timeline')}
        />

        <MemoriesSection
          chapters={indexedChapters}
          editMode={editMode}
          onOpenChapter={(id) => setActiveChapterId(id)}
          onEditChapter={(id) => setEditingChapterId(id)}
        />

        <SpecialConversationsSection
          chapters={indexedChapters}
          onOpenChapter={(id) => setActiveChapterId(id)}
        />

        <TimelineSection
          chapters={indexedChapters}
          editMode={editMode}
          onOpenChapter={(id) => setActiveChapterId(id)}
          onEditChapter={(id) => setEditingChapterId(id)}
        />

        <EmotionalMessageSection
          message={book.specialMessage}
          editMode={editMode}
          onSave={handleSaveMessage}
        />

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
