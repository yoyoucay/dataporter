/**
 * Finds an option from the given array that matches the specified value.
 *
 * @param {Array} options - The array of options to search through.
 * @param {any} value - The value to find in the options.
 * @returns {any|string} The matching option or "Select" if not found.
 */
export function findValue(options: any, value: any) {
    return options?.find((item: any) => item.value == value) || "Select";
}

/**
 * Filters options based on the provided comma-separated values.
 *
 * @param {Array} options - The array of options to filter.
 * @param {string} value - A comma-separated string of values to match against the options.
 * @returns {Array|string} An array of matching options or "Select" if none are found.
 */
export function filterValues(options: any, value: any) {
    return options?.filter((item: any) => value?.split(",").includes(item.value.toString())) || "Select";
}

/**
 * Breaks an array into smaller segments of a given size.
 *
 * @param {Array} arr - The array to be divided into chunks.
 * @param {number} size - The desired size of each segment.
 * @returns {Array<Array>} An array containing the divided segments.
 */
export const segment = (arr: any[], size: number): any[][] => {
    const segments: any[][] = [];
    for (let i = 0; i < arr.length; i += size) {
        segments.push(arr.slice(i, i + size));
    }
    return segments;
};
