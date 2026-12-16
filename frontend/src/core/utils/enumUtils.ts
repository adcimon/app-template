export namespace EnumUtils {
	export const getKey = <T extends Record<string, string | number>>(
		enumType: T,
		value: T[keyof T],
	): string | undefined => {
		return Object.keys(enumType).find((key: string) => isNaN(Number(key)) && enumType[key] === value);
	};

	export const getLabel = <T extends Record<string, string | number>>(enumType: T, value: T[keyof T]): string => {
		const key: string = getKey(enumType, value) ?? String(value);
		return key.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
	};
}
