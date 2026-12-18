export type MessageSender = 'you' | 'me' | 'note';

export interface ConversationMessage {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp?: string;
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  name: string;
  caption?: string;
  /** Stored in IndexedDB under this key; if null, not yet uploaded. */
  storageKey: string;
  /** Optional fallback inline URL if imported with data URL. */
  mimeType?: string;
  addedAt: string;
}

export type ConversationStyle = 'bubbles' | 'messenger';

export interface MemoryChapter {
  /** Stable internal identifier independent of chapter number or PDF page */
  id: string;
  /** Optional legacy label like "Memory A" */
  memoryCode?: string;
  /** Separate identifier: PDF page reference (e.g., "1", "19", "28", or "") */
  pdfPage: string;
  /** Optional note about the PDF page reference */
  pdfNote?: string;
  /** Title (kept empty for unwritten slots so nothing is invented) */
  title: string;
  /** ISO-like sortable date YYYY-MM-DD (empty string if undated) */
  dateSort: string;
  /** Human-readable date shown in UI */
  dateLabel: string;
  /** Whether the date is approximate / unconfirmed / pending verification */
  dateStatus: 'exact' | 'approximate' | 'verify' | 'unconfirmed' | 'unassigned';
  /** Detailed description in second-person narration ("You", "Your", "With you") */
  story: string[];
  /** Exact dialogue or summarized conversation */
  conversationStyle?: ConversationStyle;
  conversationTitle?: string;
  conversationDateHeader?: string;
  conversationIsSummary?: boolean;
  conversations: ConversationMessage[];
  /** Feelings during that moment */
  feelings: string;
  /** Optional personal concluding line */
  closingNote: string;
  /** Optional extra note / reminder for future editing */
  authorNote?: string;
  /** Uploaded images and videos (persisted in IndexedDB) */
  media: MediaItem[];
  /** Whether this chapter has real content provided yet */
  isFilled: boolean;
  /** Subtle tint palette for archival bookplate fallback */
  bookplateTint?: 'rose' | 'beige' | 'lavender' | 'blush';
}

export interface UnmappedPdfReference {
  pdfPage: string;
  note: string;
  assignedMemoryId?: string;
}

export interface SpecialEmotionalMessage {
  heading: string;
  subtitle: string;
  paragraphs: string[];
  handwrittenLine: string;
}

export interface FinalLetterData {
  salutation: string;
  dateLine: string;
  body: string;
  signOff: string;
  signature: string;
  isWritten: boolean;
}

export interface BirthdayMessageData {
  eyebrow: string;
  heading: string;
  greetingLine: string;
  paragraphs: string[];
  wishLine: string;
}

export interface BookData {
  version: number;
  title: string;
  subtitle: string;
  centralIdea: string;
  totalTargetChapters: number;
  birthday: BirthdayMessageData;
  memories: MemoryChapter[];
  specialMessage: SpecialEmotionalMessage;
  finalLetter: FinalLetterData;
  unmappedPdfRefs: UnmappedPdfReference[];
  lastUpdated: string;
}
