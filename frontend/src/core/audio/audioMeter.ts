export class AudioMeter {
	private readonly analyser: AnalyserNode;
	private readonly buffer: Float32Array<ArrayBuffer>;

	public constructor(context: AudioContext, size: number = 1024) {
		this.analyser = context.createAnalyser();
		this.analyser.fftSize = size;
		this.buffer = new Float32Array(size);
	}

	public get input(): AudioNode {
		return this.analyser;
	}

	public getLevel(): number {
		this.analyser.getFloatTimeDomainData(this.buffer);

		let sum: number = 0;
		for (const sample of this.buffer) {
			sum += sample * sample;
		}

		return Math.sqrt(sum / this.buffer.length);
	}

	public dispose(): void {
		this.analyser.disconnect();
	}
}
