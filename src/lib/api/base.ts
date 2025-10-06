import zlib from 'zlib';
import { promisify } from 'util';
import { decrypt, encrypt } from "../core/crypto";
import { HeaderProps } from '../../interface/context';
import { FetchLabelConfigProps, PayloadProps, UserProps } from '../../interface/base';
import Cookies from 'js-cookie';  
import { errorMessage, showDialog } from '../core/dialog';
const requestRegistry = new Map<string, { controller: AbortController; promise: Promise<Response> }>();
const cacheRegistry = new Map<string, { timestamp: number; data: any }>();
const cache: { [key: string]: { timestamp: number; data: any[] } } = {};
const CACHE_DURATION = 5 * 60 * 1000;
const defaultOptions: RequestInit = {
  method: "GET",
  credentials: process.env.NEXT_PUBLIC_ENV == "DEV" ? undefined : "include",
  cache: "default",
  redirect: "follow"
};
let url = process.env.NEXT_PUBLIC_ENDPOINTGW;
function getUrl() { 
  return (process.env.NEXT_PUBLIC_ENV == "DEV" ? "https://": window.location.protocol )+ "//" + (process.env.NEXT_PUBLIC_ENV == "DEV" ? process.env.NEXT_PUBLIC_BASE_IP : window.location.hostname) + url
}

/**
 * Converts a Buffer to a Blob.
 * @param {Buffer} buffer - The Buffer to convert.
 * @returns {Blob} - The resulting Blob.
 */
function bufferToBlob(buffer: Buffer): Blob {
  return new Blob([buffer]);
}

export function setheader(header: any): any {
  const headerset: any = {
    "app-id": header.appid || process.env.NEXT_PUBLIC_APPID,
    "Content-Type": header["Content-Type"] || "application/text",
    "Access-Control-Allow-Origin": "*",
    "APP-FORWARD": header["App-Forward"] || process.env.NEXT_PUBLIC_APPID,
    dtsession: process.env.NEXT_PUBLIC_ENV == "DEV" ? Cookies.get("dtsession") : "",
  };
  if (localStorage.getItem("user")) {
    const userdata = JSON.parse(decrypt(localStorage.getItem("user")!));
    headerset["privilege-id"] =
      userdata.mainHierarchy.privilege.length > 0
        ? userdata.mainHierarchy.privilege.map((item: any) => `${item.iPrivilegeID}`).join(",")
        : "2";
  } else {
    headerset["privilege-id"] = 2;
  }
  if (header.objectid) headerset["object-id"] = header.objectid;
  if (header.featureid) headerset["feature-id"] = header.featureid;
  return headerset;
}

export function dtres(responseData: any) {
  var output: any = []; 
  if (responseData.code === 200 && responseData._data) {
    try {
      let decrypted: any;
      if (typeof responseData._data == "string") {
        decrypted = decrypt(responseData._data)
        output = JSON.parse(decrypted); 

        output = output.data   != undefined && Array?.isArray(output?.data) ? output.data : output ;
      }
      else {
        output = responseData._data;
        output = output.data  != undefined && Array?.isArray(output?.data) ? output.data : output;

      }
    }
    catch (error) {
      console.error("Decryption error:", error);
      output = responseData._data;
    }
  }
  else if (responseData.code == 302) {
    const url: any = process.env.NEXT_PUBLIC_LOGIN_PAGE;
    Cookies.remove('dtsession');
    if (process.env.NEXT_PUBLIC_ENV == "PRD")
      window.location.href = url;
    else {
      showDialog({
        title: "Warning Message",
        type: "Warning",
        message: "Your session is expired !",
      })
      console.log("Your session is expired !")
    } 
    return {
      code: responseData.code,
      status: responseData.status,
      data: [],
      _data: responseData ? responseData._data : null,
      sMessage: "Invalid Session!",
    };
  }
  else if (responseData.code != 200) {
    return {
      code: responseData.code,
      status: responseData.status,
      data: [],
      _data: responseData ? responseData._data : null,
      sMessage: responseData?.sMessage || "Uncought error response!",
    };
  } 
  
 return {
      code: responseData.code,
      status: responseData.code==200 ? true : false,
      data: output,
      _data: responseData ? responseData._data : null,
      sMessage: responseData?.sMessage,
    };
}

