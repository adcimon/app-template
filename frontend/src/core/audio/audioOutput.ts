export class AudioOutput {
	public static readonly DEFAULT_ID: string = 'main';

	public readonly id: string;
	private readonly gain: GainNode;
	private readonly destination: MediaStreamAudioDestinationNode;
	private readonly element: HTMLAudioElement = new Audio();
	private deviceId: string = '';

	public constructor(context: AudioContext, id: string) {
		this.id = id;
		this.gain = context.createGain();
		this.destination = context.createMediaStreamDestination();
		this.gain.connect(this.destination);
		this.element.srcObject = this.destination.stream;
		this.element.autoplay = true;
		this.play();
	}

	public get input(): AudioNode {
		return this.gain;
	}

	public getDeviceId(): string {
		return this.deviceId;
	}

	public async setDevice(deviceId: string): Promise<void> {
		if (deviceId === this.deviceId || !('setSinkId' in this.element)) {
			return;
		}

		await this.element.setSinkId(deviceId);

		this.deviceId = deviceId;
	}

	public setVolume(volume: number): void {
		this.gain.gain.value = volume;
	}

	public play(): void {
		void this.element.play().catch(() => {});
	}

	public dispose(): void {
		this.gain.disconnect();
		this.element.pause();
		this.element.srcObject = null;
	}
}
