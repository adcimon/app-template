import { AudioOutput } from './audioOutput';
import { AudioMixer } from './audioMixer';

type AudioEngineListener = () => void;

export class AudioEngine {
	private readonly listeners: Set<AudioEngineListener> = new Set();
	private readonly outputs: Map<string, AudioOutput> = new Map();
	private readonly devices: Map<string, string> = new Map();
	private mixers: ReadonlyMap<string, AudioMixer> = new Map();
	private context: AudioContext | undefined;

	public subscribe = (listener: AudioEngineListener): (() => void) => {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	};

	public getSnapshot = (): ReadonlyMap<string, AudioMixer> => {
		return this.mixers;
	};

	public getMixer(id: string): AudioMixer | undefined {
		return this.mixers.get(id);
	}

	public createMixer(id: string): AudioMixer {
		const current: AudioMixer | undefined = this.mixers.get(id);
		if (current) {
			return current;
		}

		const mixer: AudioMixer = new AudioMixer(this.getContext(), id, (outputId: string) => this.getOutput(outputId));
		this.set(new Map(this.mixers).set(id, mixer));

		return mixer;
	}

	public removeMixer(id: string): void {
		const mixer: AudioMixer | undefined = this.mixers.get(id);
		if (!mixer) {
			return;
		}

		mixer.dispose();
		const next: Map<string, AudioMixer> = new Map(this.mixers);
		next.delete(id);
		this.set(next);

		if (next.size === 0) {
			this.close();
		}
	}

	public async setOutputDevice(outputId: string, deviceId: string): Promise<void> {
		this.devices.set(outputId, deviceId);
		await this.outputs.get(outputId)?.setDevice(deviceId);
	}

	private getContext(): AudioContext {
		if (!this.context) {
			this.context = new AudioContext();
			this.unlock(this.context);
		}

		return this.context;
	}

	private getOutput(id: string): AudioOutput {
		let output: AudioOutput | undefined = this.outputs.get(id);
		if (!output) {
			output = new AudioOutput(this.getContext(), id);
			this.outputs.set(id, output);

			const deviceId: string | undefined = this.devices.get(id);
			if (deviceId) {
				void output.setDevice(deviceId).catch(() => {});
			}
		}

		return output;
	}

	private unlock(context: AudioContext): void {
		if (context.state === 'running') {
			return;
		}

		const resume = (): void => {
			void context.resume();
			this.outputs.forEach((output: AudioOutput) => output.play());
			document.removeEventListener('pointerdown', resume, true);
			document.removeEventListener('keydown', resume, true);
		};

		void context.resume().catch(() => {});
		document.addEventListener('pointerdown', resume, true);
		document.addEventListener('keydown', resume, true);
	}

	private close(): void {
		this.outputs.forEach((o: AudioOutput) => o.dispose());
		this.outputs.clear();
		void this.context?.close();
		this.context = undefined;
	}

	private set(mixers: ReadonlyMap<string, AudioMixer>): void {
		this.mixers = mixers;
		this.listeners.forEach((listener: AudioEngineListener) => listener());
	}
}

export const audioEngine: AudioEngine = new AudioEngine();
