import { AudioMeter } from './audioMeter';
import { AudioBus } from './audioBus';

export class TrackInput {
	public readonly id: string;
	public readonly track: MediaStreamTrack;
	private readonly element: HTMLAudioElement = new Audio();
	private readonly source: MediaStreamAudioSourceNode;
	private readonly gain: GainNode;
	private readonly meter: AudioMeter;
	private buses: ReadonlySet<AudioBus> = new Set();

	public constructor(context: AudioContext, id: string, track: MediaStreamTrack, volume: number) {
		this.id = id;
		this.track = track;
		const stream: MediaStream = new MediaStream([track]);

		this.element.muted = true;
		this.element.srcObject = stream;
		void this.element.play().catch(() => {});

		this.source = context.createMediaStreamSource(stream);
		this.gain = context.createGain();
		this.gain.gain.value = volume;
		this.meter = new AudioMeter(context);
		this.source.connect(this.gain);
		this.gain.connect(this.meter.input);
	}

	public getVolume(): number {
		return this.gain.gain.value;
	}

	public setVolume(volume: number): void {
		this.gain.gain.value = volume;
	}

	public getLevel(): number {
		return this.meter.getLevel();
	}

	public setBuses(buses: ReadonlySet<AudioBus>): void {
		for (const bus of this.buses) {
			if (!buses.has(bus)) {
				this.gain.disconnect(bus.input);
			}
		}
		for (const bus of buses) {
			if (!this.buses.has(bus)) {
				this.gain.connect(bus.input);
			}
		}
		this.buses = buses;
	}

	public dispose(): void {
		this.source.disconnect();
		this.gain.disconnect();
		this.meter.dispose();
		this.element.srcObject = null;
		this.buses = new Set();
	}
}
