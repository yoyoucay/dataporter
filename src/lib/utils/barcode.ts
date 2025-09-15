import JsBarcode from "jsbarcode";
import QRCode from 'qrcode';

/**
 * Generates a barcode image as a Data URL.
 *
 * @param {string} barcodeValue - The value to encode in the barcode.
 * @param {number} [width=2] - The width of the barcode bars (default is 2).
 * @param {number} [height=24] - The height of the barcode (default is 24).
 * @param {boolean} [displayValue=false] - Whether to display the barcode value below the barcode (default is false).
 * @returns {string} The Data URL of the generated barcode image.
 */
export const createBarcode = (barcodeValue: string, width: number = 2, height: number = 24, displayValue: boolean = false) => {
  let canvas = document.createElement('canvas');
  JsBarcode(canvas, barcodeValue, {
      format: 'CODE128', // Example format, adjust as needed
      width: width,
      height: height,
      displayValue: displayValue
  });
  return canvas.toDataURL();
};

/**
 * Generates a barcode image as a Data URL.
 *
 * @param {string} barcodeValue - The value to encode in the barcode.
 * @param {number} [width=2] - The width of the barcode bars (default is 2).
 * @param {number} [height=24] - The height of the barcode (default is 24).
 * @param {boolean} [displayValue=false] - Whether to display the barcode value below the barcode (default is false).
 * @returns {string} The Data URL of the generated barcode image.
 */
export const createCode = (barcodeValue: string,formatCode:string="128", width: number = 2, height: number = 24, displayValue: boolean = false) => {
  let canvas = document.createElement('canvas');
  JsBarcode(canvas, barcodeValue, {
      format: formatCode, // Example format, adjust as needed
      width: width,
      height: height,
      displayValue: displayValue
  });
  return canvas.toDataURL();
};
/**
 * Generates a QR code with a base map URL.
 * @param {string} latitude - The latitude of the location.
 * @param {string} longitude - The longitude of the location.
 * @param {number} zoom - The zoom level for the map.
 * @returns {Promise<string>} - A promise that resolves to the QR code image data URL.
 */
export const generateBasemapQR = async (data:any): Promise<string> => {
  try {
    const mapUrl = data;
    const qrCodeDataUrl = await QRCode.toDataURL(mapUrl, {
      errorCorrectionLevel: 'H',
      width: 300,
      margin: 2,
    });
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};
