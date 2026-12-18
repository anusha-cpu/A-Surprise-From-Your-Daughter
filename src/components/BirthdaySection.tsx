import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { BirthdayMessageData } from '../types/memory';

interface BirthdaySectionProps {
  birthday: BirthdayMessageData;
  onContinue: () => void;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  w: number;
  h: number;
  color: string;
  alpha: number;
}

const CONFETTI_COLORS = ['#C69B6D', '#C98A92', '#B7A6C8', '#E9C9C9', '#DFCFAF'];

export function BirthdaySection({ birthday, onContinue }: BirthdaySectionProps) {
  const [candlesLit, setCandlesLit] = useState(true);
  const [wishMade, setWishMade] = useState(false);
  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const launchConfetti = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const width = parent.clientWidth;
    const height = parent.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pieces: ConfettiPiece[] = Array.from({ length: 68 }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * 200,
      y: height * 0.25 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 5.2,
      vy: -(Math.random() * 4.5 + 2.2),
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      w: Math.random() * 6 + 4,
      h: Math.random() * 9 + 5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      alpha: 0.9
    }));

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.vx *= 0.992;
        p.rot += p.vRot;
        p.alpha = Math.max(0, p.alpha - 0.0055);
        if (p.alpha > 0 && p.y < height + 30) {
          alive = true;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleCandleClick = () => {
    if (candlesLit) {
      setCandlesLit(false);
      setWishMade(true);
      launchConfetti();
    } else {
      setCandlesLit(true);
      setWishMade(false);
    }
  };

  return (
    <section
      id="birthday"
      className="relative overflow-hidden bg-[#FDFBF8] py-24 sm:py-32 px-6 border-t border-[#ECE0D7]"
    >
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full z-20"
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Left: Minimalist heirloom cake illustration */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <button
              type="button"
              onClick={handleCandleClick}
              className="group relative flex flex-col items-center rounded-[28px] border border-[#E7DAD0] bg-[#FBF7F2] px-8 pt-10 pb-8 transition-all duration-300 hover:border-[#D4B8BC] hover:shadow-[0_14px_38px_rgba(46,35,32,0.06)] focus-visible:outline-2"
              aria-label={candlesLit ? 'Blow out the birthday candle and release confetti' : 'Relight the birthday candle'}
            >
              <svg
                viewBox="0 0 260 270"
                className="h-56 w-56 sm:h-64 sm:w-64"
                role="img"
                aria-label="Minimalist layered birthday cake with a glowing candle"
              >
                {/* Soft candle halo */}
                {candlesLit && (
                  <circle
                    cx="130"
                    cy="54"
                    r="38"
                    fill="#DFCFAF"
                    className="animate-halo"
                    opacity="0.45"
                  />
                )}

                {/* Cake plate */}
                <ellipse cx="130" cy="236" rx="108" ry="15" fill="#EBE0D6" />
                <ellipse cx="130" cy="231" rx="104" ry="13" fill="#FDFBF8" stroke="#DECFC4" strokeWidth="1.2" />

                {/* Bottom tier */}
                <rect x="46" y="168" width="168" height="60" rx="10" fill="#F2E4E4" stroke="#DCC5C7" strokeWidth="1.2" />
                {/* Frosting wave bottom tier */}
                <path
                  d="M46 178 C64 192, 82 170, 100 184 C118 196, 138 172, 158 186 C178 196, 198 172, 214 182 L214 168 L46 168 Z"
                  fill="#FDFBF8"
                  stroke="#E3D2CA"
                  strokeWidth="1"
                />

                {/* Top tier */}
                <rect x="74" y="114" width="112" height="55" rx="9" fill="#ECE7F1" stroke="#D5CDE0" strokeWidth="1.2" />
                {/* Frosting wave top tier */}
                <path
                  d="M74 124 C90 136, 104 118, 120 130 C136 140, 152 118, 168 130 C176 135, 182 128, 186 124 L186 114 L74 114 Z"
                  fill="#FDFBF8"
                  stroke="#DFD4CE"
                  strokeWidth="1"
                />

                {/* Subtle pearl dots along rim */}
                {[92, 111, 130, 149, 168].map((cx) => (
                  <circle key={cx} cx={cx} cy="168" r="2.6" fill="#C9AE7E" opacity="0.85" />
                ))}
                {[66, 87, 108, 130, 152, 173, 194].map((cx) => (
                  <circle key={cx} cx={cx} cy="227" r="2.2" fill="#B8878E" opacity="0.55" />
                ))}

                {/* Botanical sprig detail on cake */}
                <path d="M116 202 Q130 192 144 202" fill="none" stroke="#B08B4F" strokeWidth="1.2" strokeLinecap="round" />
                <circle cx="130" cy="197" r="2" fill="#A66A72" />

                {/* Candle stem */}
                <rect x="125" y="72" width="10" height="42" rx="3" fill="#FDFBF8" stroke="#D9C7BC" strokeWidth="1.2" />
                <path d="M126 84 L134 80 M126 94 L134 90 M126 104 L134 100" stroke="#DFCFAF" strokeWidth="1.5" strokeLinecap="round" />

                {/* Wick */}
                <line x1="130" y1="65" x2="130" y2="72" stroke="#5B4B45" strokeWidth="1.6" strokeLinecap="round" />

                {/* Animated flame */}
                {candlesLit ? (
                  <g className="animate-flame">
                    <path
                      d="M130 40 C138 50, 138 60, 130 65 C122 60, 122 50, 130 40 Z"
                      fill="#E5A952"
                    />
                    <path
                      d="M130 48 C134 54, 134 60, 130 63 C126 60, 126 54, 130 48 Z"
                      fill="#FFF5D6"
                    />
                  </g>
                ) : (
                  <path
                    d="M130 61 C126 53, 134 46, 130 37"
                    fill="none"
                    stroke="#A79994"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.6"
                  />
                )}
              </svg>

              <span className="mt-2 font-hand text-xl text-[#A66A72]">
                {candlesLit ? 'Tap the cake to make a wish' : 'Happy Birthday, Anna!'}
              </span>
              {wishMade && (
                <span className="mt-1 text-xs text-[#84726B]">
                  Tap again to relight the candle
                </span>
              )}
            </button>
          </div>

          {/* Right: Heartfelt mature birthday message */}
          <div className="lg:col-span-7">
            <p className="font-hand text-2xl text-[#A66A72]">{birthday.eyebrow}</p>
            <h2 className="mt-2 font-serif text-4xl sm:text-5xl font-medium leading-[1.14] text-[#2E2320]">
              {birthday.heading}
            </h2>
            <p className="mt-4 font-serif italic text-xl text-[#66554F]">
              {birthday.greetingLine}
            </p>

            <div aria-hidden="true" className="my-7 h-px w-16 bg-[#D9C7BC]" />

            <div className="space-y-4 max-w-[64ch] text-[15.5px] leading-[1.85] text-[#4E3F39]">
              {birthday.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <p className="mt-7 font-hand text-2xl text-[#875058]">
              {birthday.wishLine}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onContinue}
                className="group inline-flex items-center gap-2 rounded-full bg-[#2E2320] px-7 py-3 text-sm font-medium text-[#FDFBF8] transition-all duration-200 hover:bg-[#493733] whitespace-nowrap"
              >
                <span>Continue to Our Memories</span>
                <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              </button>

              {candlesLit && (
                <button
                  type="button"
                  onClick={handleCandleClick}
                  className="inline-flex items-center gap-2 rounded-full border border-[#D9C7BC] px-6 py-3 text-sm text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors whitespace-nowrap"
                >
                  Blow Out Candle
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
