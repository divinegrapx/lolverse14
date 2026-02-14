
class AudioService {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  vibrate(pattern: number | number[] = 10) {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }

  private createOscillator(freq: number, type: OscillatorType, startTime: number, duration: number, startGain: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(startGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
    return { osc, gain };
  }

  playPop() {
    this.init();
    this.vibrate(5);
    this.createOscillator(400, 'sine', this.ctx!.currentTime, 0.1, 0.1)?.osc.frequency.exponentialRampToValueAtTime(800, this.ctx!.currentTime + 0.1);
  }

  playFunnyPop() {
    this.init();
    this.vibrate([10, 30, 10]);
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
    osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playBloop() {
    this.init();
    this.vibrate(15);
    this.createOscillator(600, 'triangle', this.ctx!.currentTime, 0.15, 0.05)?.osc.frequency.exponentialRampToValueAtTime(300, this.ctx!.currentTime + 0.15);
  }

  playBuzz() {
    this.init();
    this.vibrate([50, 50, 50]);
    this.createOscillator(100, 'sawtooth', this.ctx!.currentTime, 0.3, 0.05)?.osc.frequency.linearRampToValueAtTime(50, this.ctx!.currentTime + 0.3);
  }

  playSlideWhistle() {
    this.init();
    this.createOscillator(200, 'triangle', this.ctx!.currentTime, 0.5, 0.1)?.osc.frequency.exponentialRampToValueAtTime(800, this.ctx!.currentTime + 0.5);
  }

  playWhoosh() {
    this.init();
    this.vibrate(20);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(400, t + 0.2);
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.4);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.1, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(t + 0.4);
  }

  playHonk() {
    this.init();
    this.vibrate([30, 20, 30]);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [150, 200].forEach(f => this.createOscillator(f, 'sawtooth', t, 0.2, 0.1));
  }

  playRimshot() {
    this.init();
    this.vibrate(50);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.2, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    noise.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noise.start(t);
    this.createOscillator(100, 'sine', t + 0.15, 0.1, 0.2)?.osc.frequency.exponentialRampToValueAtTime(40, t + 0.25);
  }

  playSadTrombone() {
    this.init();
    this.vibrate([100, 50, 100, 50, 100]);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [220, 207, 196, 185];
    notes.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + i * 0.3);
      osc.frequency.linearRampToValueAtTime(f - 10, t + i * 0.3 + 0.25);
      gain.gain.setValueAtTime(0.05, t + i * 0.3);
      gain.gain.linearRampToValueAtTime(0.001, t + i * 0.3 + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t + i * 0.3);
      osc.stop(t + i * 0.3 + 0.25);
    });
  }

  playWow() {
    this.init();
    this.vibrate([20, 10, 20, 10, 50]);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.2);
    osc.frequency.exponentialRampToValueAtTime(400, t + 0.4);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(t + 0.4);
  }

  playLaser() {
    this.init();
    this.vibrate(10);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.2);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(t + 0.2);
  }

  playSplat() {
    this.init();
    this.vibrate(40);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.linearRampToValueAtTime(50, t + 0.15);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(t + 0.15);
  }

  playIntroJingle() {
    this.init();
    if (!this.ctx) return;
    // Catchy melody: C4, E4, G4, C5 (Staccato) then slide to G5
    const melody = [
      { f: 261.63, d: 0.1, t: 'square' }, 
      { f: 329.63, d: 0.1, t: 'square' }, 
      { f: 392.00, d: 0.1, t: 'square' },
      { f: 523.25, d: 0.2, t: 'square' },
      { f: 783.99, d: 0.4, t: 'sawtooth' }
    ];
    let time = this.ctx.currentTime;
    melody.forEach((note) => {
      this.createOscillator(note.f, note.t as OscillatorType, time, note.d, 0.08);
      time += note.d * 1.2;
    });
  }

  playTaDa() {
    this.init();
    this.vibrate([10, 50, 10, 50]);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.createOscillator(523.25, 'sine', t, 0.5, 0.1);
    this.createOscillator(659.25, 'sine', t, 0.5, 0.1);
    this.createOscillator(783.99, 'sine', t, 0.5, 0.05);
  }

  playWin() {
    this.init();
    this.vibrate([20, 20, 20, 100]);
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const slideOsc = this.ctx.createOscillator();
    const slideGain = this.ctx.createGain();
    slideOsc.type = 'triangle';
    slideOsc.frequency.setValueAtTime(440, t);
    slideOsc.frequency.exponentialRampToValueAtTime(880, t + 0.2);
    slideGain.gain.setValueAtTime(0.1, t);
    slideGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    slideOsc.connect(slideGain);
    slideGain.connect(this.ctx.destination);
    slideOsc.start(t);
    slideOsc.stop(t + 0.2);
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t + 0.1 + i * 0.1);
      gain.gain.setValueAtTime(0.06, t + 0.1 + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1 + i * 0.1 + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t + 0.1 + i * 0.1);
      osc.stop(t + 0.1 + i * 0.1 + 0.2);
    });
  }
}

export const audio = new AudioService();
