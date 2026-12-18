import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';
import { getMediaBlob, saveMediaBlob } from '../lib/mediaStore';

const AUDIO_STORAGE_KEY = 'custom_bg_audio_track';

// Soft nostalgic chord progression in F major (Hz)
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 392.0], // G6
  [164.81, 196.0, 246.94, 329.63], // Em7
  [146.83, 174.61, 220.0, 261.63] // Dm7
];

export function AudioControl() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [customTrackName, setCustomTrackName] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const customUrlRef = useRef<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const chordIdxRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const blob = await getMediaBlob(AUDIO_STORAGE_KEY);
        if (blob && active) {
          const url = URL.createObjectURL(blob);
          customUrlRef.current = url;
          setCustomTrackName('Your uploaded song');
        }
      } catch {
        // Ignore IndexedDB unavailable errors silently
      }
    })();

    return () => {
      active = false;
      stopSynth();
      if (customUrlRef.current) {
        URL.revokeObjectURL(customUrlRef.current);
      }
    };
  }, []);

  const stopSynth = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
      masterGainRef.current = null;
    }
  };

  const playChord = (ctx: AudioContext, dest: GainNode, notes: number[]) => {
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.22);

      noteGain.gain.setValueAtTime(0.0001, now + i * 0.22);
      noteGain.gain.exponentialRampToValueAtTime(i === 0 ? 0.08 : 0.032, now + i * 0.22 + 0.5);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      osc.connect(noteGain);
      noteGain.connect(dest);
      osc.start(now + i * 0.22);
      osc.stop(now + 4.6);
    });
  };

  const startSynth = () => {
    stopSynth();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = isMuted ? 0 : 0.55;
    master.connect(ctx.destination);

    ctxRef.current = ctx;
    masterGainRef.current = master;

    playChord(ctx, master, CHORDS[chordIdxRef.current % CHORDS.length]);
    chordIdxRef.current += 1;

    timerRef.current = window.setInterval(() => {
      if (!ctxRef.current || !masterGainRef.current) return;
      playChord(ctxRef.current, masterGainRef.current, CHORDS[chordIdxRef.current % CHORDS.length]);
      chordIdxRef.current += 1;
    }, 4400);
  };

  const togglePlay = async () => {
    if (isPlaying) {
      if (customUrlRef.current && audioElRef.current) {
        audioElRef.current.pause();
      }
      stopSynth();
      setIsPlaying(false);
      return;
    }

    if (customUrlRef.current && audioElRef.current) {
      audioElRef.current.src = customUrlRef.current;
      audioElRef.current.volume = isMuted ? 0 : 0.35;
      try {
        await audioElRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fallback to synth
      }
    }
    startSynth();
    setIsPlaying(true);
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = next ? 0 : 0.55;
    }
    if (audioElRef.current) {
      audioElRef.current.volume = next ? 0 : 0.35;
    }
  };

  const handleUploadTrack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopSynth();
    if (customUrlRef.current) URL.revokeObjectURL(customUrlRef.current);
    const url = URL.createObjectURL(file);
    customUrlRef.current = url;
    setCustomTrackName(file.name);
    try {
      await saveMediaBlob(AUDIO_STORAGE_KEY, file);
    } catch {
      // Keep active in session even if storage fails
    }
    if (audioElRef.current) {
      audioElRef.current.src = url;
      audioElRef.current.volume = isMuted ? 0 : 0.35;
      audioElRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
    setOpenMenu(false);
    e.target.value = '';
  };

  return (
    <div className="fixed bottom-5 left-5 z-30 flex items-center gap-1.5">
      <audio ref={audioElRef} loop className="hidden" />
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleUploadTrack}
        className="hidden"
      />

      <div className="flex items-center gap-1 rounded-full border border-[#DECFC4] bg-[#FDFBF8]/92 px-2 py-1.5 backdrop-blur-md shadow-[0_8px_24px_rgba(46,35,32,0.06)]">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause background music' : 'Play gentle background music'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#2E2320] hover:bg-[#F3E4E6] transition-colors"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#66554F] hover:bg-[#F3E4E6] hover:text-[#2E2320] transition-colors"
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu((prev) => !prev)}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-[#66554F] hover:text-[#2E2320] transition-colors whitespace-nowrap"
        >
          <Music2 className="h-3.5 w-3.5 text-[#A66A72]" />
          <span>{customTrackName ? customTrackName.slice(0, 18) : isPlaying ? 'Soft Piano' : 'Music'}</span>
        </button>
      </div>

      {openMenu && (
        <div className="absolute bottom-14 left-0 w-60 rounded-2xl border border-[#DECFC4] bg-[#FDFBF8] p-4 shadow-[0_12px_32px_rgba(46,35,32,0.1)]">
          <p className="text-xs font-medium text-[#2E2320]">Optional background music</p>
          <p className="mt-1 text-xs text-[#66554F] leading-relaxed">
            Starts gently only when you press play. You can also load a personal song from your device.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#D9C7BC] px-3 py-2 text-xs font-medium text-[#2E2320] hover:border-[#A66A72] hover:text-[#A66A72] transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            Choose MP3 / Audio
          </button>
        </div>
      )}
    </div>
  );
}
