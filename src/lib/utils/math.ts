/**
 * Safely evaluates a mathematical formula using variables from an input object.
 * - null/undefined is treated as 0.
 * - Strings are not allowed (throws error).
 * - NaN is not allowed (throws error).
 * - Supports decimal math with default 2 decimal precision.
 *
 * @param formula - Math expression using keys (e.g., "(a + b) * c").
 * @param data - Object with values for the formula.
 * @param precision - Optional number of decimal places (default is 2).
 * @returns The result of the evaluated formula.
 */
export function mathFormula(
    formula: string,
    data: Record<string, any>,
    precision: number = 2
): number {
    const sanitizedData: Record<string, number> = {};
    for (const [key, value] of Object.entries(data)) {
        if (typeof value === 'string') {
            throw new Error(`Invalid value for "${key}": string is not allowed`);
        }

        if (value === null || value === undefined) {
            sanitizedData[key] = 0;
        } else if (typeof value === 'number') {
            if (isNaN(value)) {
                throw new Error(`Invalid value for "${key}": NaN is not allowed`);
            }
            sanitizedData[key] = value;
        } else {
            throw new Error(`Invalid value for "${key}": must be number, null, or undefined`);
        }
    }
    const keys = Object.keys(sanitizedData);
    const values = Object.values(sanitizedData);
    try {
        const func = new Function(...keys, `return ${formula};`);
        const result = func(...values);
        if (typeof result !== 'number' || isNaN(result)) {
            throw new Error('Formula result is invalid or NaN');
        }
        return Number(result.toFixed(precision));
    } catch (error) {
        throw new Error(`Error evaluating formula: ${(error as Error).message}`);
    }
}


type AggregateType =
    | 'sum'
    | 'avg'
    | 'median'
    | 'min'
    | 'max'
    | 'stddev'
    | 'variance'
    | 'range'
    | 'count'
    | 'mode'
    | 'product'
    | 'geomean'
    | 'harmean'
    | 'iqr'
    | 'quantile25'
    | 'quantile75'
    | 'skewness'
    | 'kurtosis';

export function aggMathFormula(
    formula: string,
    dataArray: Record<string, any>[],
    aggregate: AggregateType = 'sum',
    precision: number = 2
): number {
    if (!Array.isArray(dataArray)) {
        throw new Error('Data must be an array');
    }
    const results = dataArray.map((item) =>
        mathFormula(formula, item, precision + 5)
    );
    const sorted = [...results].sort((a, b) => a - b);
    const mean =
        results.reduce((acc, val) => acc + val, 0) / (results.length || 1);
    let result: number;
    switch (aggregate) {
        case 'sum':
            result = results.reduce((acc, val) => acc + val, 0);
            break;
        case 'avg':
            result = mean;
            break;
        case 'median': {
            const mid = Math.floor(sorted.length / 2);
            result =
                sorted.length % 2 === 0
                    ? (sorted[mid - 1] + sorted[mid]) / 2
                    : sorted[mid];
            break;
        }
        case 'min':
            result = Math.min(...results);
            break;
        case 'max':
            result = Math.max(...results);
            break;
        case 'stddev': {
            const variance =
                results.reduce((acc, val) => acc + (val - mean) ** 2, 0) /
                results.length;
            result = Math.sqrt(variance);
            break;
        }
        case 'variance':
            result =
                results.reduce((acc, val) => acc + (val - mean) ** 2, 0) /
                results.length;
            break;
        case 'range':
            result = Math.max(...results) - Math.min(...results);
            break;
        case 'count':
            result = results.length;
            break;
        case 'mode': {
            const freqMap = new Map<number, number>();
            for (const val of results) {
                freqMap.set(val, (freqMap.get(val) || 0) + 1);
            }
            const maxFreq = Math.max(...freqMap.values());
            const modes = [...freqMap.entries()]
                .filter(([, freq]) => freq === maxFreq)
                .map(([val]) => val);
            result = modes[0]; // Only return the first mode
            break;
        }
        case 'product':
            result = results.reduce((acc, val) => acc * val, 1);
            break;
        case 'geomean':
            result =
                results.reduce((acc, val) => acc * val, 1) ** (1 / results.length);
            break;
        case 'harmean':
            result =
                results.length /
                results.reduce((acc, val) => acc + 1 / (val || 1e-10), 0);
            break;
        case 'iqr': {
            const q1 = quantile(sorted, 0.25);
            const q3 = quantile(sorted, 0.75);
            result = q3 - q1;
            break;
        }
        case 'quantile25':
            result = quantile(sorted, 0.25);
            break;
        case 'quantile75':
            result = quantile(sorted, 0.75);
            break;
        case 'skewness': {
            const n = results.length;
            const stddev =
                Math.sqrt(
                    results.reduce((acc, val) => acc + (val - mean) ** 2, 0) / n
                ) || 1;
            const skew =
                (n /
                    ((n - 1) * (n - 2))) *
                results.reduce((acc, val) => acc + ((val - mean) / stddev) ** 3, 0);
            result = skew;
            break;
        }
        case 'kurtosis': {
            const n = results.length;
            const stddev =
                Math.sqrt(
                    results.reduce((acc, val) => acc + (val - mean) ** 2, 0) / n
                ) || 1;
            const kurt =
                (n * (n + 1)) /
                ((n - 1) * (n - 2) * (n - 3)) *
                results.reduce((acc, val) => acc + ((val - mean) / stddev) ** 4, 0) -
                (3 * (n - 1) ** 2) / ((n - 2) * (n - 3));
            result = kurt;
            break;
        }
        default:
            throw new Error(`Unsupported aggregate type: ${aggregate}`);
    }

    return Number(result.toFixed(precision));
}

// Helper function for quantiles
function quantile(arr: number[], q: number): number {
    const pos = (arr.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (arr[base + 1] !== undefined) {
        return arr[base] + rest * (arr[base + 1] - arr[base]);
    } else {
        return arr[base];
    }
}
