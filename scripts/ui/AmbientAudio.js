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
    this.output.connect(this.context.destination);

    const noiseBuffer = this.context.createBuffer(
      1,
      this.context.sampleRate * 2,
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
    filter.frequency.value = 380;
    noise.connect(filter);
    filter.connect(this.output);
    noise.start();

    const drone = this.context.createOscillator();
    const droneLevel = this.context.createGain();
    drone.type = "sine";
    drone.frequency.value = 48;
    droneLevel.gain.value = 0.12;
    drone.connect(droneLevel);
    droneLevel.connect(this.output);
    drone.start();
  }

  updateOutput() {
    if (!this.context || !this.output) {
      return;
    }

    const targetVolume = this.enabled ? this.volume * 0.08 : 0;
    this.output.gain.setTargetAtTime(targetVolume, this.context.currentTime, 0.2);
  }
}
