export type BgmMood = 'morning_apartment' | 'startup_office' | 'evening_city';

export type SfxName =
  | 'click'
  | 'typewriter_blip'
  | 'katachat_ping'
  | 'level_up';

interface AudioSettings {
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
}

const AUDIO_STORAGE_KEY = 'pm_simulator_audio_v1';

const BGM_TRACK_PATHS: Record<BgmMood, string> = {
  morning_apartment: '/assets/audio/bgm/morning_apartment.mp3',
  startup_office: '/assets/audio/bgm/startup_office.mp3',
  evening_city: '/assets/audio/bgm/evening_city.mp3',
};

function loadSettings(): AudioSettings {
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) {
      return { bgmVolume: 0.45, sfxVolume: 0.6, muted: false };
    }
    const parsed = JSON.parse(raw) as Partial<AudioSettings>;
    return {
      bgmVolume:
        typeof parsed.bgmVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.bgmVolume))
          : 0.45,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : 0.6,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { bgmVolume: 0.45, sfxVolume: 0.6, muted: false };
  }
}

class SoundManager {
  private settings: AudioSettings =
    typeof window !== 'undefined'
      ? loadSettings()
      : { bgmVolume: 0.45, sfxVolume: 0.6, muted: false };

  private audioCtx: AudioContext | null = null;
  private currentBgm: HTMLAudioElement | null = null;
  private currentMood: BgmMood | null = null;
  private missingBgmMoods = new Set<BgmMood>();
  private lastBlipAt = 0;

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private persistSettings(): void {
    try {
      window.localStorage.setItem(
        AUDIO_STORAGE_KEY,
        JSON.stringify(this.settings)
      );
    } catch {
      // ignore storage errors
    }
  }

  setBgmVolume(volume: number): void {
    this.settings.bgmVolume = Math.max(0, Math.min(1, volume));
    if (this.currentBgm) {
      this.currentBgm.volume = this.settings.muted
        ? 0
        : this.settings.bgmVolume;
    }
    this.persistSettings();
  }

  setSfxVolume(volume: number): void {
    this.settings.sfxVolume = Math.max(0, Math.min(1, volume));
    this.persistSettings();
  }

  setMuted(muted: boolean): void {
    this.settings.muted = muted;
    if (this.currentBgm) {
      this.currentBgm.volume = muted ? 0 : this.settings.bgmVolume;
    }
    this.persistSettings();
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  playBgm(mood: BgmMood): void {
    if (typeof window === 'undefined') return;
    if (this.currentMood === mood && this.currentBgm) {
      return;
    }
    if (this.missingBgmMoods.has(mood)) {
      this.currentMood = mood;
      return;
    }

    if (this.currentBgm) {
      this.currentBgm.pause();
      this.currentBgm = null;
    }

    this.currentMood = mood;
    const audio = new Audio(BGM_TRACK_PATHS[mood]);
    audio.loop = true;
    audio.volume = this.settings.muted ? 0 : this.settings.bgmVolume;
    audio.onerror = () => {
      this.missingBgmMoods.add(mood);
      if (this.currentBgm === audio) {
        this.currentBgm = null;
      }
    };

    this.currentBgm = audio;
    void audio.play().catch(() => {
      // Autoplay blocked or missing file — fail silently until next interaction
    });
  }

  playSfx(name: SfxName): void {
    if (this.settings.muted || this.settings.sfxVolume <= 0.01) {
      return;
    }

    // Throttle typewriter blips so they sound pleasant
    if (name === 'typewriter_blip') {
      const now = performance.now();
      if (now - this.lastBlipAt < 55) return;
      this.lastBlipAt = now;
    }

    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const gainBase = this.settings.sfxVolume * 0.14;
    const now = ctx.currentTime;

    if (name === 'click') {
      this.playTone(ctx, 560, 0.045, 'triangle', gainBase, now);
    } else if (name === 'typewriter_blip') {
      this.playTone(ctx, 440 + Math.random() * 60, 0.025, 'square', gainBase * 0.45, now);
    } else if (name === 'katachat_ping') {
      this.playTone(ctx, 660, 0.08, 'sine', gainBase, now);
      this.playTone(ctx, 880, 0.12, 'sine', gainBase, now + 0.08);
    } else if (name === 'level_up') {
      this.playTone(ctx, 523.25, 0.09, 'triangle', gainBase, now);
      this.playTone(ctx, 659.25, 0.09, 'triangle', gainBase, now + 0.09);
      this.playTone(ctx, 783.99, 0.1, 'triangle', gainBase, now + 0.18);
      this.playTone(ctx, 1046.5, 0.22, 'triangle', gainBase, now + 0.28);
    }
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime: number
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }
}

export const soundManager = new SoundManager();