export function errordecrypt(error: any, responseData: any) {
  console.log('responseData : ', responseData)
  if (error) console.error(error);
  return {
    status: false,
    data: [],
    _data: responseData._data,
    sMessage: error ? error : "Failed to decrypt data !",
  };
}

 

/**
 * Merges the provided headers with additional properties for App-Id, Feature-Id, and Object-Id.
 *
 * @param {HeaderProps} headers - The existing headers to be extended.
 * @param {string} appid - The application ID to be added to the headers.
 * @param {string} featureid - The feature ID to be added to the headers.
 * @param {string} objectID - The object ID to be added to the headers.
 *
 * @returns {HeaderProps} - A new header object containing the merged headers.
 */
export function getHeader(appid: any, featureid: any, objectID: any) {
  let result = {
    appid: appid,
    featureid: featureid,
    objectid: objectID,
  };
  return result;
}

/**
 * Generates a unique request key based on the endpoint, HTTP method, headers, and optionally a payload.
 *
 * @param {string} endpoint - The API endpoint for the request.
 * @param {string} method - The HTTP method (e.g., "GET", "POST") for the request.
 * @param {Header} headers - The headers associated with the request, including:
 *   - `"Content-Type"`: Specifies the type of content (either `"application/text"` or `"multipart/form-data"`).
 *   - `"Access-Control-Allow-Origin"`: Specifies the allowed origin, typically set to `"*"`.
 *   - `"Accept-Encoding"`: Specifies the accepted encoding, such as `"gzip"`.
 *   - `"token"`: Authorization token for the request.
 *   - `"App-Id"`: Application identifier.
 *   - `"App-Forward"`: Application forwarding identifier.
 *   - `"Feature-Id"`: Feature identifier.
 *   - `"Object-Id"`: Object identifier.
 *   - `"Privilege-Id"`: Privilege identifier.
 * @param {Payload} [payload] - An optional payload for the request, including:
 *   - `items`: An array of records, where each record is a key-value pair.
 *   - `totalItems`: The total number of items.
 * @returns {string} A unique key string combining the endpoint, method, headers, and optionally the payload.
 * @throws {Error} Throws an error if key generation fails due to invalid input or stringification issues.
 *
 * @example
 * // Generate a request key for a POST request with headers and an optional payload
 * const headers = {
 *   "Content-Type": "application/text",
 *   "Access-Control-Allow-Origin": "*",
 *   "Accept-Encoding": "gzip",
 *   "token": "abc123",
 *   "App-Id": "myApp",
 *   "App-Forward": "forwardApp",
 *   "Feature-Id": "feature1",
 *   "Object-Id": "object1",
 *   "Privilege-Id": "priv1"
 * };
 * const payload = {
 *   items: [{ key: "value" }],
 *   totalItems: 1
 * };
 * const key = generateRequestKey("/api/data", "POST", headers, payload);
 * console.log(key); // Output: "/api/data_POST_[headers]_{payload}"
 *
 * // Generate a request key without a payload
 * const keyWithoutPayload = generateRequestKey("/api/data", "GET", headers);
 * console.log(keyWithoutPayload); // Output: "/api/data_GET_[headers]_NOPAYLOAD"
 */
