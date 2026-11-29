"use client";

const CONFIG = {
  storageKey: "hsons-sound-muted",
  masterVolume: 0.18,
  dryLevel: 0.92,
  reverbLevel: 0.1,
  reverbSeconds: 1.5,
  reverbDecay: 3.2,
  lowPassHz: 3600,
  attackSeconds: 0.005,
  decaySeconds: 1.45,
  reducedDecaySeconds: 0.65,
  reducedVolume: 0.62,
  noteVolume: 0.3,
  clickVolume: 0.3,
  introSpacing: 0.12,
  introNotes: [261.63, 329.63, 392, 493.88, 523.25],
  pentatonicNotes: [523.25, 587.33, 659.25, 783.99, 880, 1046.5],
  partials: [
    { multiplier: 1, gain: 0.66, type: "sine" as OscillatorType, detune: 0 },
    { multiplier: 2, gain: 0.22, type: "triangle" as OscillatorType, detune: 2.5 },
    { multiplier: 3, gain: 0.085, type: "sine" as OscillatorType, detune: -2 },
    { multiplier: 4, gain: 0.035, type: "sine" as OscillatorType, detune: 1 },
  ],
  maxVoices: 6,
  gestureEvents: ["pointerdown", "keydown", "touchend"] as const,
};

type SoundRequest = () => void;
type SynthVoice = {
  startedAt: number;
  oscillators: OscillatorNode[];
  partialGains: GainNode[];
  envelope: GainNode;
  filter: BiquadFilterNode;
  ended: number;
  stopped: boolean;
};

class AudioManager {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private convolver: ConvolverNode | null = null;
  private dry: GainNode | null = null;
  private wet: GainNode | null = null;
  private muted: boolean | null = null;
  private gestureSeen = false;
  private listenersInstalled = false;
  private queuedSound: SoundRequest | null = null;
  private voices = new Set<SynthVoice>();
  private muteSubscribers = new Set<() => void>();

  subscribeMuted = (listener: () => void) => {
    this.muteSubscribers.add(listener);
    return () => this.muteSubscribers.delete(listener);
  };

  primeAudio = () => {
    this.readMuteState();
    this.installGestureListeners();
  };

