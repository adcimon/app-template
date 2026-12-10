import { AudioBus } from './audioBus';
import { AudioOutput } from './audioOutput';
import { TrackInput } from './trackInput';

export class AudioMixer {
	private static readonly DEFAULT_BUS_ID: string = 'default';

	public readonly id: string;
	private readonly context: AudioContext;
	private readonly getOutput: (id: string) => AudioOutput;
	private readonly outputGains: Map<string, GainNode> = new Map();
	private readonly buses: Map<string, AudioBus> = new Map();
	private readonly inputs: Map<string, TrackInput> = new Map();
	private readonly volumes: Map<string, number> = new Map();
	private volume: number = 1;
	private muted: boolean = false;

	public constructor(context: AudioContext, id: string, getOutput: (id: string) => AudioOutput) {
		this.id = id;
		this.context = context;
		this.getOutput = getOutput;
		this.addBus(AudioMixer.DEFAULT_BUS_ID, AudioOutput.DEFAULT_ID);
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

	public getBus(id: string): AudioBus | undefined {
		return this.buses.get(id);
	}

	public hasTrack(id: string): boolean {
		return this.inputs.has(id);
	}

	public setTrack(id: string, track: MediaStreamTrack, volume: number): void {
		const current: TrackInput | undefined = this.inputs.get(id);
		if (current?.track === track) {
			return;
		}

		const input: TrackInput = new TrackInput(this.context, id, track, this.volumes.get(id) ?? volume);
		current?.dispose();
		this.inputs.set(id, input);
		this.route(input);
	}

	public removeTrack(id: string): void {
		this.inputs.get(id)?.dispose();
		this.inputs.delete(id);
	}

	public syncTracks(tracks: ReadonlyMap<string, MediaStreamTrack>, getVolume: (id: string) => number): void {
		for (const id of [...this.inputs.keys()]) {
			if (!tracks.has(id)) {
				this.removeTrack(id);
			}
		}

		for (const [id, track] of tracks) {
			this.setTrack(id, track, getVolume(id));
		}
	}

	public getTrackVolume(id: string): number | undefined {
		return this.inputs.get(id)?.getVolume() ?? this.volumes.get(id);
	}

	public setTrackVolume(id: string, volume: number): void {
		this.volumes.set(id, volume);
		this.inputs.get(id)?.setVolume(volume);
	}

	public getTrackLevel(id: string): number {
		return this.inputs.get(id)?.getLevel() ?? 0;
	}

	public dispose(): void {
		this.inputs.forEach((i: TrackInput) => i.dispose());
		this.buses.forEach((b: AudioBus) => b.dispose());
		this.outputGains.forEach((g: GainNode) => g.disconnect());
		this.inputs.clear();
		this.volumes.clear();
		this.buses.clear();
		this.outputGains.clear();
	}

	private addBus(id: string, outputId: string): void {
		this.buses.set(id, new AudioBus(this.context, id, outputId, this.getOutputGain(outputId)));
	}

	private getOutputGain(outputId: string): GainNode {
		let gain: GainNode | undefined = this.outputGains.get(outputId);
		if (!gain) {
			gain = this.context.createGain();
			gain.gain.value = this.muted ? 0 : this.volume;
			gain.connect(this.getOutput(outputId).input);
			this.outputGains.set(outputId, gain);
		}

		return gain;
	}

	private route(input: TrackInput): void {
		input.setBuses(new Set([this.buses.get(AudioMixer.DEFAULT_BUS_ID)!]));
	}

	private apply(): void {
		this.outputGains.forEach((g: GainNode) => (g.gain.value = this.muted ? 0 : this.volume));
	}
}
