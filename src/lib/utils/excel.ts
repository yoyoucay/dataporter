import * as XLSX from 'xlsx';
import { httpGet, httpPostFile } from '../api/base';
import { resNotification } from '../api/hook';
import { PayloadProps } from '../../interface/base';

/**
 * Converts filtered data to an Excel file and downloads it.
 *
 * @param {any} filter - The filter criteria for data retrieval.
 * @param {any} header - The request headers.
 * @param {any} params - Parameters for the Excel file (e.g., sheet name, report name).
 * @param {Function} setLoading - Function to set loading state.
 * @param {any} [mapping] - Optional mapping for transforming data.
 */
export const dataToSheet = async (filter: any, header: any, params: any, setLoading: (loading: boolean) => void, mapping?: any) => {
    setLoading(true);
    try {
        const element = await httpGet(filter, header);
        let result = mapping ? mapData(element.data.data, mapping) : element.data.data;

        if (result) {
            exportToExcel(result, params);
        }
    } catch (err: any) {
        throw new Error("Error converting to Excel: " + err.message);
    } finally {
        setLoading(false);
    }
};

/**
 * Maps data using the provided mapping object.
 *
 * @param {any[]} data - The data to map.
 * @param {any} mapping - The mapping configuration.
 * @returns {any[]} - The mapped data.
 */
const mapData = (data: any[], mapping: any) => {
    return data.map(item => {
        let mapped: any = {};
        Object.entries(mapping).forEach(([key, colKey]: any) => {
            mapped[key] = typeof colKey === "string" ? item[colKey] : colKey(item);
        });
        return mapped;
    });
};

/**
 * Exports data to an Excel file.
 *
 * @param {any[]} data - The data to export.
 * @param {any} params - Parameters for the Excel file.
 */
const exportToExcel = (data: any, params: any) => {
    const workbook = XLSX.utils.book_new();

    const setFormula = (sheet: XLSX.WorkSheet, column: number, row: number, formula: string) => {
        const cellAddress = XLSX.utils.encode_cell({ c: column, r: row });
        sheet[cellAddress] = { t: 's', f: formula };
    };

    if (Array.isArray(params)) {
        params.forEach((item: any) => {
            const sheetData = data[item.sheetName];
            const worksheet = XLSX.utils.json_to_sheet(sheetData);

            sheetData.forEach((row: any, rowIndex: number) => {
                Object.values(row).forEach((cell: any, colIndex: number) => {
                    if (typeof cell === 'string' && cell.startsWith("=")) {
                        setFormula(worksheet, colIndex, rowIndex + 1, cell);
                    }
                });
            });
            if (item?.header) {
                XLSX.utils.sheet_add_aoa(worksheet, item.header);
            }
            if (item?.merge) {
                worksheet["!merges"] = item.merge;
            } 
            XLSX.utils.book_append_sheet(workbook, worksheet, item.sheetName);
        });
    } else {
        const worksheet = XLSX.utils.json_to_sheet(data,);
        data.forEach((row: any, rowIndex: number) => {
            Object.values(row).forEach((cell: any, colIndex: number) => {
                if (typeof cell === 'string' && cell.startsWith("=")) {
                    setFormula(worksheet, colIndex, rowIndex + 1, cell);
                }
            });
        }); 
        if (params?.header) {
            XLSX.utils.sheet_add_aoa(worksheet, params.header);
        }
        if (params?.merge) {
            worksheet["!merges"] = params.merge;
        }
        const sheetName = params.sheetName || "Sheet1";
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    }


    const reportName = params?.reportName || params?.[0]?.reportName || "Report";
    const formattedDate = new Date().toLocaleDateString("en-US");
    const fileName = `${reportName}_${formattedDate}.xlsx`;

    XLSX.writeFile(workbook, fileName, { compression: true });
};


/**
 * Converts JSON data to an Excel file.
 *
 * @param {any} data - The JSON data to convert.
 * @param {any} params - Parameters for the Excel file.
 */
export const jsonToExcel = (data: any, params: any) => {
    exportToExcel(data, params);
};

/**
 * Reads Excel data and converts it to JSON format.
 *
 * @param {any} data - The Excel file data.
 * @returns {any[]} - The converted JSON data.
 */
export const excelToJSON = (data: any, type: any = "binary") => {
    const workbook = XLSX.read(data, { type });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        defval: "", // ensures undefined values are empty strings
    });

    // Remove rows where all values are empty
    const filteredData = jsonData.filter((row: any) =>
        Object.values(row).some((value) => value !== "")
    );

    return filteredData;
};

/**
 * Handles the insertion of data from an Excel file into the system.
 *
 * @param {any} userdata - User data for the payload.
 * @param {Function} stateControl - Function to control state.
 * @returns {Function} - A function that handles file upload events.
 */
export const insertByExcel = (userdata: any, stateControl: (loading: boolean) => void) => {
    return (file: File, header: any, apiheader: any) => {
        return async (e: Event) => {
            e.preventDefault();
            if (file) {
                const reader = new FileReader();
                stateControl(true);
                reader.onload = async (e) => {
                    const data = new Uint8Array(e.target?.result as ArrayBuffer);
                    const jsonData = await parseExcelData(data, header);
                    const payload: PayloadProps = {
                        totalItems: 1,
                        items: [{
                            iModifyBy: userdata[0][0].iuserID // Replace with actual payload
                        }]
                    };
                    const blob = new Blob([JSON.stringify(jsonData)], { type: 'application/json' });
                    const element = await httpPostFile(apiheader, payload, blob, 300000);
                    stateControl(false);
                    resNotification(element);
                };
                reader.readAsArrayBuffer(file);
            }
        };
    };
};

/**
 * Parses the Excel data into JSON format.
 *
 * @param {Uint8Array} data - The Excel file data.
 * @param {any[]} header - The headers for the JSON object.
 * @returns {Promise<any[]>} - The parsed JSON data.
 */
export const parseExcelData = (data: Uint8Array, header: any[]) => {
    return new Promise<any[]>((resolve) => {
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { header: 1, blankrows: false });
        const rows = json.slice(1);
        const jsonData = rows.map((row: any) => {
            const obj: { [key: string]: any } = {};
            header.forEach((item: any, index: any) => {
                obj[item] = row[index] || "";
            });
            return obj;
        });
        resolve(jsonData);
    });
};

export async function fileToBuffer(file: File) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            // FileReader.result is an ArrayBuffer
            const arrayBuffer: any = reader.result;
            const buffer = Buffer.from(arrayBuffer); // Convert to Node.js Buffer
            resolve(buffer);
        };

        reader.onerror = (error) => {
            reject(error);
        };

        reader.readAsArrayBuffer(file);
    });
}