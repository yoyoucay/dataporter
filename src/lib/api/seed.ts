import { seedConfig } from "@/config/global/seed/seed";
import { getDataFromIndexedDB, storeDataInIndexedDB } from "./indexdb";
import { httpGet } from "./base";
import { decrypt, encrypt } from "../core/crypto";
import { HeaderProps } from '../../interface/context';

/**
 * Represents the configuration for seed data.
 */
export type SeedConfig = {
    /** The key to identify the configuration. */
    key: string;
    /** Headers to use for the HTTP request. */
    header: any;
    /** Mapping configuration for value and label extraction. */
    map: {
        value: string;   // key to extract the value
        label: string;   // key to extract the label
    };
    /** The filter to apply when fetching data. */
    filter: string;
};


/**
 * Finds a seed configuration by its key.
 *
 * @param {string} key - The key of the configuration to find.
 * @returns {SeedConfig | undefined} The configuration object if found, otherwise undefined.
 */
function findConfig(key: string,plant:number,headers:HeaderProps): SeedConfig | undefined {
    const config: SeedConfig[] = seedConfig(plant,headers); 
    return config.find((item) => item.key === key);
}

/**
 * Fetches seed data, first from IndexedDB, or via an HTTP request if not available.
 *
 * @param {string} filter - The filter to use for the HTTP request.
 * @param {string} key - The key to identify the seed data.
 * @returns {Promise<{ success: boolean; data?: any; message?: string }>} A promise resolving to the result of the fetch operation.
 * @throws {Error} If the configuration is not found.
 */
export async function getSeedData(filter: string, key: string,plant:number,headers:HeaderProps) {
    const configItem = findConfig(key,plant,headers);
    if (!configItem) {
        throw new Error(`Configuration with key "${key}" not found`);
    }

    const data:any = await getDataFromIndexedDB('seed', "dropdown", key);
    if (data.success) {
        // Decrypt and parse data if successfully retrieved from IndexedDB
        return { success: true, data: JSON.parse(decrypt(data.data)) };
    } else {
        // If not in IndexedDB, fetch data via HTTP
        const exec = await httpGet(filter, configItem.header);
        const fillData = Array.isArray(exec.data) ? exec.data : exec.data?.data || [];
        if (exec.status === true && fillData.length > 0) {
            // Encrypt and store retrieved data in IndexedDB
            const transformedData = fillData.map((item: any) => ({
                ...item,
                value: item[configItem.map.value],
                label: item[configItem.map.label] // Wrap label in an array
            }));
            await storeDataInIndexedDB('seed', 'dropdown', key, encrypt(JSON.stringify(transformedData)));
            let date = new Date();
            let time = date.getTime();
            await storeDataInIndexedDB('seed', 'dropdown', 'seedTime', time);
            return { success: true, data: transformedData };
        } else {
            // Return error message if HTTP request fails or data is empty
            return { success: false, message: data.message || "Data not found in IndexedDB or HTTP source." };
        }
    }
}

/**
 * Checks if the seed data for a specific plant is present in IndexedDB.
 *
 * @param {string | number} plant - The plant identifier to check.
 * @returns {Promise<boolean>} A promise that resolves to true if the seed data matches, otherwise false.
 */
export async function checkSeedData(plant: string | number) {
    const { data, success } = await getDataFromIndexedDB('seed', 'dropdown', "base"); 
    if (success && data == plant) {
        return true;
    } else {
        await storeDataInIndexedDB('seed', 'dropdown', 'base', plant);
        return false;
    }
}

/**
 * Refreshes and updates seed data from an HTTP source to IndexedDB.
 *
 * @param {string} filter - The filter to use for the HTTP request.
 * @param {string} key - The key to identify the seed data to refresh.
 * @returns {Promise<{ success: boolean; data?: any; message?: string }>} A promise resolving to the result of the refresh operation.
 * @throws {Error} If the configuration is not found.
 */
export async function refreshSeedData(filter: string, key: string,plant:number,headers:HeaderProps) {
    const configItem = findConfig(key,plant,headers);
    if (!configItem) {
        throw new Error(`Configuration with key "${key}" not found`);
    }

    // Fetch data from HTTP
    const exec = await httpGet(filter, configItem.header);
    const fillData = Array.isArray(exec.data) ? exec.data : exec.data?.data || [];

    if (exec.status === true && fillData.length > 0) {
        // Encrypt and store fetched data in IndexedDB
        const transformedData = fillData.map((item: any) => ({
            ...item,
            value: item[configItem.map.value],
            label: item[configItem.map.label] // Wrap label in an array
        }));
        await storeDataInIndexedDB('seed', "dropdown", key, encrypt(JSON.stringify(transformedData)));
        let date = new Date();
        let time = date.getTime();
        await storeDataInIndexedDB('seed', 'dropdown', 'seedTime', time);
        return { success: true, data: transformedData };
    } else {
        // Return error message if HTTP request fails or data is empty
        return { success: false, message: "Data not found in HTTP source." };
    }
}
