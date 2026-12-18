import { MemoryChapter } from '../types/memory';

export interface IndexedMemoryChapter extends MemoryChapter {
  /** Dynamic chronological chapter number (1..33), separate from PDF page */
  chapterNumber: number;
}

/**
 * Sorts memories chronologically by dateSort.
 * Filled memories with dates come first (ascending), followed by filled undated
 * memories, followed by empty placeholder slots awaiting stories.
 */
export function sortAndIndexMemories(memories: MemoryChapter[]): IndexedMemoryChapter[] {
  const sorted = [...memories].sort((a, b) => {
    if (a.isFilled && !b.isFilled) return -1;
    if (!a.isFilled && b.isFilled) return 1;

    if (a.isFilled && b.isFilled) {
      const aHasDate = Boolean(a.dateSort);
      const bHasDate = Boolean(b.dateSort);
      if (aHasDate && bHasDate) {
        if (a.dateSort !== b.dateSort) {
          return a.dateSort.localeCompare(b.dateSort);
        }
        return (a.memoryCode || a.id).localeCompare(b.memoryCode || b.id);
      }
      if (aHasDate && !bHasDate) return -1;
      if (!aHasDate && bHasDate) return 1;
      return a.id.localeCompare(b.id);
    }

    return a.id.localeCompare(b.id);
  });

  return sorted.map((mem, idx) => ({
    ...mem,
    chapterNumber: idx + 1
  }));
}

export function getDateStatusLabel(status: MemoryChapter['dateStatus']): string {
  switch (status) {
    case 'approximate':
      return 'Approximate date';
    case 'verify':
      return 'Date to verify';
    case 'unconfirmed':
      return 'Date not confirmed';
    case 'unassigned':
      return 'Awaiting memory';
    default:
      return '';
  }
}

export function formatChapterNum(num: number): string {
  return String(num).padStart(2, '0');
}