function generateRequestKey(endpoint: string, method: string, headers: HeaderProps, payload?: PayloadProps): string {
  try {
    // Generate a unique key by combining endpoint, method, and stringified payload
    return `${endpoint}_${method}_${headers}_${payload ? JSON.stringify(payload) : "NOPAYLOAD"}`;
  } catch (error) {
    console.error("Error generating request key:", error);
    throw new Error("Failed to generate request key. Please check the input values.");
  }
}
async function request(method: string, maxRetries: number, headers: HeaderProps | Record<string, string>, timeout: number, endpointGW: string, requestKey: string, body?: any): Promise<{ status: boolean; code:string; data: any; _data: any; sMessage: string }> {
  let retries = 0;
  let responseData: any;
  let output: any;
  let sMessage: string = "";
  while (retries < maxRetries) {
    const controller = new AbortController();
    const signal = controller.signal;
    const options: RequestInit =
      ["GET", "DELETE"].includes(method) ? { ...defaultOptions, method: method, headers: headers as unknown as Record<string, string>, signal }
        : {
          ...defaultOptions,
          method: method,
          headers: headers as unknown as Record<string, string>,
          body,
          signal,
        };
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    try { 
      const promise = fetch(endpointGW, options);
      requestRegistry.set(requestKey, { controller, promise });
      const response = await promise;
      clearTimeout(timeoutId);
      responseData = await response.json(); 
      if (responseData.code === 200 && responseData._data) {
        try {
          let decrypted: any;
          if(typeof responseData._data =="string"){
            decrypted  = decrypt(responseData._data)
            output = JSON.parse(decrypted);
          }
          else
          output = responseData._data;
          cacheRegistry.set(requestKey, { timestamp: Date.now(), data: output });
          requestRegistry.delete(requestKey);
          break;
        }
        catch (error) {
          console.error("Decryption error:", error);
          output = responseData._data;
          cacheRegistry.set(requestKey, { timestamp: Date.now(), data: output });
          requestRegistry.delete(requestKey);
          break;
        }
      }
      else if(responseData.code==401) {
        const url: any = process.env.NEXT_PUBLIC_LOGIN_PAGE;
        Cookies.remove('dtsession');
        if(process.env.NEXT_PUBLIC_ENV=="PRD")
        window.location.href = url;
        else{ 
          errorMessage("Your session is expired !")
        } 
        return {
          code: responseData.code,
          status:responseData.status,
          data: [],
          _data: responseData ? responseData._data : null,
          sMessage: "Invalid Session!",
        };
      }
      else if (responseData.code != 200 && retries == maxRetries - 1) {
        requestRegistry.delete(requestKey);
        return {
          code: responseData.code,
          status:responseData.status,
          data: [],
          _data: responseData ? responseData._data : null,
          sMessage: responseData?.sMessage || "Uncought error response!",
        };
      }
    }
    catch (error: any) { 
      if (error.name === "AbortError") {
        if (retries === 0) {
          console.warn("Request aborted due to an existing request."); 
        }
      } else {
        console.error("Fetch error:", error); 
      }
      if (retries === maxRetries - 1) {
        requestRegistry.delete(requestKey);
        console.error("Uncought error response!")
      }

    } finally { 
      retries++;
    }
  }
  requestRegistry.delete(requestKey);
  return {
    code: responseData?.code ? responseData.code : 500,
    status:responseData?.status ? responseData.status : false,
    data: output ? output : [],
    _data: responseData ? responseData._data : null,
    sMessage: responseData?.sMessage || sMessage || "Uncought Error!",
  };
}

/**
 * Makes an HTTP GET request with caching, retries, timeout, and optional gzip decompression.
 * Fetches data based on the provided endpoint filter and headers.
 *
 * @param {string} filter - Filter to append to the endpoint gateway URL for specific requests.
 * @param {Header} headers - Request headers including properties like `"Content-Type"`, `"token"`, `"App-Id"`, and more as per the `Header` interface.
 * @param {number} [timeout=20000] - Timeout duration for the request in milliseconds. Defaults to 20 seconds.
 * @param {number} [maxRetries=3] - Maximum number of retry attempts in case of failures. Defaults to 3 retries.
 * @param {number} [cacheDuration=60000] - Duration in milliseconds for caching responses to avoid redundant requests. Defaults to 1 minute.
 * 
 * @returns {Promise<{ status: boolean; data: any; _data: any; sMessage: string }>} - An object with:
 *   - `status`: Indicates if the request was successful.
 *   - `data`: Parsed and optionally decrypted response data.
 *   - `_data`: Original response data, possibly encrypted.
 *   - `sMessage`: Message describing the outcome of the fetch operation.
 * 
 * @throws {Error} - Throws an error if the data cannot be fetched after multiple retries.
 * 
 * @example
 * // Example usage of httpGet with filter, headers, and timeout
 * const headers = {
 *   "Content-Type": "application/json",
 *   "Access-Control-Allow-Origin": "*",
 *   "Accept-Encoding": "gzip",
 *   "token": "your-token",
 *   "App-Id": "app-id",
 *   "App-Forward": "forwarded-value",
 *   "Feature-Id": "feature-id",
 *   "Object-Id": "object-id",
 *   "Privilege-Id": "privilege-id"
 * };
 * const response = await httpGet("/api/data", headers, 15000, 3, 120000);
 * console.log(response.data); // Output: Parsed response data or cached data
 */
