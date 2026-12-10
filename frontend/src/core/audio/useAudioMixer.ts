import React from 'react';
import { audioEngine } from './audioEngine';
import { AudioMixer } from './audioMixer';

export const useAudioMixer = (id?: string): AudioMixer | undefined => {
	const mixers: ReadonlyMap<string, AudioMixer> = React.useSyncExternalStore(
		audioEngine.subscribe,
		audioEngine.getSnapshot,
	);
	return id ? mixers.get(id) : undefined;
};
