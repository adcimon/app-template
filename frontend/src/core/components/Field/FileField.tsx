import React from 'react';
import { InputAdornment, TextField, TextFieldProps, Typography } from '@mui/material';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';

type FileFieldProps = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
	value?: File;
	accept?: string;
	icon?: React.ReactNode;
	onChange?: (file: File) => void;
};

export const FileField = ({ value, accept, icon, onChange, ...props }: FileFieldProps): React.JSX.Element => {
	const inputRef = React.useRef<HTMLInputElement>(null);

	const formatSize = (bytes: number): string => {
		if (bytes < 1024 * 1024) {
			return `${Math.max(1, Math.round(bytes / 1024))} KB`;
		}

		if (bytes < 1024 * 1024 * 1024) {
			return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
		}

		return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
	};

	const handleClick = () => {
		if (!props.disabled) {
			inputRef.current?.click();
		}
	};

	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file: File | undefined = event.target.files?.[0];
		event.target.value = '';
		if (file) {
			onChange?.(file);
		}
	};

	const render = () => {
		return (
			<>
				<TextField
					{...props}
					value={value?.name ?? ''}
					placeholder='Choose a file'
					onClick={handleClick}
					slotProps={{
						input: {
							readOnly: true,
							startAdornment: icon ? <InputAdornment position='start'>{icon}</InputAdornment> : undefined,
							endAdornment: (
								<InputAdornment position='end'>
									{value && (
										<Typography
											variant='caption'
											sx={{
												color: 'text.secondary',
												marginRight: '8px',
												whiteSpace: 'nowrap',
											}}>
											{formatSize(value.size)}
										</Typography>
									)}
									<FolderOpenIcon fontSize='small' />
								</InputAdornment>
							),
							sx: {
								cursor: 'pointer',
							},
						},
						inputLabel: {
							shrink: true,
						},
						htmlInput: {
							sx: {
								cursor: 'pointer',
							},
						},
					}}
				/>
				<input
					ref={inputRef}
					hidden={true}
					type='file'
					accept={accept}
					onChange={handleChange}
				/>
			</>
		);
	};

	return render();
};