export async function httpGet(filter: string, headers: any,cached = false, timeout: number = 20000, maxRetries: number = 3, cacheDuration: number = 60000): Promise<{ status: boolean; data: any; _data: any; sMessage: string }> {
  let output: any = []; 
  const endpointGW = getUrl() + filter;
  const requestKey = generateRequestKey(endpointGW, 'GET', headers);
  const cachedResponse = cached ? cacheRegistry.get(requestKey) : null;
  if (cachedResponse) {
    const { timestamp, data } = cachedResponse;
    if (Date.now() - timestamp < cacheDuration) {
      return {
        status: true,
        data: data,
        _data: null,
        sMessage: "Data retrieved from cache.",
      };
    }
    cacheRegistry.delete(requestKey);
  }
  if (requestRegistry.has(requestKey)) {
    const existingRequest = requestRegistry.get(requestKey)!;
    existingRequest.controller.abort();
  }
  let result = await request("GET", maxRetries, headers, timeout, endpointGW, requestKey);
  return result;
}
/**
 * Makes an HTTP POST request with retry logic, timeout, optional gzip compression, and duplicate prevention.
 * If there is an existing incomplete POST request with the same key, the function rejects the new request.
 *
 * @param {Header} headers - Request headers adhering to the `Header` interface.
 * @param {Payload} payload - Data to be sent in the request body, structured according to the `Payload` interface.
 * @param {number} [timeout=30000] - Timeout duration for the request in milliseconds. Defaults to 30 seconds.
 * @param {string} [filter=""] - Optional endpoint filter to append to the gateway URL.
 * @param {boolean} [useZlib=true] - Flag to indicate if the payload should be gzip-compressed.
 * @param {number} [maxRetries=3] - Maximum number of retry attempts for the request. Defaults to 3.
 *
 * @returns {Promise<{ status: boolean; data: any; _data: any; sMessage: string }>} - A Promise that resolves with an object containing:
 *   - `status`: Boolean indicating if the request was successful.
 *   - `data`: Parsed and optionally decrypted response data.
 *   - `_data`: Original response data, possibly encrypted.
 *   - `sMessage`: Message describing the outcome of the request.
 *
 * @throws {Error} - Throws an error if the request fails after the specified number of retries.
 */
export async function httpPost(filter: any="", header?: any, payload?: any) {
  let responseData: any;
  let endpointGW = getUrl() + filter;
  let headerset = setheader(header);
  try {
    const options = {
      method: "POST",
      headers: headerset,
      body: JSON.stringify({
        _data: encrypt(JSON.stringify(payload)),
      }),
    };
    const response = await fetch(endpointGW, options);
    responseData = await response.json();
    if (responseData.code == 302) {
      const url: any = process.env.NEXT_PUBLIC_LOGIN_PAGE;
      if (process.env.NEXT_PUBLIC_ENV == "PRD")
        window.location.href = url; // Replace with the target URL 
    }
    return dtres(responseData);
  } catch (error) {
    return errordecrypt(error, responseData);
  }
}
/**
 * Makes an HTTP PUT request with retry logic, timeout, optional gzip compression, and error handling for missing 'where' parameters.
 * If there is an existing incomplete PUT request with the same key, the function rejects the new request.
 *
 * @param {string} [filter=""] - Optional endpoint filter to append to the gateway URL.
 * @param {Header} headers - Request headers adhering to the `Header` interface.
 * @param {Payload} payload - Payload data to be sent in the request. Must include at least one item with a 'where' property.
 * @param {number} [timeout=30000] - Timeout duration for the request in milliseconds. Defaults to 30 seconds.
 * @param {boolean} [useZlib=true] - Flag to indicate if the payload should be gzip-compressed.
 * @param {number} [maxRetries=3] - Maximum number of retry attempts for the request. Defaults to 3.
 *
 * @returns {Promise<{ status: boolean; data: any; _data: any; sMessage: string }>} - A Promise that resolves with an object containing:
 *   - `status`: Boolean indicating if the request was successful.
 *   - `data`: Parsed and optionally decrypted response data.
 *   - `_data`: Original response data, possibly encrypted.
 *   - `sMessage`: Message describing the outcome of the request.
 *
 * @throws {Error} - Throws an error if the payload does not contain any item with a 'where' property.
 */
