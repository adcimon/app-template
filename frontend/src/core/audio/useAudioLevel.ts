import React from 'react';
import { AudioMeter } from './audioMeter';

export const useAudioLevel = (deviceId?: string): number => {
	const [level, setLevel] = React.useState<number>(0);

	React.useEffect(() => {
		if (!deviceId) {
			return;
		}

		let cancelled: boolean = false;
		let stream: MediaStream | undefined;
		let context: AudioContext | undefined;
		let frame: number = 0;

		const start = async () => {
			stream = await navigator.mediaDevices.getUserMedia({
				audio: {
					deviceId: { exact: deviceId },
					echoCancellation: false,
					noiseSuppression: false,
					autoGainControl: false,
				},
			});

			if (cancelled) {
				stream.getTracks().forEach((t: MediaStreamTrack) => t.stop());
				return;
			}

			context = new AudioContext();
			const meter: AudioMeter = new AudioMeter(context);
			context.createMediaStreamSource(stream).connect(meter.input);

			const tick = () => {
				setLevel(meter.getLevel());
				frame = requestAnimationFrame(tick);
			};

			tick();
		};

		start().catch((error: any) => console.log(error));

		return () => {
			cancelled = true;
			cancelAnimationFrame(frame);
			stream?.getTracks().forEach((t: MediaStreamTrack) => t.stop());
			void context?.close();
			setLevel(0);
		};
	}, [deviceId]);

	return level;
};
