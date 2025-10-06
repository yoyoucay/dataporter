/**
 * Represents a response from the database operations.
 *
 * @template T - The type of the data returned.
 */
type DBResponse<T> = {
    /** Indicates whether the operation was successful. */
    success: boolean;
    /** Context information for the operation, usually the key used. */
    context: string;
    /** The data returned from the database or null if an error occurred. */
    data: T | null;
    /** Message providing additional information about the operation's result. */
    message: string;
};

/**
 * Opens or creates a dynamic IndexedDB database and store.
 *
 * @param {string} dbName - The name of the database to open or create.
 * @param {string} storeName - The name of the object store to use.
 * @param {number} [version=1] - The version of the database.
 * @returns {Promise<IDBDatabase>} A promise that resolves to the opened database.
 */
async function openDB(dbName: string, storeName: string, version = 1): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, version);
        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(storeName)) {
                db.createObjectStore(storeName, { keyPath: 'id' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = (event) => reject(`Database error: ${(event.target as IDBRequest).error}`);
    });
}

/**
 * Stores data in IndexedDB, clearing previous data with the same key.
 *
 * @template T - The type of the data to store.
 * @param {string} dbName - The name of the database.
 * @param {string} storeName - The name of the object store.
 * @param {string} key - The key to associate with the data.
 * @param {T} data - The data to store in the object store.
 * @returns {Promise<DBResponse<T>>} A promise that resolves to a response indicating the outcome of the storage operation.
 */
export async function storeDataInIndexedDB<T>(dbName: string, storeName: string, key: string, data: T): Promise<DBResponse<T>> {
    try {
        const db = await openDB(dbName, storeName);
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        // Clear previous data with the same key
        store.delete(key);
        // Store the new data
        store.put({ id: key, data });
        return { success: true, context: key, data, message: 'Data stored successfully.' };
    } catch (error: any) {
        return { success: false, context: key, data: null, message: `Storage error: ${error.message}` };
    }
}

/**
 * Retrieves data from IndexedDB by key.
 *
 * @template T - The type of the data to retrieve.
 * @param {string} dbName - The name of the database.
 * @param {string} storeName - The name of the object store.
 * @param {string} key - The key associated with the data to retrieve.
 * @returns {Promise<DBResponse<T>>} A promise that resolves to a response containing the retrieved data or an error message.
 */
export async function getDataFromIndexedDB<T>(dbName: string, storeName: string, key: string): Promise<DBResponse<T>> {
    try {
        const db = await openDB(dbName, storeName);
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.get(key);

        return new Promise((resolve) => {
            request.onsuccess = () => {
                if (request.result) {
                    resolve({ success: true, context: key, data: request.result.data, message: 'Data retrieved successfully.' });
                } else {
                    resolve({ success: false, context: key, data: null, message: 'Data not found.' });
                }
            };
            request.onerror = () => {
                resolve({ success: false, context: key, data: null, message: `Retrieval error: ${(request.error)?.message}` });
            };
        });
    } catch (error: any) {
        return { success: false, context: key, data: null, message: `Database error: ${error.message}` };
    }
}

/**
 * Deletes an entire IndexedDB database.
 *
 * @param {string} dbName - The name of the database to delete.
 * @returns {Promise<DBResponse<null>>} A promise that resolves to a response indicating the outcome of the deletion.
 */
export async function deleteIndexedDB(dbName: string): Promise<DBResponse<null>> {
    return new Promise((resolve) => {
        const request = indexedDB.deleteDatabase(dbName);

        request.onsuccess = () => {
            resolve({
                success: true,
                context: dbName,
                data: null,
                message: `Database '${dbName}' deleted successfully.`,
            });
        };

        request.onerror = () => {
            resolve({
                success: false,
                context: dbName,
                data: null,
                message: `Deletion error: ${(request.error)?.message}`,
            });
        };

        request.onblocked = () => {
            resolve({
                success: false,
                context: dbName,
                data: null,
                message: `Deletion blocked. Please close all tabs using the '${dbName}' database.`,
            });
        };
    });
}