export async function httpPut(headers: HeaderProps, payload: PayloadProps,
  timeout: number = 30000, filter: string = "", useZlib: boolean = true, maxRetries: number = 3):
  Promise<{ status: boolean; data: any; _data: any; sMessage: string }> {
  const endpointGW = getUrl() + filter;
  if (!payload.items.filter((item: Record<string, any>) => item.where).length) {
    return Promise.reject(new Error("Parameter 'where' required to update the data!"));
  }
  if (payload.items.length != payload.totalItems) {
    return Promise.reject(new Error("Parameter 'where' required to update the data!"));
  }
  const bodyData = JSON.stringify({ _data: encrypt(JSON.stringify(payload)) });
  const body = useZlib ? await promisify(zlib.gzip)(Buffer.from(bodyData)) : Buffer.from(bodyData);
  const requestKey = generateRequestKey(endpointGW, 'PUT', headers, payload);
  if (requestRegistry.has(requestKey)) {
    return Promise.reject(new Error("A similar request is already in progress."));
  }
  let result = await request("PUT", maxRetries, headers, timeout, endpointGW, requestKey, body);
  return result;
}
/**
 * Makes an HTTP DELETE request with retry logic and optional cache management.
 * If there is an existing incomplete DELETE request with the same key, the function aborts the existing request.
 *
 * @param {string} filter - Optional endpoint filter to append to the gateway URL.
 * @param {HeaderProps} headers - Request headers as per the `Header` interface.
 * @param {number} [timeout=20000] - Timeout duration for the request in milliseconds. Defaults to 20 seconds.
 * @param {number} [maxRetries=3] - Maximum number of retry attempts for the request. Defaults to 3.
 *
 * @returns {Promise<{ status: boolean; data: any; _data: any; sMessage: string }>} - A Promise that resolves with an object containing:
 *   - `status`: Boolean indicating if the request was successful.
 *   - `data`: Parsed and optionally decrypted response data.
 *   - `_data`: Original response data, guaranteed to be present or null.
 *   - `sMessage`: Message describing the outcome of the request.
 *
 * @throws {Error} - Throws an error if the request fails after the specified number of retries.
 */
export async function httpDelete(
  filter: string,
  headers: HeaderProps,
  timeout: number = 20000,
  maxRetries: number = 3
): Promise<{ status: boolean; data: any; _data: any; sMessage: string }> { 
  const endpointGW = getUrl() + filter; 
  const requestKey = generateRequestKey(endpointGW, 'DELETE', headers);
  if (requestRegistry.has(requestKey)) {
    const existingRequest = requestRegistry.get(requestKey)!;
    existingRequest.controller.abort();
  }
  let result = await request("DELETE", maxRetries, headers, timeout, endpointGW, requestKey);
  return result;
}


/**
 * Makes an HTTP POST request to upload files along with the provided payload.
 * If no files are provided, the function throws an error.
 * It checks for existing requests to prevent duplicates and handles multipart form data.
 *
 * @param {HeaderProps} headers - Request headers as per the `Header` interface.
 * @param {PayloadProps} payload - Payload containing data to be sent with the file.
 * @param {File | File[]} file - The file or an array of files to be uploaded.
 * @param {number} [timeout=30000] - Timeout duration for the request in milliseconds. Defaults to 30 seconds.
 * @param {number} [maxRetries=3] - Maximum number of retry attempts for the request. Defaults to 3.
 * @param {boolean} [useZlib=true] - Whether to compress the payload with zlib. Defaults to true.
 *
 * @returns {Promise<{ status: boolean; data: any; _data: any; sMessage: string }>} - A Promise that resolves with an object containing:
 *   - `status`: Boolean indicating if the request was successful.
 *   - `data`: Parsed and optionally decrypted response data.
 *   - `_data`: Original response data from the server.
 *   - `sMessage`: Message describing the outcome of the request.
 *
 * @throws {Error} - Throws an error if no file(s) are provided, 
 *                   if a similar request is already in progress, 
 *                   or if the request fails due to timeout or other errors.
 */

export async function httpPostFile(header?: any, payload?: any, file?: any) {
  let responseData: any;
  let endpointGW: any = getUrl();
  let headerset: any = setheader(header);
  try { 
    
    payload = {
      ...payload,
      files: [{ data: await getBase64(file),fileName:file.name }]
    };
    const bodyData = JSON.stringify({ _data: encrypt(JSON.stringify(payload)) }); 
    const options = {
      method: "POST",
      headers: headerset,
      body: Buffer.from(bodyData),
    };
    const response = await fetch(
      endpointGW.substring(0, endpointGW.length - 1),
      options
    );
    responseData = await response.json();
    if (responseData.code == 302) {
      const url: any = process.env.NEXT_PUBLIC_LOGIN_PAGE;
      if (process.env.NEXT_PUBLIC_ENV == "PRD")
        window.location.href = url; // Replace with the target URL 
    } 
    // Handle the response data
    return dtres(responseData);
  } catch (error) {
    // Handle any errors
    return errordecrypt(error, responseData);
  }
}

