import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopNavProps {
  editMode: boolean;
  onToggleEditMode: () => void;
  activeSection: string;
}

const NAV_ITEMS = [
  { id: 'birthday', label: 'Birthday' },
  { id: 'memories', label: 'Memories' },
  { id: 'conversations', label: 'Conversations' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'letter', label: 'Letter' }
];

export function TopNav({ editMode, onToggleEditMode, activeSection }: TopNavProps) {
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleJump = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#FBF7F2]/95 backdrop-blur-md border-b border-[#E5D8CE]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="#welcome"
          onClick={(e) => {
            e.preventDefault();
            handleJump('welcome');
          }}
          className="font-serif text-lg sm:text-xl font-medium tracking-tight text-[#2E2320] whitespace-nowrap shrink-0"
        >
          A Journey of Two Souls
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm text-[#66554F]"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleJump(item.id);
                }}
                className={`relative whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#2E2320] ${
                  active ? 'text-[#2E2320] font-medium' : ''
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-[#A66A72] transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
              editMode
                ? 'bg-[#A66A72] text-[#FDFBF8] hover:bg-[#875058]'
                : 'border border-[#D9C7BC] bg-[#FDFBF8]/85 text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72]'
            }`}
          >
            {editMode ? 'Done Editing' : 'Edit Book'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#2E2320] md:hidden hover:bg-[#F3E4E6]/60 transition-colors"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Hairline reading progress bar */}
      <div className="h-[2px] w-full bg-transparent">
        <div
          aria-hidden="true"
          className="h-full bg-gradient-to-r from-[#B08B4F] via-[#A66A72] to-[#B08B4F] transition-[width] duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5D8CE] bg-[#FBF7F2] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <a
              href="#welcome"
              onClick={(e) => {
                e.preventDefault();
                handleJump('welcome');
              }}
              className="py-2.5 text-sm text-[#2E2320] border-b border-[#EFE5DC]"
            >
              Welcome
            </a>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleJump(item.id);
                }}
                className="py-2.5 text-sm text-[#2E2320] border-b border-[#EFE5DC] last:border-b-0"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
