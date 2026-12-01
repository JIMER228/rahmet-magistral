// language: TypeScript, file: src/core/AudioManager.ts, target: Web (React 19 + Vite)

const SOUND_FILES = [
  'btn_click', 'btn_click_alt', 'btn_jam', 'buy_upgrade', 'ui_switch',
  'ui_error', 'pipe_fall', 'pipe_slam', 'sludge_1', 'sludge_2', 'sludge_3',
  'wipe_cloth', 'wrench_hit_1', 'wrench_hit_2', 'ladder_step', 'alarm_loop',
  'mail_notify', 'mail_send', 'bliss_fanfare', 'bliss_applause', 'twist_drop',
  'twist_thunder', 'fridge_open', 'bubble_pop', 'electric_zap', 'evil_laugh',
  'key_tap_1', 'key_tap_2', 'key_tap_3', 'fart_1', 'fart_2', 'toilet_flush',
] as const;

export type SoundId = (typeof SOUND_FILES)[number];

class AudioManagerImpl {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SoundId, AudioBuffer>();
  private loading = false;
  public muted = false;
  public volume = 0.65;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx?.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public preloadAll(): void {
    if (this.loading) return;
    this.loading = true;
    const ctx = this.ensureContext();
    if (!ctx) return;

    for (const id of SOUND_FILES) {
      fetch(`/assets/audio/${id}.ogg`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(id, decoded);
        })
        .catch(() => {});
    }
  }

  public play(id: SoundId, opts?: { rate?: number; vol?: number }): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!this.loading) this.preloadAll();

    const vol = (opts?.vol ?? 1) * this.volume;
    const buffer = this.buffers.get(id);
    if (ctx && buffer) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = opts?.rate ?? 1;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
      return;
    }
    const el = new Audio(`/assets/audio/${id}.ogg`);
    el.volume = Math.min(1, vol);
    if (opts?.rate) el.playbackRate = opts.rate;
    void el.play().catch(() => {});
  }

  public playRandom(ids: SoundId[], pitchJitter = 0.08, vol = 1): void {
    const id = ids[Math.floor(Math.random() * ids.length)];
    const rate = 1 + (Math.random() * 2 - 1) * pitchJitter;
    this.play(id, { rate, vol });
  }
}

export const AudioManager = new AudioManagerImpl();
