import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { SpecialEmotionalMessage } from '../types/memory';

interface EmotionalMessageSectionProps {
  message: SpecialEmotionalMessage;
  editMode: boolean;
  onSave: (updated: SpecialEmotionalMessage) => void;
}

export function EmotionalMessageSection({
  message,
  editMode,
  onSave
}: EmotionalMessageSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message);

  const openEditor = () => {
    setDraft(message);
    setEditing(true);
  };

  const handleSave = () => {
    onSave({
      ...draft,
      paragraphs: draft.paragraphs.map((p) => p.trim()).filter(Boolean)
    });
    setEditing(false);
  };

  return (
    <section
      id="message"
      className="relative overflow-hidden bg-gradient-to-b from-[#F3EBF0] via-[#F6EFF3] to-[#FBF7F2] py-24 sm:py-32 px-6 border-t border-[#E6DAE2]"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="font-hand text-2xl text-[#875058]">A quiet note from my heart</p>
          <h2 className="mt-2 font-serif text-3xl sm:text-5xl font-medium leading-[1.15] text-[#2E2320]">
            {message.heading}
          </h2>
          <p className="mt-3 font-serif italic text-lg sm:text-xl text-[#6D5B7B]">
            {message.subtitle}
          </p>
        </div>

        <div aria-hidden="true" className="mx-auto my-8 h-px w-20 bg-[#CDBFD0]" />

        {editing ? (
          <div className="space-y-4 rounded-2xl border border-[#D8CBDC] bg-[#FDFBF8] p-6 sm:p-8 shadow-sm">
            <div>
              <label className="block text-xs font-medium text-[#66554F] mb-1">Heading</label>
              <input
                type="text"
                value={draft.heading}
                onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#66554F] mb-1">Subtitle</label>
              <input
                type="text"
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#66554F] mb-1">
                Personal Message Paragraphs (blank line between paragraphs)
              </label>
              <textarea
                rows={7}
                value={draft.paragraphs.join('\n\n')}
                onChange={(e) =>
                  setDraft({ ...draft, paragraphs: e.target.value.split(/\n{2,}/) })
                }
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2.5 text-sm leading-relaxed text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#66554F] mb-1">
                Closing Handwritten Line
              </label>
              <input
                type="text"
                value={draft.handwrittenLine}
                onChange={(e) => setDraft({ ...draft, handwrittenLine: e.target.value })}
                className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-full border border-[#DECFC4] px-4 py-2 text-xs font-medium text-[#66554F] hover:text-[#2E2320]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#A66A72] px-5 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058]"
              >
                <Check className="h-3.5 w-3.5" /> Save message
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-[26px] border border-[#E0D4E3] bg-[#FDFBF8]/88 px-7 py-9 sm:px-12 sm:py-12 shadow-[0_12px_36px_rgba(74,56,74,0.05)]">
            <div className="space-y-5 text-[15.5px] sm:text-[16.5px] leading-[1.9] text-[#3F312C]">
              {message.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {message.handwrittenLine && (
              <p className="mt-8 border-t border-[#EAE0EC] pt-6 text-center font-hand text-2xl sm:text-3xl leading-snug text-[#875058]">
                {message.handwrittenLine}
              </p>
            )}

            {editMode && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={openEditor}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C2D6] px-4 py-1.5 text-xs font-medium text-[#5E4E6B] hover:border-[#A66A72] hover:text-[#A66A72]"
                >
                  <Pencil className="h-3 w-3" /> Edit this personal message
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
