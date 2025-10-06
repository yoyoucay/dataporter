import { PayloadProps } from "../../interface/base";

/**
 * Creates a payload for update or delete operations based on provided parameters.
 *
 * @param {Record<string,any> | Record<string,any>[]} params - An array of objects for multiple items or a single object for one item.
 * @returns {Payload} - The formatted payload for the operation.
 */
export function CreatePayload(params: Record<string,any> | Record<string,any>[]): PayloadProps {
    let payload: PayloadProps;

    if (Array.isArray(params)) {
        // Handle multiple items
        payload = {
            items: params.map((item) => {
                const { where, ...rest } = item; // Destructure where and rest of properties
                return {
                    ...rest, // Include other properties first
                    where: where ? where : { ...item }, // Use existing where or the whole item as where
                };
            }),
            totalItems: params.length, // Move totalItem below items
        };
    } else {
        // Handle a single item
        const { where, ...rest } = params; // Destructure where and rest of properties
        payload = {
            items: [{
                ...rest, // Include other properties first
                where: where ? where : { ...params }, // Use existing where or the whole item as where
            }],
            totalItems: 1, // Move totalItem below items
        };
    }

    return payload;
}

// Define types for the parameters and return value for insert operations
type FilterItem = Record<string, any>;
type FilterParams = FilterItem | FilterItem[];

/**
 * Creates a payload for insert operations based on the provided filter.
 *
 * @param {FilterParams} filter - An array of objects for multiple items or a single object for one item.
 * @returns {{ items: FilterItem[]; totalItems: number }} - The formatted payload for the insert operation.
 */
export const CreateInsert = (filter: FilterParams): { items: FilterItem[]; totalItems: number } => {
    const items = Array.isArray(filter) ? filter : [filter];

    // Check for where key
    items.forEach((item) => {
        if ('where' in item) {
            console.warn('Insert payload should not contain "where" key. It will be ignored.');
        }
    });

    return {
        items,
        totalItems: items.length, // Move totalItems below items
    };
}; 