export const downloadFile = async (buffer: any, fileName: any) => {
    const uint8Array = new Uint8Array(buffer);
    const blob = new Blob([uint8Array], { type: 'application/octet-stream' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
}

export const fileDownload = async (headers: any, path:string, filename:string) => {
    const response:any = await httpPost(extractFilter({select:"*"}),headers, {
        totalItems: 1,
        items: [{
            path: path + "/" + filename
        }]
    })

    console.log('response : ', response)
    if (response.code == 200) {
    await downloadFile(response.data[0].data.data, filename);
    }
}


/**
 * Makes an HTTP PUT File request to update data along with the provided payload.
 * It checks for existing requests to prevent duplicates and handles the payload with optional zlib compression.
 *
 * @param {HeaderProps} headers - Request headers as per the `Header` interface.
 * @param {PayloadProps} payload - Payload containing data to be sent.
 * @param {string} [filter=""] - Optional filter to append to the endpoint URL.
 * @param {number} [timeout=30000] - Timeout duration for the request in milliseconds. Defaults to 30 seconds.
 * @param {number} [maxRetries=3] - Maximum number of retry attempts for the request. Defaults to 3.
 * @param {boolean} [useZlib=true] - Whether to compress the payload with zlib. Defaults to true.
 *
 * @returns {Promise<{ status: boolean; data: any; _data: any; sMessage: string }>} - A Promise that resolves with an object containing:
 *   - `status`: Boolean indicating if the request was successful.
 *   - `data`: Parsed and optionally decrypted response data.
 *   - `_data`: Original response data from the server.
 *   - `sMessage`: Message describing the outcome of the request.
 *
 * @throws {Error} - Throws an error if a similar request is already in progress,
 *                   or if the request fails due to timeout or other errors.
 */
export async function httpPutFile(
  headers: HeaderProps,
  payload: PayloadProps,
  timeout: number = 30000,
  maxRetries: number = 3,
  useZlib: boolean = true,
  filter: string = ""
): Promise<{ status: boolean; data: any; _data: any; sMessage: string }> {
  const endpointGW = getUrl() + filter;
  if (payload.items.length !== payload.totalItems) {
    return Promise.reject(new Error("Your items do not match the total items!"));
  }
  if (payload.items.length != payload.totalItems) {
    return Promise.reject(new Error("Parameter 'where' required to update the data!"));
  }
  const requestKey = generateRequestKey(endpointGW, 'PUT', headers, payload);
  if (requestRegistry.has(requestKey)) {
    return Promise.reject(new Error("A similar request is already in progress."));
  }
  let retries = 0;
  while (retries < maxRetries) {
    const controller = new AbortController();
    const signal = controller.signal;

    try {
      const payloadData = JSON.stringify(encrypt(JSON.stringify(payload)));
      const bodyData = useZlib ? await promisify(zlib.gzip)(Buffer.from(payloadData)) : Buffer.from(payloadData);
      const blobData = bufferToBlob(bodyData); // Convert Buffer to Blob
      const options: RequestInit = {
        ...defaultOptions,
        method: "PUT",
        headers: headers as unknown as Record<string, string>,
        body: blobData,
        signal,
      };
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      // requestRegistry.set(requestKey, { controller, promise: fetchWithTimeout(endpointGW, options, timeout) });
      const response = await fetch(endpointGW, options); ;
      clearTimeout(timeoutId);
      const responseData = await response.json();
      if (response.ok && responseData.code === 200 && responseData._data) {
        let output: any;
        try {
          const decrypted = decrypt(responseData._data);
          output = JSON.parse(decrypted);
        } catch (error) {
          console.error("Decryption error:", error);
          output = responseData._data;
        }
        return {
          status: true,
          data: output,
          _data: responseData._data,
          sMessage: responseData.sMessage || "Request successful!",
        };
      } else {
        return {
          status: false,
          data: responseData._data || [],
          _data: responseData._data || [],
          sMessage: responseData.sMessage || "Error fetching data!",
        };
      }
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.warn("Request aborted due to timeout.");
      } else {
        console.error("Fetch error:", error.message);
      }
      if (retries === maxRetries - 1) {
        requestRegistry.delete(requestKey);
        throw new Error("Failed to update data after multiple attempts.");
      }
    } finally {
      retries++;
    }
  }
  requestRegistry.delete(requestKey); // Remove request from registry after completion
  return {
    status: false,
    data: {},
    _data: {},
    sMessage: "Request failed after multiple retries.",
  };
}



/**
 * Constructs a query string based on the provided filter object.
 *
 * @param {Record<string,any>} filter - The filter object containing query parameters.
 * If undefined, an empty string will be returned.
 *
 * @returns {string} The constructed query string, or an empty string if no filter is provided.
 */
export function extractFilter(filter: Record<string, any>): string {
  if (filter) {
    let result = `${filter.select ? "" : "select=*"} ${filter.iStatus ? "" : "&iStatus=1"}`;
    result += Object.entries(filter)
      .map(([key, value]) => {
        if (value !== undefined) {
          return `&${key}=${typeof value === "object" && !Array.isArray(value)
            ? Array.isArray(value.value)
              ? value.value.join(',')
              : value.value
            : Array.isArray(value)
              ? value.map((item) => item.value).join(',')
              : value
            }`;
        }
        return "";
      })
      .join("");
    return result;
  } else {
    return ""; // Return an empty string if no filter is provided
  }
}


/**
 * Asynchronously fetches options based on the input value and configuration with caching.
 *
 * @param {string} search - The input value to search for.
 * @param {fetchLabelConfigProps} config - Configuration object for the request.
 * @param {UserProps} user - User data containing relevant identifiers.
 * @param {string} [select="*"] - The fields to select in the query (default is all fields).
 * @param {boolean} [reqPlant=true] - Indicates whether to require plant ID in the query (default is true).
 * @returns {Promise<any[]>} A promise that resolves to an array of options.
 */
export const fetchLabel = async (search: string, config: FetchLabelConfigProps, user: UserProps): Promise<any[]> => {
  const cacheKey = `${search}-${JSON.stringify(config)}`;
  const cached = cache[cacheKey]; 
  // Check if there's valid cached data
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data; // Return cached data if valid
  }
  try {
    if (config) {
      const plantID = config && config?.filter?.includes("iPlantID") ? "" : "&iPlantID=" + user.hierarchy.iPlantID;
      const select = config && config?.filter && Array.isArray(config.filter) && config?.filter?.find((item:any)=> item?.includes("select")) ? "" :
      config?.filter?.includes("select") ? "" : "&select=*"; 
      let query: any = {
        isActive: '1',
        iStatus: '1',
        search: search,
        page: '1',
        rows: config?.rows || '10',
        order:  `${config?.value} ASC`,
      };
      if (config?.paginationOff) {
        delete query.page;
        delete query.rows;
      }
      if(config && config?.filter && Array.isArray(config.filter) && config?.filter?.find((item:any)=> item?.includes("order"))){
        delete query.order;
      }
      const queryParams = new URLSearchParams(query).toString();
      const result: any = await httpGet(queryParams+select + plantID + (typeof config?.filter == "string" ? config.filter : Array.isArray(config.filter) ? config.filter.join("") :  ""), config?.headers);
      const res = result?.data?.data?.map((item: any) => ({ ...item, label: item[config?.label], value: item[config?.value], })) || [];
      if (config?.sort) {
        res.sort((a: any, b: any) => a.label?.localeCompare(b.label));
      }
      // Store the result in the cache
      cache[cacheKey] = {
        timestamp: Date.now(),
        data: res,
      };
      return res;
    }
    else {
      throw new Error("Required Config Parameter")
    }
  } catch (error) {
    console.error('Error fetching options:', error);
    return [];
  }
};
export function getBase64(file:File) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

export function getUnID(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0"); // 01-12
  const day = String(now.getDate()).padStart(2, "0");        // 01-31
  const hour = String(now.getHours()).padStart(2, "0");      // 00-23
  const minute = String(now.getMinutes()).padStart(2, "0");  // 00-59
  const second = String(now.getSeconds()).padStart(2, "0");  // 00-59

  return `${year}${month}${day}${hour}${minute}${second}`;
}
