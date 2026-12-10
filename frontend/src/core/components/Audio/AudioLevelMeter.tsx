import React from 'react';
import { Box, Stack, SxProps } from '@mui/material';

interface AudioLevelMeterProps {
	value: number;
	segments?: number;
	minDb?: number;
	warningDb?: number;
	errorDb?: number;
	releaseDbPerSecond?: number;
	peakHold?: boolean;
	peakHoldSeconds?: number;
	peakReleaseDbPerSecond?: number;
	sx?: SxProps;
}

const DEFAULT_SEGMENTS: number = 16;
const DEFAULT_MIN_DB: number = -60;
const DEFAULT_WARNING_DB: number = -21;
const DEFAULT_ERROR_DB: number = -9;
const DEFAULT_RELEASE_DB_PER_SECOND: number = 30;
const DEFAULT_PEAK_HOLD_SECONDS: number = 1;
const DEFAULT_PEAK_RELEASE_DB_PER_SECOND: number = 20;

export const AudioLevelMeter = (props: AudioLevelMeterProps): React.JSX.Element => {
	const segments: number = props.segments ?? DEFAULT_SEGMENTS;
	const minDb: number = props.minDb ?? DEFAULT_MIN_DB;
	const warningDb: number = props.warningDb ?? DEFAULT_WARNING_DB;
	const errorDb: number = props.errorDb ?? DEFAULT_ERROR_DB;
	const releaseDbPerSecond: number = props.releaseDbPerSecond ?? DEFAULT_RELEASE_DB_PER_SECOND;
	const peakHold: boolean = props.peakHold ?? false;
	const peakHoldSeconds: number = props.peakHoldSeconds ?? DEFAULT_PEAK_HOLD_SECONDS;
	const peakReleaseDbPerSecond: number = props.peakReleaseDbPerSecond ?? DEFAULT_PEAK_RELEASE_DB_PER_SECOND;

	const levelRef = React.useRef<number>(minDb);
	const peakRef = React.useRef<number>(minDb);
	const peakTimeRef = React.useRef<number>(0);
	const timeRef = React.useRef<number>(performance.now());

	const update = () => {
		const now: number = performance.now();
		const elapsed: number = (now - timeRef.current) / 1000;
		timeRef.current = now;

		const db: number = props.value > 0 ? Math.max(minDb, 20 * Math.log10(props.value)) : minDb;
		levelRef.current = Math.max(db, levelRef.current - releaseDbPerSecond * elapsed, minDb);

		if (levelRef.current >= peakRef.current) {
			peakRef.current = levelRef.current;
			peakTimeRef.current = now;
		} else if ((now - peakTimeRef.current) / 1000 > peakHoldSeconds) {
			peakRef.current = Math.max(levelRef.current, peakRef.current - peakReleaseDbPerSecond * elapsed);
		}
	};

	const getPosition = (db: number): number => {
		return 1 - db / minDb;
	};

	const isFill = (index: number, position: number, peakIndex: number): boolean => {
		return index / segments >= position && index < peakIndex;
	};

	const getColor = (index: number, peakIndex: number): string => {
		const segment: number = index / segments;

		if (index > peakIndex) {
			return 'action.disabledBackground';
		}

		if (segment >= getPosition(errorDb)) {
			return 'error.main';
		}

		if (segment >= getPosition(warningDb)) {
			return 'warning.main';
		}

		return 'success.main';
	};

	const render = () => {
		update();
		const position: number = getPosition(levelRef.current);
		const peakIndex: number = Math.ceil(getPosition(peakHold ? peakRef.current : levelRef.current) * segments) - 1;
		return (
			<Stack
				direction='row'
				sx={{
					gap: '3px',
					...props.sx,
				}}>
				{Array.from({ length: segments }, (_, index: number) => (
					<Box
						key={index}
						sx={{
							backgroundColor: getColor(index, peakIndex),
							borderRadius: '2px',
							flexBasis: '0px',
							flexGrow: 1,
							flexShrink: 1,
							height: '6px',
							opacity: isFill(index, position, peakIndex) ? 0.35 : 1,
						}}
					/>
				))}
			</Stack>
		);
	};

	return render();
};
