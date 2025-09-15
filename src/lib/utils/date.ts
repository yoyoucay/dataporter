/**
 * Extracts the local day, week number, month, and year from a given date.
 *
 * @param date - The date object to extract information from.
 * @returns An object containing:
 *   - `day`: The day of the month as an integer (1-31) based on the local timezone.
 *   - `week`: The ISO week number as an integer (1-53) based on the local timezone.
 *   - `month`: The month as an integer (1-12) based on the local timezone.
 *   - `year`: The full year as an integer based on the local timezone.
 *
 * @example
 * // Returns { day: 10, week: 2, month: 1, year: 2023 } for January 10, 2023
 * extractLocalDateDetails(new Date('2023-01-10'));
 */
export function extractLocalDate(date: Date) {
  const day = date.getDate();
  const month = date.getMonth() + 1; // Months are 0-based, so add 1.
  const year = date.getFullYear();

  // Calculate ISO week number based on local timezone
  const startOfYear = new Date(year, 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000) + 1;
  const week = Math.ceil(dayOfYear / 7);

  return { day, week, month, year };
}


/**
 * Generates an array of options for "Year", "Month", or "Week" based on the specified type.
 *
 * @param type - The type of options to generate: "Year", "Month", or "Week".
 * @param startYear - (Optional) The start year for generating year options; defaults to 2022 if not provided.
 * @param endYear - (Optional) The end year for generating year options; defaults to the current year if not provided.
 * @returns An array of objects containing `value` and `label` for each option.
 *
 * @example
 * // Generates options for years from 2022 to the current year
 * generateDateOptions("Year", 2020, 2025);
 *
 * // Generates options for months (January to December)
 * generateDateOptions("Month");
 *
 * // Generates options for weeks (W-1 to W-53)
 * generateDateOptions("Week");
 */
export function generateDateOptions(
  type: "Year" | "Month" | "Week",
  startYear?: number,
  endYear?: number
): { value: string; label: string }[] {
  if (type === "Year") {
    const start = startYear || 2022;
    const end = endYear || new Date().getFullYear();
    let years = [];
    for (let i = start; i <= end; i++) {
      years.push({ value: i.toString(), label: i.toString() });
    }
    return years;
  }

  if (type === "Month") {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    return months.map((month, index) => ({
      value: `M-${index + 1}`,
      label: month
    }));
  }

  if (type === "Week") {
    let weeks = [];
    for (let i = 1; i <= 53; i++) {
      weeks.push({ value: `W-${String(i).padStart(2, '0')}`, label: `W-${String(i).padStart(2, '0')}` });
    }
    return weeks;
  }

  return [];
}

/**
 * Converts a given date into an option format for "Month" or "Week" with a symbol prefix.
 *
 * @param date - The date object to convert.
 * @param optionType - The type of option to generate: "Month" or "Week".
 * @returns An array with a single object containing `value` and `label` for the specified option type.
 *
 * @example
 * // Converts a date to the current month option format
 * convertDateToOption(new Date(), "Month");
 *
 * // Converts a date to the current week option format
 * convertDateToOption(new Date(), "Week");
 */
export function convertDateToOption(
  date: Date,
  optionType: "Month" | "Week"
): { value: string; label: string }[] {
  if (optionType === "Month") {
    const monthLabel = date.toLocaleString('default', { month: 'long' });
    const monthValue = `M-${date.getMonth() + 1}`;
    return [{ value: monthValue, label: monthLabel }];
  }

  if (optionType === "Week") {
    const weekNumber = dateToWeek(date);
    const weekValue = `W-${weekNumber}`;
    const weekLabel = `W-${weekNumber}`;
    return [{ value: weekValue, label: weekLabel }];
  }

  return [];
}
/**
 * Calculates the ISO week number for a given date, with optional adjustment.
 *
 * @param date - The date input, which can be a `Date` object or a date string. Defaults to the current date if not provided.
 * @param adj - (Optional) Adjustment value to add or subtract from the calculated week number.
 * @returns The ISO week number as an integer, adjusted by the optional `adj` parameter.
 *
 * @example
 * // Returns the ISO week number for January 10, 2023
 * dateToWeek("2023-01-10");
 *
 * // Returns the ISO week number for the current date with an adjustment of +1
 * dateToWeek(undefined, 1);
 */
export const dateToWeek = (date?: Date | string, adj?: number): number => {
  const currentDate = date ? new Date(date) : new Date();
  if (isNaN(currentDate.getTime())) throw new Error("Invalid date format");

  const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
  const daysSinceStartOfYear = Math.floor((currentDate.getTime() - startOfYear.getTime()) / 86400000); // 1 day = 86,400,000 milliseconds
  const weekNumber = Math.ceil((daysSinceStartOfYear + 1) / 7) + (adj || 0);

  return weekNumber;
};

type FormatType = 'date' | 'full' | 'time' | 'time-half' |'year';
/**
 * Converts a given date to GMT+7 and formats it according to the specified type.
 * 
 * @param date - The date object to be converted and formatted.
 * @param type - The format type for the output date string. 
 *               Options include:
 *               - 'date': Returns only the date in 'YYYY-MM-DD' format.
 *               - 'full': Returns the full date and time in 'YYYY-MM-DD HH:MM:SS:MS' format.
 *               - 'time': Returns the time in 'HH:MM:SS:MS' format.
 *               - 'time-half': Returns the time in 'HH:MM' format.
 * @returns The formatted date string based on the specified type.
 */
