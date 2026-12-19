import { useRef, useState } from 'react';
import { Check, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { ConversationMessage, ConversationStyle, MediaItem, MemoryChapter, MessageSender } from '../types/memory';
import { deleteMediaBlob, saveMediaBlob } from '../lib/mediaStore';
import { formatChapterNum, IndexedMemoryChapter } from '../lib/sortMemories';
import { useMediaObjectUrl } from './MediaFrame';

interface ChapterEditorModalProps {
  chapter: IndexedMemoryChapter;
  onSave: (updated: MemoryChapter) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

function EditorMediaThumb({
  item,
  onRemove,
  onCaptionChange
}: {
  item: MediaItem;
  onRemove: () => void;
  onCaptionChange: (caption: string) => void;
}) {
  const url = useMediaObjectUrl(item);
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E5D8CE] bg-[#FBF7F2] p-2.5">
      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EFE6DE]">
        {url ? (
          item.type === 'video' ? (
            <video src={url} muted className="h-full w-full object-cover" />
          ) : (
            <img src={url} alt={item.caption || item.name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-[#84726B]">
            {item.type}
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-[#2E2320]">{item.name}</p>
        <input
          type="text"
          value={item.caption || ''}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder="Optional caption..."
          className="mt-1.5 w-full rounded-lg border border-[#E2D4C9] bg-[#FDFBF8] px-2.5 py-1 text-xs text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${item.name}`}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8D786E] hover:bg-[#F3E4E6] hover:text-[#A66A72]"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function ChapterEditorModal({
  chapter,
  onSave,
  onDelete,
  onClose
}: ChapterEditorModalProps) {
  const [draft, setDraft] = useState<MemoryChapter>({
    ...chapter,
    story: [...chapter.story],
    conversations: chapter.conversations.map((c) => ({ ...c })),
    media: chapter.media.map((m) => ({ ...m }))
  });
  const [storyText, setStoryText] = useState(chapter.story.join('\n\n'));
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setErrorMsg(null);
    const added: MediaItem[] = [];

    for (const file of files) {
      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');
      if (!isVideo && !isImage) continue;
      const key = `${draft.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        await saveMediaBlob(key, file);
        added.push({
          id: key,
          type: isVideo ? 'video' : 'image',
          name: file.name,
          caption: '',
          storageKey: key,
          mimeType: file.type,
          addedAt: new Date().toISOString()
        });
      } catch {
        setErrorMsg('Could not store one of the selected files in browser storage.');
      }
    }

    setDraft((prev) => ({ ...prev, media: [...prev.media, ...added] }));
    setUploading(false);
    e.target.value = '';
  };

  const handleRemoveMedia = async (item: MediaItem) => {
    try {
      await deleteMediaBlob(item.storageKey);
    } catch {
      // Ignore deletion errors
    }
    setDraft((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== item.id)
    }));
  };

  const addMessage = () => {
    const next: ConversationMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'you',
      text: '',
      timestamp: ''
    };
    setDraft((prev) => ({ ...prev, conversations: [...prev.conversations, next] }));
  };

  const updateMessage = (id: string, patch: Partial<ConversationMessage>) => {
    setDraft((prev) => ({
      ...prev,
      conversations: prev.conversations.map((m) => (m.id === id ? { ...m, ...patch } : m))
    }));
  };

  const removeMessage = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      conversations: prev.conversations.filter((m) => m.id !== id)
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedParagraphs = storyText
      .split(/\n{2,}/)
      .map((s) => s.trim())
      .filter(Boolean);
    const cleanedConversations = draft.conversations.filter((c) => c.text.trim());
    const hasContent =
      Boolean(draft.title.trim()) ||
      cleanedParagraphs.length > 0 ||
      cleanedConversations.length > 0 ||
      draft.media.length > 0;

    onSave({
      ...draft,
      title: draft.title.trim(),
      dateLabel: draft.dateLabel.trim() || (hasContent ? 'Date to be added' : 'Date to be added'),
      story: cleanedParagraphs,
      conversations: cleanedConversations,
      isFilled: hasContent
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Edit Chapter ${chapter.chapterNumber}`}
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-[#2E2320]/55 backdrop-blur-[3px] p-0 sm:p-6"
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="my-0 sm:my-auto w-full max-w-2xl sm:rounded-[26px] border border-[#E5D8CE] bg-[#FDFBF8] shadow-[0_24px_64px_rgba(46,35,32,0.2)] overflow-hidden"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE0D8] bg-[#FDFBF8] px-6 py-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A66A72] tabular-nums">
              Editing · Currently Chapter {formatChapterNum(chapter.chapterNumber)}
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#2E2320]">
              {draft.title || 'Write Memory Details'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#66554F] hover:bg-[#F3E4E6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6 max-h-[75vh] overflow-y-auto">
          {/* Separate identifiers */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Chapter Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g., First Meeting"
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Sortable Date (controls chronological order)
              </label>
              <input
                type="date"
                value={draft.dateSort}
                onChange={(e) => setDraft({ ...draft, dateSort: e.target.value })}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Displayed Date Label
              </label>
              <input
                type="text"
                value={draft.dateLabel}
                onChange={(e) => setDraft({ ...draft, dateLabel: e.target.value })}
                placeholder="e.g., Around March 2020"
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Date Certainty
              </label>
              <select
                value={draft.dateStatus}
                onChange={(e) =>
                  setDraft({ ...draft, dateStatus: e.target.value as MemoryChapter['dateStatus'] })
                }
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              >
                <option value="exact">Exact date</option>
                <option value="approximate">Approximate date</option>
                <option value="verify">To verify</option>
                <option value="unconfirmed">Not yet confirmed</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                PDF Page Reference (separate from chapter #)
              </label>
              <input
                type="text"
                value={draft.pdfPage}
                onChange={(e) => setDraft({ ...draft, pdfPage: e.target.value })}
                placeholder="e.g., 5, 19, or leave blank"
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>
          </div>

          {/* Media upload */}
          <div className="border-t border-[#EAE0D8] pt-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-xs font-medium text-[#2E2320]">Photographs & Videos</p>
                <p className="text-[11px] text-[#84726B]">
                  Saved locally in your browser. Attach your original PDF images or videos here.
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFiles}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CBB4A3] px-3.5 py-1.5 text-xs font-medium text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72] whitespace-nowrap"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? 'Saving...' : 'Upload'}
              </button>
            </div>
            {errorMsg && <p className="mb-2 text-xs text-[#9E3A47]">{errorMsg}</p>}
            {draft.media.length > 0 && (
              <div className="space-y-2">
                {draft.media.map((item) => (
                  <EditorMediaThumb
                    key={item.id}
                    item={item}
                    onRemove={() => handleRemoveMedia(item)}
                    onCaptionChange={(caption) =>
                      setDraft((prev) => ({
                        ...prev,
                        media: prev.media.map((m) => (m.id === item.id ? { ...m, caption } : m))
                      }))
                    }
                  />
                ))}
              </div>
            )}
          </div>

          {/* Story narration */}
          <div className="border-t border-[#EAE0D8] pt-5">
            <label className="block text-xs font-medium text-[#5B4B45] mb-1">
              Story Description (use "You", "Your", "With you" — blank line between paragraphs)
            </label>
            <textarea
              rows={6}
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="Write what happened directly to your brother..."
              className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm leading-relaxed text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
            />
          </div>

          {/* Feelings & closing */}
          <div className="grid gap-4 sm:grid-cols-1">
            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                What I Felt in That Moment
              </label>
              <textarea
                rows={3}
                value={draft.feelings}
                onChange={(e) => setDraft({ ...draft, feelings: e.target.value })}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm leading-relaxed text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5B4B45] mb-1">
                Personal Concluding Line (optional)
              </label>
              <input
                type="text"
                value={draft.closingNote}
                onChange={(e) => setDraft({ ...draft, closingNote: e.target.value })}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>
          </div>

          {/* Conversation builder */}
          <div className="border-t border-[#EAE0D8] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <p className="text-xs font-medium text-[#2E2320]">Conversation / Messages</p>
              <div className="flex items-center gap-2">
                <select
                  value={draft.conversationStyle || 'bubbles'}
                  onChange={(e) =>
                    setDraft({ ...draft, conversationStyle: e.target.value as ConversationStyle })
                  }
                  className="rounded-lg border border-[#DECFC4] bg-[#FBF7F2] px-2.5 py-1 text-xs text-[#2E2320]"
                >
                  <option value="bubbles">Diary bubbles</option>
                  <option value="messenger">Facebook / Messenger view</option>
                </select>
                <button
                  type="button"
                  onClick={addMessage}
                  className="inline-flex items-center gap-1 rounded-full border border-[#CBB4A3] px-3 py-1 text-xs font-medium text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add line
                </button>
              </div>
            </div>

            {draft.conversations.length > 0 && (
              <div className="space-y-2.5">
                {draft.conversations.map((msg) => (
                  <div key={msg.id} className="grid grid-cols-12 gap-2 items-center rounded-xl bg-[#FBF7F2] border border-[#E5D8CE] p-2.5">
                    <select
                      value={msg.sender}
                      onChange={(e) => updateMessage(msg.id, { sender: e.target.value as MessageSender })}
                      className="col-span-4 sm:col-span-2 rounded-lg border border-[#DECFC4] bg-[#FDFBF8] px-2 py-1.5 text-xs text-[#2E2320]"
                    >
                      <option value="you">You</option>
                      <option value="me">Me</option>
                      <option value="note">Note</option>
                    </select>
                    <input
                      type="text"
                      value={msg.text}
                      onChange={(e) => updateMessage(msg.id, { text: e.target.value })}
                      placeholder="Exact message..."
                      className="col-span-8 sm:col-span-6 rounded-lg border border-[#DECFC4] bg-[#FDFBF8] px-2.5 py-1.5 text-xs text-[#2E2320]"
                    />
                    <input
                      type="text"
                      value={msg.timestamp || ''}
                      onChange={(e) => updateMessage(msg.id, { timestamp: e.target.value })}
                      placeholder="Time"
                      className="col-span-9 sm:col-span-3 rounded-lg border border-[#DECFC4] bg-[#FDFBF8] px-2.5 py-1.5 text-xs text-[#2E2320]"
                    />
                    <button
                      type="button"
                      onClick={() => removeMessage(msg.id)}
                      aria-label="Remove message"
                      className="col-span-3 sm:col-span-1 flex justify-center text-[#8D786E] hover:text-[#A66A72]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE0D8] bg-[#FBF7F2] px-6 py-4">
          {onDelete ? (
            confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    for (const item of draft.media) {
                      try {
                        await deleteMediaBlob(item.storageKey);
                      } catch {
                        // Ignore cleanup errors
                      }
                    }
                    onDelete(chapter.id);
                  }}
                  className="rounded-full bg-[#9E3A47] px-4 py-2 text-xs font-medium text-white hover:bg-[#842D39]"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-[#66554F] hover:text-[#2E2320]"
                >
                  Keep
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8D786E] hover:text-[#9E3A47] transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete chapter
              </button>
            )
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#D9C7BC] px-5 py-2 text-xs font-medium text-[#66554F] hover:text-[#2E2320]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#A66A72] px-6 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058]"
            >
              <Check className="h-3.5 w-3.5" /> Save chapter
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
