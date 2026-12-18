import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { FinalLetterData } from '../types/memory';

interface FinalLetterSectionProps {
  letter: FinalLetterData;
  editMode: boolean;
  onSave: (updated: FinalLetterData) => void;
}

export function FinalLetterSection({
  letter,
  editMode,
  onSave
}: FinalLetterSectionProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(letter);

  const openEditor = () => {
    setDraft(letter);
    setEditing(true);
  };

  const handleSave = () => {
    onSave({
      ...draft,
      isWritten: Boolean(draft.body.trim())
    });
    setEditing(false);
  };

  return (
    <section
      id="letter"
      className="bg-[#FBF7F2] py-24 sm:py-32 px-6 border-t border-[#ECE0D7] paper-grain"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="font-hand text-2xl text-[#A66A72]">The final page</p>
          <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-medium text-[#2E2320]">
            A Letter to You
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#66554F]">
            Intentionally left open for your own heartfelt words to Anna—never filled with generic text.
          </p>
        </div>

        <div className="mt-12 rounded-[26px] border border-[#E2D3C6] bg-[#FDFBF8] p-7 sm:p-12 shadow-[0_18px_46px_rgba(46,35,32,0.06)]">
          {editing ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#66554F] mb-1">Salutation</label>
                  <input
                    type="text"
                    value={draft.salutation}
                    onChange={(e) => setDraft({ ...draft, salutation: e.target.value })}
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66554F] mb-1">Date line</label>
                  <input
                    type="text"
                    value={draft.dateLine}
                    onChange={(e) => setDraft({ ...draft, dateLine: e.target.value })}
                    placeholder="e.g., Written for your birthday"
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#66554F] mb-1">Your letter</label>
                <textarea
                  rows={12}
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  placeholder="Write straight from your heart — how your journey began, the conversations you remember, the little gestures that made you happy, the confusing moments, and what you want Anna to know..."
                  className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-4 py-3 text-[15px] leading-[1.85] text-[#2E2320] focus:border-[#A66A72] focus:outline-none stationery-lines"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#66554F] mb-1">Sign-off</label>
                  <input
                    type="text"
                    value={draft.signOff}
                    onChange={(e) => setDraft({ ...draft, signOff: e.target.value })}
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66554F] mb-1">Your name / signature</label>
                  <input
                    type="text"
                    value={draft.signature}
                    onChange={(e) => setDraft({ ...draft, signature: e.target.value })}
                    placeholder="Optional signature"
                    className="w-full rounded-xl border border-[#DECFC4] bg-[#FBF7F2] px-3.5 py-2 text-sm text-[#2E2320] focus:border-[#A66A72] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-full border border-[#DECFC4] px-5 py-2 text-xs font-medium text-[#66554F] hover:text-[#2E2320]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#A66A72] px-6 py-2 text-xs font-medium text-[#FDFBF8] hover:bg-[#875058]"
                >
                  <Check className="h-3.5 w-3.5" /> Save letter
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFE5DC] pb-4">
                <p className="font-hand text-3xl sm:text-4xl text-[#875058]">
                  {letter.salutation}
                </p>
                <p className="text-xs italic text-[#8D786E]">{letter.dateLine}</p>
              </div>

              {letter.isWritten && letter.body.trim() ? (
                <div className="mt-7 space-y-4 font-serif text-[19px] sm:text-[21px] leading-[1.82] text-[#3F312C] whitespace-pre-line">
                  {letter.body}
                </div>
              ) : (
                <div className="mt-7 stationery-lines min-h-[260px] flex flex-col items-center justify-center text-center px-4">
                  <p className="font-serif italic text-xl sm:text-2xl text-[#6C5B55]">
                    This stationery page is waiting for your final letter.
                  </p>
                  <p className="mt-3 max-w-md text-xs sm:text-sm leading-relaxed text-[#84726B]">
                    When you are ready, gather everything you want to say—how you started as strangers, the memories and conversations you carry, the difficult moments, and your gratitude for the journey.
                  </p>
                  <button
                    type="button"
                    onClick={openEditor}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#A66A72] px-6 py-2.5 text-sm font-medium text-[#FDFBF8] hover:bg-[#875058] transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Write your letter
                  </button>
                </div>
              )}

              <div className="mt-10 pt-4">
                <p className="font-serif italic text-lg text-[#5B4B45]">{letter.signOff}</p>
                {letter.signature && (
                  <p className="mt-1 font-hand text-3xl text-[#875058]">{letter.signature}</p>
                )}
              </div>

              {letter.isWritten && editMode && (
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={openEditor}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DECFC4] px-4 py-1.5 text-xs font-medium text-[#66554F] hover:border-[#A66A72] hover:text-[#A66A72]"
                  >
                    <Pencil className="h-3 w-3" /> Edit letter
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