export function formatDateToGMT7(date: Date, type: FormatType = 'full'): string {
  // Get the local timezone offset in minutes
  const localOffset = date.getTimezoneOffset(); // This returns the offset in minutes from UTC
  const gmt7Offset = -7 * 60; // GMT+7 offset in minutes

  // Calculate the offset difference between the user's local time and GMT+7
  const offsetDifference = localOffset - gmt7Offset; // Notice the order change

  // Adjust the date to GMT+7
  const gmt7Date = new Date(date.getTime() + offsetDifference * 60 * 1000);

  const year = gmt7Date.getFullYear();
  const month = String(gmt7Date.getMonth() + 1).padStart(2, '0');
  const day = String(gmt7Date.getDate()).padStart(2, '0');

  const hours = String(gmt7Date.getHours()).padStart(2, '0');
  const minutes = String(gmt7Date.getMinutes()).padStart(2, '0');
  const seconds = String(gmt7Date.getSeconds()).padStart(2, '0');
  const milliseconds = String(gmt7Date.getMilliseconds()).padStart(3, '0');

  switch (type) {
     case 'year':
      return `${year}`;
    case 'date':
      return `${year}-${month}-${day}`;
    case 'time':
      return `${hours}:${minutes}:${seconds}:${milliseconds}`;
    case 'time-half':
      return `${hours}:${minutes}`;
    case 'full':
    default:
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}:${milliseconds}`;
  }
}
type ClientFormatType = 'date' | 'full' | 'time' | 'time-half' | 'year';

/**
 * Converts a date string in GMT+7 format to the user's local timezone.
 * 
 * @param gmt7DateString - The date string in 'YYYY-MM-DD HH:MM:SS:MS' format, representing GMT+7.
 * @param type - The format type for the output date string. 
 *               Options include:
 *               - 'date': Returns only the date in 'YYYY-MM-DD' format.
 *               - 'full': Returns the full date and time in 'YYYY-MM-DD HH:MM:SS:MS' format.
 *               - 'time': Returns the time in 'HH:MM:SS:MS' format.
 *               - 'time-half': Returns the time in 'HH:MM' format.
 * @returns The formatted date string based on the specified type in the user's local timezone.
 */
export function formatGMT7ToLocalTimezone(
  gmt7DateString: string,
  type: ClientFormatType = 'full'
): string {
  // Parse the input date string
  const [datePart, timePart] = gmt7DateString.split(' ');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hours, minutes, seconds, milliseconds] = timePart.split(':').map(Number);

  // Create a Date object for GMT+7
  const gmt7Date = new Date(year, month - 1, day, hours, minutes, seconds, milliseconds);

  // Get user's local timezone offset in hours
  const userTimezoneOffset = new Date().getTimezoneOffset() / -60; // Get offset in hours

  // Calculate the user's offset from GMT+7
  const offsetDifference = userTimezoneOffset - 7; // userTimezoneOffset is in hours
  const localDate = new Date(gmt7Date.getTime() + offsetDifference * 60 * 60 * 1000);

  const localYear = localDate.getFullYear();
  const localMonth = String(localDate.getMonth() + 1).padStart(2, '0');
  const localDay = String(localDate.getDate()).padStart(2, '0');

  const localHours = String(localDate.getHours()).padStart(2, '0');
  const localMinutes = String(localDate.getMinutes()).padStart(2, '0');
  const localSeconds = String(localDate.getSeconds()).padStart(2, '0');
  const localMilliseconds = String(localDate.getMilliseconds()).padStart(3, '0');

  switch (type) {
    case 'year':
      return `${localYear}`;
    case 'date':
      return `${localYear}-${localMonth}-${localDay}`;
    case 'time':
      return `${localHours}:${localMinutes}:${localSeconds}:${localMilliseconds}`;
    case 'time-half':
      return `${localHours}:${localMinutes}`;
    case 'full':
    default:
      return `${localYear}-${localMonth}-${localDay} ${localHours}:${localMinutes}:${localSeconds}:${localMilliseconds}`;
  }
}
/**
 * Gets the current date formatted as 'YYYY-MM-DD' based on the local timezone.
 *
 * @returns The formatted date string in 'YYYY-MM-DD' format for the local timezone.
 */
export function getLocalDate(): string {
  const localDate = new Date();

  const year = localDate.getFullYear();
  const month = String(localDate.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const day = String(localDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Reformats a given date string to the specified display format.
 *
 * @param date - The date string to reformat, which can be parsed by the Date constructor.
 * @param displayFormat - The format for the output date string, using 'YYYY' for year, 'MM' for month, and 'DD' for day.
 *                        Example: 'DD-MM-YYYY' or 'YYYY/MM/DD'.
 * @returns The date string formatted according to the specified display format.
 *
 * @example
 * // Returns '15-10-2023' for the input '2023-10-15' and format 'DD-MM-YYYY'
 * reformatDate('2023-10-15', 'DD-MM-YYYY');
 */
export function reformatDate(date: string, displayFormat: string): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0'); // Convert to two-digit month
  const day = String(d.getDate()).padStart(2, '0');         // Convert to two-digit day
  return displayFormat.replace("YYYY", year.toString()).replace("MM", month).replace("DD", day);
}

export function getStandardPeriode (){
  const today = new Date();
  const sixMonthsAgo = new Date(today);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  return [reformatDate(sixMonthsAgo.toDateString(),"YYYY-MM-DD"), reformatDate(today.toDateString(),"YYYY-MM-DD")];
}

export function generateDatesBefore(days:any) {
  const dates = [];
  const today = new Date();

  for (let i = 1; i <= days; i++) {
    const pastDate = new Date(today);
    pastDate.setDate(today.getDate() - i);

    const year = pastDate.getFullYear();
    const month = String(pastDate.getMonth() + 1).padStart(2, '0');
    const day = String(pastDate.getDate()).padStart(2, '0');

    dates.push(`${year}-${month}-${day}`);
  }

  return dates;
}