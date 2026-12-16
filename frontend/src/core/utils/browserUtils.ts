import Bowser from 'bowser';

export namespace BrowserUtils {
	export const userAgent: string = navigator.userAgent || navigator.vendor || (window as any).opera || undefined;

	const result: Bowser.Parser.ParsedResult = Bowser.parse(userAgent);

	export const isDesktop = (): boolean => {
		return result.platform.type == 'desktop';
	};

	export const isChromium = (): boolean => {
		return result.engine.name === 'Blink';
	};

	export const isWebGLSupported = (): boolean => {
		try {
			const canvas: HTMLCanvasElement = document.createElement('canvas');
			const supported: boolean = Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2'));
			canvas.remove();
			return supported;
		} catch {
			return false;
		}
	};

	export const isWebGPUSupported = (): boolean => {
		const gpu: any = (navigator as any).gpu;
		if (gpu) {
			return true;
		} else {
			return false;
		}
	};

	export const isWebRTCSupported = (): boolean => {
		const hasUserMedia: boolean = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

		const hasPeerConnection: boolean =
			typeof RTCPeerConnection !== 'undefined' ||
			typeof (window as any).mozRTCPeerConnection !== 'undefined' ||
			typeof (window as any).webkitRTCPeerConnection !== 'undefined';

		const hasDataChannel: boolean = typeof RTCDataChannel !== 'undefined';

		return hasUserMedia && hasPeerConnection && hasDataChannel;
	};

	export const isWebXRSupported = (): boolean => {
		const xr: any = (navigator as any).xr;
		if (xr && typeof xr.isSessionSupported === 'function') {
			return true;
		} else {
			return false;
		}
	};
}
