import React from 'react';
import { InputAdornment, TextField, TextFieldProps } from '@mui/material';

type NumberFieldProps = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
	value?: number;
	min?: number;
	max?: number;
	step?: number;
	icon?: React.ReactNode;
	onChange?: (value: number) => void;
};

export const NumberField = ({
	value,
	min,
	max,
	step = 1,
	icon,
	onChange,
	onBlur,
	...props
}: NumberFieldProps): React.JSX.Element => {
	const [text, setText] = React.useState<string>(value?.toString() ?? '');

	React.useEffect(() => {
		setText(value?.toString() ?? '');
	}, [value]);

	const normalize = (number: number): number => {
		let result: number = Number.isInteger(step) ? Math.round(number) : number;
		if (min !== undefined) {
			result = Math.max(min, result);
		}
		if (max !== undefined) {
			result = Math.min(max, result);
		}
		return result;
	};

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setText(event.target.value);

		const number: number = parseFloat(event.target.value);
		if (!Number.isNaN(number)) {
			onChange?.(normalize(number));
		}
	};

	const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
		setText(value?.toString() ?? '');
		onBlur?.(event);
	};

	const render = () => {
		return (
			<TextField
				{...props}
				type='number'
				value={text}
				onChange={handleChange}
				onBlur={handleBlur}
				slotProps={{
					input: icon
						? {
								startAdornment: <InputAdornment position='start'>{icon}</InputAdornment>,
							}
						: undefined,
					inputLabel: {
						shrink: true,
					},
					htmlInput: {
						min,
						max,
						step,
					},
				}}
			/>
		);
	};

	return render();
};
