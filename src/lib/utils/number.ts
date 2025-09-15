/**
 * Compares two numeric values based on the specified operator.
 *
 * @param {number} value1 - The first numeric value to compare.
 * @param {number} value2 - The second numeric value to compare.
 * @param {string} operator - The operator to use for comparison.
 *                            Valid operators are '==', '!=', '>', '<', '>=', and '<='.
 * @returns {boolean} The result of the comparison.
 * @throws {Error} Throws an error if an invalid operator is provided.
 */
export function dynamicCompare(value1: number, value2: number, operator: string): boolean {
    switch (operator) {
        case '==':
            return value1 === value2;
        case '!=':
            return value1 !== value2;
        case '>':
            return value1 > value2;
        case '<':
            return value1 < value2;
        case '>=':
            return value1 >= value2;
        case '<=':
            return value1 <= value2;
        default:
            throw new Error('Invalid operator');
    }
}

/**
 * Formats a number based on the specified options.
 *
 * @param {number} number - The number to format.
 * @param {number} [decimalPlaces=2] - The number of decimal places to round to.
 * @param {string} [decimalSeparator='.'] - The character to use as the decimal separator.
 * @param {string} [thousandsSeparator=','] - The character to use as the thousands separator.
 * @param {boolean} [useUnitOfMeasurement=false] - Whether to use unit of measurement (K for thousands, M for millions).
 * @returns {string} The formatted number.
 */
export function formatNumber(
    number: number,
    decimalPlaces: number = 2,
    decimalSeparator: string = '.',
    thousandsSeparator: string = ',',
    useUnitOfMeasurement: boolean = false
): string {
    if (isNaN(number)) {
        return '0'; // Return '0' if the value is not a valid number
    }

    let uom = "";
    if (useUnitOfMeasurement) {
        if (number >= 1000000) {
            number /= 1000000;
            uom = " M";
        } else if (number >= 1000) {
            number /= 1000;
            uom = " K";
        }
    }

    const factor = Math.pow(10, decimalPlaces);
    const roundedNumber = Math.round(number * factor) / factor; // Rounds to the specified decimal places

    // Convert the rounded number to a string and format it with separators
    const numString = roundedNumber.toString();
    const [integerPart, decimalPart] = numString.split('.');

    // Add thousands separators to the integer part
    const formattedIntegerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSeparator);

    // Combine the integer and decimal parts with the specified decimal separator
    let formattedNumber = formattedIntegerPart;
    if (decimalPart !== undefined) {
        const formattedDecimalPart = decimalPart.slice(0, decimalPlaces); // Limit decimal places
        formattedNumber += `${decimalSeparator}${formattedDecimalPart}`;
    }
    return formattedNumber + uom; // Append unit of measurement if used
}
/**
 * Retrieves the maximum value from an array.
 *
 * @param {Array<number>} arr - The array of numbers to search.
 * @returns {number} The maximum value found in the array or `undefined` if the array is empty.
 */
export const maxOf = (arr: number[]): number | undefined => {
    if (arr.length === 0) {
        return undefined; // Return undefined for an empty array
    }
    // Use Math.max to find the maximum value
    return Math.max(...arr);
};
/**
 * Formats a number as currency in the specified currency format.
 *
 * @param {string} currency - The currency code (e.g., 'IDR', 'USD').
 * @param {number} amount - The amount to be formatted.
 * @returns {string} The formatted currency string.
 */
export const formatCurrency = (currency: string, amount: number): string => {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: currency,
    }).format(amount);
};


export function uppercaseFirstSentence(text: any) {
    if (!text) {
        return "";
    }
    // Trim leading whitespace
    const trimmedText = text.trim();

    if (trimmedText.length === 0) {
        return "";
    }
    // Find the end of the first sentence (., ?, or !)
    const endOfSentenceMatch = trimmedText.match(/([.?!]\s)/);
    const endOfSentenceIndex = endOfSentenceMatch ? trimmedText.indexOf(endOfSentenceMatch[1]) + endOfSentenceMatch[1].length : trimmedText.length;

    const firstSentence = trimmedText.slice(0, endOfSentenceIndex);
    const restOfText = trimmedText.slice(endOfSentenceIndex);

    const uppercasedFirstSentence = firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1);

    return uppercasedFirstSentence + restOfText;
}

export function terbilangRupiah(nominal: number): string {
  const satuan = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
  const tingkat = ["", "ribu", "juta", "miliar", "triliun"];

  if (nominal === 0) return "nol rupiah";

  function konversiRatusan(nilai: number): string {
    let hasil = "";
    const ratus = Math.floor(nilai / 100);
    const puluh = Math.floor((nilai % 100) / 10);
    const satu = nilai % 10;

    if (ratus > 0) {
      hasil += (ratus === 1 ? "seratus" : satuan[ratus] + " ratus") + " ";
    }
    if (puluh > 0) {
      if (puluh === 1) {
        if (satu === 0) {
          hasil += "sepuluh ";
        } else if (satu === 1) {
          hasil += "sebelas ";
        } else {
          hasil += satuan[satu] + " belas ";
        }
        return hasil.trim();
      } else {
        hasil += satuan[puluh] + " puluh ";
      }
    }
    if (puluh !== 1 && satu > 0) {
      hasil += satuan[satu] + " ";
    }

    return hasil.trim();
  }

  let result = "";
  let i = 0;

  while (nominal > 0) {
    const tigaAngka = nominal % 1000;
    if (tigaAngka !== 0) {
      let bagian = konversiRatusan(tigaAngka);
      if (i === 1 && tigaAngka === 1) {
        bagian = "seribu";
      }
      result = bagian + " " + tingkat[i] + " " + result;
    }
    nominal = Math.floor(nominal / 1000);
    i++;
  }

  return result.trim() + " rupiah";
}