import { ConversationMessage, ConversationStyle } from '../types/memory';

interface MessengerCardProps {
  messages: ConversationMessage[];
  style?: ConversationStyle;
  title?: string;
  dateHeader?: string;
  isSummary?: boolean;
}

export function MessengerCard({
  messages,
  style = 'bubbles',
  title = 'Conversation',
  dateHeader,
  isSummary = false
}: MessengerCardProps) {
  if (!messages || messages.length === 0) return null;

  if (style === 'messenger') {
    return (
      <div className="overflow-hidden rounded-2xl border border-[#DFD4CC] bg-[#FDFBF8] shadow-[0_8px_28px_rgba(46,35,32,0.05)]">
        {/* Realistic soft Facebook / Messenger header */}
        <div className="flex items-center justify-between border-b border-[#EAE0D8] bg-[#F7F2EE] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECE7F1] font-serif text-base font-semibold text-[#5E4E6B]">
              A
            </div>
            <div>
              <p className="text-sm font-medium text-[#2E2320] leading-tight">
                You <span className="font-normal text-[#84726B]">(Anna)</span>
              </p>
              <p className="text-[11px] text-[#84726B]">
                {title}
              </p>
            </div>
          </div>
          {dateHeader && (
            <span className="text-[11px] text-[#84726B] tabular-nums">{dateHeader}</span>
          )}
        </div>

        {/* Message thread */}
        <div className="space-y-3 bg-[#FCF9F6] px-4 py-5 sm:px-5">
          {messages.map((msg) => {
            if (msg.sender === 'note') {
              return (
                <div key={msg.id} className="flex justify-center py-1.5">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#EFE7F2]/80 px-3.5 py-1.5 text-xs italic text-[#6D5B7B]">
                    <span className="inline-flex gap-0.5" aria-hidden="true">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#9D89AE]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#9D89AE]/70" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#9D89AE]/40" />
                    </span>
                    <span>{msg.text}</span>
                  </div>
                </div>
              );
            }

            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-[#84726B]">
                  <span className="font-medium text-[#66554F]">
                    {isMe ? 'Me' : 'You'}
                  </span>
                  {msg.timestamp && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{msg.timestamp}</span>
                    </>
                  )}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${
                    isMe
                      ? 'rounded-br-md bg-[#A66A72] text-[#FDFBF8]'
                      : 'rounded-bl-md bg-[#EFE7E2] text-[#2E2320]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-[#EAE0D8] bg-[#F7F2EE]/60 px-4 py-2 text-[11px] text-[#84726B]">
          {isSummary
            ? 'Summarised from memory'
            : 'Preserved wording as remembered — zero invented replies'}
        </div>
      </div>
    );
  }

  // Editorial diary speech bubbles
  return (
    <div className="space-y-3 rounded-2xl border border-[#E5D8CE] bg-[#FBF7F2] p-5">
      <div className="flex items-center justify-between border-b border-[#EAE0D8] pb-2.5">
        <span className="font-serif text-base font-medium text-[#2E2320]">{title}</span>
        {dateHeader && <span className="text-xs text-[#84726B]">{dateHeader}</span>}
      </div>
      <div className="space-y-3 pt-1">
        {messages.map((msg) => {
          if (msg.sender === 'note') {
            return (
              <p key={msg.id} className="text-center font-serif italic text-sm text-[#7A6760] py-1">
                {msg.text}
              </p>
            );
          }
          const isMe = msg.sender === 'me';
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <span className="mb-1 text-xs text-[#84726B]">
                {isMe ? 'Me' : 'You'}
                {msg.timestamp ? ` · ${msg.timestamp}` : ''}
              </span>
              <p
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${
                  isMe
                    ? 'bg-[#F3E4E6] text-[#2E2320]'
                    : 'bg-[#FDFBF8] border border-[#E5D8CE] text-[#2E2320]'
                }`}
              >
                “{msg.text}”
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