  playIntro = () => {
    this.request(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      CONFIG.introNotes.forEach((frequency, index) => {
        this.playFrequency(frequency, index * CONFIG.introSpacing, CONFIG.noteVolume * 0.72, reduced);
      });
    });
  };

  playNote = (index: number) => {
    const frequency = CONFIG.pentatonicNotes[((index % CONFIG.pentatonicNotes.length) + CONFIG.pentatonicNotes.length) % CONFIG.pentatonicNotes.length];
    this.request(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.playFrequency(frequency, 0, CONFIG.noteVolume, reduced);
    });
  };

  playClick = () => {
    this.request(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.playFrequency(196, 0, CONFIG.clickVolume, reduced);
    });
  };

  setMuted = (muted: boolean) => {
    this.muted = muted;
    try {
      window.localStorage.setItem(CONFIG.storageKey, String(muted));
    } catch {
      // Audio remains usable when storage is unavailable.
    }
    this.muteSubscribers.forEach((listener) => listener());
    if (muted) {
      this.queuedSound = null;
      [...this.voices].forEach((voice) => this.stopVoice(voice));
    }
    this.installGestureListeners();
    if (!muted && this.gestureSeen) this.onUserGesture();
  };

  isMuted = () => this.readMuteState();

  private readMuteState() {
    if (this.muted !== null) return this.muted;
    try {
      this.muted = window.localStorage.getItem(CONFIG.storageKey) === "true";
    } catch {
      this.muted = false;
    }
    return this.muted;
  }

  private installGestureListeners() {
    if (this.listenersInstalled || typeof window === "undefined") return;
    this.listenersInstalled = true;
    const unlock = () => this.onUserGesture();
    CONFIG.gestureEvents.forEach((eventName) => window.addEventListener(eventName, unlock, { passive: true }));
  }

  private onUserGesture() {
    this.gestureSeen = true;
    if (this.readMuteState()) return;
    const context = this.getContext();
    if (!context) return;
    if (context.state === "running") {
      this.flushQueuedSound();
      return;
    }
    void context.resume().then(() => this.flushQueuedSound()).catch(() => undefined);
  }

  private request(sound: SoundRequest) {
    this.installGestureListeners();
    if (this.readMuteState()) return;
    this.queuedSound = sound;
    if (this.gestureSeen) this.onUserGesture();
  }

  private flushQueuedSound() {
    if (this.readMuteState() || this.context?.state !== "running" || !this.queuedSound) return;
    const queuedSound = this.queuedSound;
    this.queuedSound = null;
    queuedSound();
  }

  private getContext() {
    if (this.context || typeof window === "undefined") return this.context;
    try {
      const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextConstructor) return null;
      const context = new AudioContextConstructor();
      const master = context.createGain();
      const filter = context.createBiquadFilter();
      const dry = context.createGain();
      const convolver = context.createConvolver();
      const wet = context.createGain();
      filter.type = "lowpass";
      filter.frequency.value = CONFIG.lowPassHz;
      master.gain.value = CONFIG.masterVolume;
      dry.gain.value = CONFIG.dryLevel;
      wet.gain.value = CONFIG.reverbLevel;
      convolver.buffer = this.createImpulse(context);
      master.connect(filter);
      filter.connect(dry);
      dry.connect(context.destination);
      filter.connect(convolver);
      convolver.connect(wet);
      wet.connect(context.destination);
      this.context = context;
      this.master = master;
      this.filter = filter;
      this.convolver = convolver;
      this.dry = dry;
      this.wet = wet;
      return context;
    } catch {
      return null;
    }
  }

  private createImpulse(context: AudioContext) {
    const length = Math.floor(context.sampleRate * CONFIG.reverbSeconds);
    const impulse = context.createBuffer(2, length, context.sampleRate);
    for (let channelIndex = 0; channelIndex < impulse.numberOfChannels; channelIndex += 1) {
      const channel = impulse.getChannelData(channelIndex);
      for (let index = 0; index < length; index += 1) {
        const fade = Math.pow(1 - index / length, CONFIG.reverbDecay);
        channel[index] = (Math.random() * 2 - 1) * fade;
      }
    }
    return impulse;
  }

  private playFrequency(frequency: number, delay: number, volume: number, reducedMotion: boolean) {
    const context = this.context;
    const master = this.master;
    if (!context || !master || context.state !== "running" || this.readMuteState()) return;
    if (this.voices.size >= CONFIG.maxVoices) {
      const oldest = [...this.voices].sort((first, second) => first.startedAt - second.startedAt)[0];
      if (oldest) this.stopVoice(oldest);
    }
    const now = context.currentTime;
    const startAt = now + delay;
    const duration = reducedMotion ? CONFIG.reducedDecaySeconds : CONFIG.decaySeconds;
    const envelope = context.createGain();
    const voiceFilter = context.createBiquadFilter();
    voiceFilter.type = "lowpass";
    voiceFilter.frequency.value = CONFIG.lowPassHz;
    envelope.gain.setValueAtTime(0.0001, startAt);
    envelope.gain.linearRampToValueAtTime(volume * (reducedMotion ? CONFIG.reducedVolume : 1), startAt + CONFIG.attackSeconds);
    envelope.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    envelope.connect(voiceFilter);
    voiceFilter.connect(master);

    const voice: SynthVoice = { startedAt: startAt, oscillators: [], partialGains: [], envelope, filter: voiceFilter, ended: 0, stopped: false };
    this.voices.add(voice);
    CONFIG.partials.forEach((partial) => {
      const oscillator = context.createOscillator();
      const partialGain = context.createGain();
      oscillator.type = partial.type;
      oscillator.frequency.setValueAtTime(frequency * partial.multiplier, startAt);
      oscillator.detune.setValueAtTime(partial.detune, startAt);
      partialGain.gain.value = partial.gain;
      oscillator.connect(partialGain);
      partialGain.connect(envelope);
      oscillator.onended = () => {
        voice.ended += 1;
        if (voice.ended >= voice.oscillators.length) this.stopVoice(voice, false);
      };
      oscillator.start(startAt);
      oscillator.stop(startAt + duration + 0.04);
      voice.oscillators.push(oscillator);
      voice.partialGains.push(partialGain);
    });
  }

  private stopVoice(voice: SynthVoice, stopOscillators = true) {
    if (voice.stopped) return;
    voice.stopped = true;
    if (stopOscillators) {
      voice.oscillators.forEach((oscillator) => {
        try { oscillator.stop(); } catch { /* An ended oscillator is already silent. */ }
      });
    }
    voice.oscillators.forEach((oscillator) => {
      oscillator.onended = null;
      oscillator.disconnect();
    });
    voice.partialGains.forEach((gain) => gain.disconnect());
    voice.envelope.disconnect();
    voice.filter.disconnect();
    this.voices.delete(voice);
  }
}

const audioManager = new AudioManager();

export const primeAudio = audioManager.primeAudio;
export const playIntro = audioManager.playIntro;
export const playNote = audioManager.playNote;
export const playClick = audioManager.playClick;
export const setMuted = audioManager.setMuted;
export const isMuted = audioManager.isMuted;
export const subscribeMuted = audioManager.subscribeMuted;
