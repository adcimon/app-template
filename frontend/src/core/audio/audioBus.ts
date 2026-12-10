import { AudioMeter } from './audioMeter';

export class AudioBus {
	public readonly id: string;
	public readonly outputId: string;
	private readonly gain: GainNode;
	private readonly meter: AudioMeter;
	private volume: number = 1;
	private muted: boolean = false;

	public constructor(context: AudioContext, id: string, outputId: string, destination: AudioNode) {
		this.id = id;
		this.outputId = outputId;
		this.gain = context.createGain();
		this.meter = new AudioMeter(context);
		this.gain.connect(this.meter.input);
		this.gain.connect(destination);
	}

	public get input(): AudioNode {
		return this.gain;
	}

	public getVolume(): number {
		return this.volume;
	}

	public setVolume(volume: number): void {
		this.volume = volume;
		this.apply();
	}

	public isMuted(): boolean {
		return this.muted;
	}

	public setMuted(muted: boolean): void {
		this.muted = muted;
		this.apply();
	}

	public getLevel(): number {
		return this.meter.getLevel();
	}

	public dispose(): void {
		this.gain.disconnect();
		this.meter.dispose();
	}

	private apply(): void {
		this.gain.gain.value = this.muted ? 0 : this.volume;
	}
}
