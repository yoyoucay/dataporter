export function cleanString(str:any) {
  return str
    .replace(/[\u00A0\u3000]/g, '')     // non-breaking space, full-width space
    .replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, ''); // trim normal whitespace, tabs, linebreaks
}

export function cleanJsonStrings(data: any): any {
  // Do not clean binary data
  if (
    typeof Blob !== 'undefined' && data instanceof Blob || 
    typeof File !== 'undefined' && data instanceof File || 
    Buffer?.isBuffer?.(data)
  ) {
    return data;
  }

  if (typeof data === 'string') {
    return cleanString(data);
  } else if (Array.isArray(data)) {
    return data.map(item => cleanJsonStrings(item));
  } else if (typeof data === 'object' && data !== null) {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      cleaned[key] = cleanJsonStrings(value);
    }
    return cleaned;
  }

  return data; // number, boolean, null, etc.
}
