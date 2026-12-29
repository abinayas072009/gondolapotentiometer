export class AmbientAudio {
  constructor() {
    this.AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.context = null;
    this.output = null;
    this.enabled = false;
    this.volume = 0.35;
  }

  get supported() {
    return Boolean(this.AudioContextClass);
  }

  setVolume(value) {
    this.volume = Math.min(1, Math.max(0, value / 100));
    this.updateOutput();
  }

  async toggle() {
    if (!this.supported) {
      throw new Error("Web Audio is not supported in this browser.");
    }

    if (!this.context) {
      this.createAudioGraph();
    }

    this.enabled = !this.enabled;
    if (this.enabled) {
      await this.context.resume();
    }

    this.updateOutput();
    return this.enabled;
  }

  createAudioGraph() {
    this.context = new this.AudioContextClass();
    this.output = this.context.createGain();
    this.output.gain.value = 0;
    this.output.connect(this.context.destination);

    const noiseBuffer = this.context.createBuffer(
      1,
      this.context.sampleRate * 3,
      this.context.sampleRate,
    );
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] = Math.random() * 2 - 1;
    }

    const noise = this.context.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = this.context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;
    const windLevel = this.context.createGain();
    windLevel.gain.value = 0.17;
    noise.connect(filter);
    filter.connect(windLevel);
    windLevel.connect(this.output);
    noise.start();

    const gust = this.context.createOscillator();
    const gustDepth = this.context.createGain();
    gust.type = "sine";
    gust.frequency.value = 0.075;
    gustDepth.gain.value = 0.07;
    gust.connect(gustDepth);
    gustDepth.connect(windLevel.gain);
    gust.start();

    const drone = this.context.createOscillator();
    const droneLevel = this.context.createGain();
    drone.type = "sine";
    drone.frequency.value = 46;
    droneLevel.gain.value = 0.09;
    drone.connect(droneLevel);
    droneLevel.connect(this.output);
    drone.start();

    const cableHum = this.context.createOscillator();
    const cableFilter = this.context.createBiquadFilter();
    const cableLevel = this.context.createGain();
    cableHum.type = "triangle";
    cableHum.frequency.value = 91;
    cableFilter.type = "bandpass";
    cableFilter.frequency.value = 130;
    cableFilter.Q.value = 1.4;
    cableLevel.gain.value = 0.018;
    cableHum.connect(cableFilter);
    cableFilter.connect(cableLevel);
    cableLevel.connect(this.output);
    cableHum.start();
  }

  updateOutput() {
    if (!this.context || !this.output) {
      return;
    }

    const targetVolume = this.enabled ? this.volume * 0.16 : 0;
    this.output.gain.setTargetAtTime(targetVolume, this.context.currentTime, 0.2);
  }
}
