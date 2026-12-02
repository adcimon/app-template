import React from 'react';
import { Chip, SxProps } from '@mui/material';
import Grid3x3Icon from '@mui/icons-material/Grid3x3';
import { CopyButton } from '../Button/CopyButton';

interface IdentityBadgeProps {
	id?: string;
	color?: string;
	sx?: SxProps;
}

export const IdentityBadge = (props: IdentityBadgeProps): React.JSX.Element => {
	const color: string = props.color ?? 'text.primary';
	const render = () => {
		return (
			<Chip
				label={props.id}
				title={props.id}
				icon={
					<Grid3x3Icon
						color='inherit'
						sx={{
							fontSize: '1rem',
						}}
					/>
				}
				deleteIcon={
					<CopyButton
						text={props.id}
						iconColor={color}
						size='small'
						fontSize='1rem'
					/>
				}
				onDelete={() => true}
				sx={{
					...props.sx,
					color: color,
					maxWidth: '100%',
					paddingX: '5px',
					'.MuiChip-label': {
						fontSize: '0.7rem',
						overflow: 'hidden',
						paddingX: '3px',
						textOverflow: 'ellipsis',
						userSelect: 'text',
					},
					'.MuiChip-icon': {
						marginLeft: '3px',
						marginRight: '0',
					},
				}}
			/>
		);
	};

	return render();
};
