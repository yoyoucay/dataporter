import { PayloadProps } from "../../interface/base";
import { HeaderProps } from "../../interface/context";
import { showDialog } from "../core/dialog";
import { httpDelete, httpGet, httpPost, httpPostFile, httpPut } from "./base";
import { CreateInsert, CreatePayload } from "./payload";

/**
 * Displays a warning dialog to the user and, upon confirmation, performs a specified action.
 *
 * @param {string} message - Custom warning message to display.
 * @param {string} defaultMessage - Default warning message if `message` is not provided.
 * @param {() => Promise<any>} fnAction - Asynchronous function to execute upon confirmation.
 * @returns {Promise<any | null>} - Returns the result of `fnAction` if confirmed, otherwise `null`.
 */
export const secureRequest = async (message: string | undefined,defaultMessage: string,
  fnAction: () => Promise<any>): Promise<any | null> => {
  showDialog({
    title: "Warning Message",
    type: "Warning",
    showCancel: true,
    message: message || defaultMessage,
  }).then((result:any)=>{
    if (result.isConfirmed) {
      return  fnAction();
    }
    else
    return null;
  });
};
/**
 * Validates an API response and sets the output or displays a message based on the result.
 *
 * @param {any} result - The API response to validate.
 * @param {{ info?: string; error?: string }} message - Custom messages for info and error scenarios.
 * @param {(data: any) => void} setOutput - Function to handle valid data (could be a setter or state updater).
 * @param {boolean} [flgBlankData=false] - Flag to display an info message if data is empty.
 * @returns {any} - Returns the result object.
 */
export const resValidation = (result: any,message: { info?: string; error?: string },
  setOutput: (data: any) => void,flgBlankData: boolean = false): any => {
  const isSuccessful = result.data?.code === 200 || result.code === 200 || result.status;

  if (isSuccessful) {
    const dataContent = result.data?.data || result.data; 
    if (dataContent?.length > 0) {
      setOutput(dataContent);
    } else if (flgBlankData) {
      showDialog({
        title: "Info Message",
        type: "Info",
        message: message?.info || result.data?.sMessage || result.sMessage,
      });
      setOutput(undefined)
    }else {
      setOutput(undefined)
    }
  } else {
    showDialog({
      title: "Error Message",
      type: "Error",
      message: message?.error || result.data?.sMessage || result.sMessage,
    });
    setOutput(undefined)
  }
  return result;
};

/**
 * Displays a notification based on the API response status.
 *
 * @param {any} result - The API response to validate and notify.
 * @returns {any} - Returns the original result object.
 */
export const resNotification = (result: any,onConfirmed:any=undefined,autoClosed?:any): any => { 
  const isSuccessful =  result?.status && result.code==200 ? true : false;
  const message = result?.data?.sMessage || result?.sMessage;
  showDialog({
    title: isSuccessful ? "Success Message" : "Error Message",
    type: isSuccessful ? "Success" : "Error",
    message: message,
  },autoClosed).then((res:any)=>{ 
    if(res.isConfirmed){
      if(onConfirmed!=undefined) {
        onConfirmed(result)
      }
    }
  });
  if(autoClosed){
      if(onConfirmed!=undefined) {
        onConfirmed(result)
      }
    }
  return result;
};

// Hook Management Start
/**
 * Function to perform an HTTP GET request with options for secure mode, optional state control, and response validation.
 *
 * @param {string} filter - Optional filter to be appended to the endpoint.
 * @param {HeaderProps} header - Custom headers for the request.
 * @param {(data: any) => void} setData - Function to set data after the request completes.
 * @param {(isLoading: boolean) => void} [stateControl] - Optional function to control loading state.
 * @param {boolean} [isSecure=false] - If true, displays a confirmation dialog before the request.
 * @param {any} [message] - Optional message for success/error dialog content.
 * @param {boolean} [blank=true] - Flag to determine blank data handling.
 * @returns {Promise<any>} - A promise that resolves to the output or null if the request was cancelled.
 */
export const httpGetHook = async (filter: string,header: HeaderProps,
  setData: (data: any) => void,stateControl?: (isLoading: boolean) => void,
  isSecure: boolean = false,  message?: any,  blank: boolean = true): Promise<any> => {
  if (stateControl) stateControl(true);
  const requestAction = async () => {
    try {
      const result = await httpGet(filter, header);
      const output = resValidation(result, message, setData, blank);
      return output;
    } catch (error) {
      console.error("Error in httpGetHook:", error);
      showDialog({
        title: "Error Message",
        type: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
      return null;
    } finally {
      if (stateControl) stateControl(false);
    }
  };
  return isSecure
    ? await secureRequest(
      message?.warning,
      "Are you sure you want to proceed?",
      requestAction
    )
    : await requestAction();
};

/**
 * Function to perform an HTTP DELETE request with options for secure mode, optional state control, and response validation.
 *
 * @param {string} filter - Optional filter to be appended to the endpoint.
 * @param {HeaderProps} header - Custom headers for the request.
 * @param {(data: any) => void} setData - Function to set data after the request completes.
 * @param {(isLoading: boolean) => void} [stateControl] - Optional function to control loading state.
 * @param {boolean} [isSecure=false] - If true, displays a confirmation dialog before the request.
 * @param {any} [message] - Optional message for success/error dialog content.
 * @param {boolean} [blank=true] - Flag to determine blank data handling.
 * @returns {Promise<any>} - A promise that resolves to the output or null if the request was cancelled.
 */
export const httpDeleteHook = async (filter: string,header: HeaderProps,
  stateControl?: (isLoading: boolean) => void,isSecure: boolean = false,message?: any,onConfirmed?:any,
  autoClosed=false,
  timeout: number = 60000,): Promise<any> => {
  const requestAction = async () => {
    try {
      if (stateControl) stateControl(true);
      const result = await httpDelete(filter, header);
      const output = resNotification(result,onConfirmed,autoClosed); 
      return output;
    } catch (error) {
      console.error("Error in httpGetHook:", error);
      showDialog({
        title: "Error Message",
        type: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
      return null;
    } finally {
      if (stateControl) stateControl(false);
    }
  };
  return isSecure
    ? await secureRequest(
      message?.warning,
      "Are you sure you want to proceed?",
      requestAction
    )
    : await requestAction();
};

/**
 * Function to perform an HTTP POST request with optional secure confirmation and state control.
 *
 * @param {string} filter - Optional filter to be appended to the endpoint.
 * @param {HeaderProps} header - Custom headers for the request.
 * @param { PayloadProps|Record<string,any>} payload - The payload to be sent in the request body.
 * @param {(isLoading: boolean) => void} [stateControl] - Optional function to control loading state.
 * @param {number} [timeout=60000] - Timeout for the request in milliseconds (default is 60 seconds).
 * @param {boolean} [isSecure=false] - If true, displays a confirmation dialog before the request.
 * @param {any} [message] - Optional message for confirmation dialog.
 * @returns {Promise<any>} - A promise that resolves to the result of the notification or null if cancelled.
 */
export const httpPostHook = async (header:HeaderProps,payload:  PayloadProps|Record<string,any>,
  stateControl?: (isLoading: boolean) => void,isSecure: boolean = false,message?: any,onConfirmed?:any,filter?: string,
  autoClosed=false,
  timeout: number = 60000,): Promise<any> => {
  const isValidPayload = (payload: any): payload is PayloadProps => {
    return (
      Array.isArray(payload.items) &&
      typeof payload.totalItems === "number"
    );
  };
  const normalizedValue = isValidPayload(payload) ? payload : CreateInsert(payload);
  const requestAction = async () => {
    try {
      if (stateControl) stateControl(true);
      const data = await httpPost(header,normalizedValue, timeout,filter); 
      return resNotification(data,onConfirmed,autoClosed);
    } catch (error) {
      console.error("Error in httpPostHook:", error);
      showDialog({
        title: "Error Message",
        type: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
      return null;
    } finally {
      // End loading state if stateControl is provided
      if (stateControl) stateControl(false);
    }
  };
  return isSecure ? await secureRequest(message?.warning,
      "Are you sure you want to proceed?", requestAction):
      await requestAction();
};
/**
 * Function to perform an HTTP POST request with a file upload and optional state control.
 *
 * @param {string} filter - Optional filter to be appended to the endpoint.
 * @param {HeaderProps} header - Custom headers for the request.
 * @param {Payload|any} payload - The payload to be sent in the request body.
 * @param {Array<any>} files - An array of files to be uploaded.
 * @param {(isLoading: boolean) => void} [stateControl] - Optional function to control loading state.
 * @param {number} [timeout=120000] - Timeout for the request in milliseconds (default is 120 seconds).
 * @param {boolean} [isSecure=false] - If true, displays a confirmation dialog before the request.
 * @param {any} [message] - Optional message for confirmation dialog.
 * @returns {Promise<any>} - A promise that resolves to the result of the notification or null if cancelled.
 */
export const httpPostHookFile = async (header:HeaderProps,payload: PayloadProps|Record<string,any>,
  files: Array<any>,  stateControl?: (isLoading: boolean) => void,
  isSecure: boolean = false,  message?: any, 
  onConfirmed?:any,
  filter?: string,
  autoClosed=false, 
  timeout: number = 120000): Promise<any> => {
  if (stateControl) stateControl(true);
  const isValidPayload = (payload: any): payload is PayloadProps => {
    return (
      Array.isArray(payload.items) &&
      typeof payload.totalItems === "number" &&
      payload.items.every((item: any) => typeof item.where === "object" && !Array.isArray(item.where))
    );
  };
  const normalizedValue = isValidPayload(payload) ? payload : CreatePayload(payload);
  const requestAction = async () => {
    try {
      const fileArray = files.map((item: any) => item.file); // Extract files from the input
      const data = await httpPostFile(header, normalizedValue, fileArray, timeout,3,true,filter);
      return resNotification(data,onConfirmed,autoClosed);
    } catch (error) {
      console.error("Error in httpPostHookFile:", error);
      showDialog({
        title: "Error Message",
        type: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
      return null;
    } finally {
      if (stateControl) stateControl(false);
    }
  };
  return isSecure ? await secureRequest(
      message?.warning,"Are you sure you want to proceed with the file upload?",
      requestAction ): await requestAction();
};

/**
 * Function to perform an HTTP PUT request with optional secure confirmation and state control.
 *
 * @param {any} filter - Optional filter to be appended to the endpoint.
 * @param {HeaderProps} header - Custom headers for the request.
 * @param {Record<string,any>|PayloadProps} payload - The payload to be sent in the request body.
 * @param {(isLoading: boolean) => void} stateControl - Function to control loading state.
 * @param {string} [confirmMessage="Are you sure you want to delete this data!"] - Confirmation message.
 * @param {number} [timeout=60000] - Timeout for the request in milliseconds (default is 60 seconds).
 * @returns {Promise<any>} - A promise that resolves to the result of the request.
 */
export const httpPutHook = async (header: HeaderProps,payload: Record<string,any>|PayloadProps,
  stateControl: (isLoading: boolean) => void,confirmMessage: string = "Are you sure you want to update this data!",
  onConfirmed:any,
  filter?: any,  
  autoClosed=false,
  timeout: number = 60000): Promise<any> => { 
  const isValidPayload = (payload: any): payload is PayloadProps => {
    return (
      Array.isArray(payload.items) &&
      typeof payload.totalItems === "number" &&
      payload.items.every((item: any) => typeof item.where === "object" && !Array.isArray(item.where))
    );
  };
  const normalizedValue = isValidPayload(payload) ? payload : CreatePayload(payload);
  const action = async () => {
    if (stateControl) stateControl(true);
    try {
      const response = await httpPut( header, normalizedValue, timeout,filter);
      return resNotification(response,onConfirmed,autoClosed);
    } catch (error) {
      console.error("Error in httpPutHook:", error);
      showDialog({
        title: "Error Message",
        type: "Error",
        message: "An unexpected error occurred. Please try again.",
      });
      return null;
    } finally {
      if (stateControl) stateControl(false);
    }
  };
  return await secureRequest(confirmMessage, "Do you want to proceed with the update?", action);
};
/**
 * Retrieves data from an HTTP GET request and maps it to a specified format for labeling.
 *
 * This function uses the `httpGet` function to fetch data based on the provided filter and header.
 * It maps the retrieved data to include `value` and `label` properties based on the provided mapping configuration.
 *
 * @param {string} filter - The filter criteria used for the GET request to specify query parameters.
 * @param {HeaderProps} header - The headers to be included in the HTTP GET request.
 * @param {Record<string, any>} map - An object containing the mapping configuration, specifically:
 *   - `key`: The property name to be used for the `value` field in the output.
 *   - `value`: The property name to be used for the `label` field in the output.
 * @param {React.Dispatch<React.SetStateAction<any>>} setData - A callback function to set the transformed data after retrieval.
 * @param {number} [timeout=30000] - The timeout duration for the GET request in milliseconds. Defaults to 30 seconds.
 *
 * @returns {Promise<void>} - Returns a promise that resolves when the data has been successfully fetched and transformed.
 *
 * @example
 * const filter = 'status=active';
 * const header = { Authorization: 'Bearer token' };
 * const map = { key: 'id', value: 'name' };
 * const setData = (data) => console.log(data);
 *
 * httpGetLabel(filter, header, map, setData)
 *   .then(() => console.log('Data retrieved and transformed.'));
 */
export const httpGetLabel = (
  filter: string,
  header: HeaderProps,
  map: Record<string, any>,
  setData: React.Dispatch<React.SetStateAction<any>>,
  timeout: number = 30000,
) => {
  httpGet(filter, header,false ,timeout).then((result: any) => {
    const output = result.data.data
      ? result.data.data.map((item: any) => ({
          ...item,
          value: item[map.key],
          label: item[map.value],
        }))
      : result.data.map((item: any) => ({
          ...item,
          value: item[map.key],
          label: item[map.value],
        }));
    setData(output);
  });
};

// Flat Request Started
/**
 * Function to perform an HTTP GET request with error handling and dialog display.
 *
 * @param {string} filter - Optional filter to be appended to the endpoint.
 * @param {HeaderProps} header - Custom headers for the request.
 * @returns {Promise<any | undefined>} - A promise that resolves to the data if successful, or shows an error dialog.
 */
export const httpGetFlat = async (filter: string,header: HeaderProps,cached=false): Promise<any | undefined> => {
  try {
    const result: any = await httpGet(filter, header,cached); 
    const output = result.data;
    if (result?.code === 200 || result?.status) {
      return output;
    } else {
      showDialog({
        title: "Error Message",
        type: "Error",
        message: output?.sMessage || "An error occurred while fetching data.",
      });
      return {code:500,status:false,data:[]}
    }
  } catch (error) {
    console.error("Error during httpGetFlat:", error);
    showDialog({
      title: "Error Message",
      type: "Error",
      message: "An unexpected error occurred. Please try again.",
    });
    return {code:500,status:false,data:[]}
  }
};
/**
 * Handles an HTTP POST request with state control and standardized dialog display for success/error messages.
 *
 * @param {HeaderProps} header - Custom headers for the request.
 * @param {Record<string, any>|PayloadProps} payload - The payload to be sent in the request body.
 * @param {(isLoading: boolean) => void} stateControl - Function to control loading state.
 * @param {number} [timeout=120000] - Timeout for the request in milliseconds (default is 120 seconds).
 * @param {string} [filter] - Optional filter to be appended to the endpoint.
 * @param {boolean} [useZlib=false] - Whether to use Zlib compression.
 * @returns {Promise<void>} - A promise that resolves when the request is complete.
 */
export const httpPostFlat = async (header: HeaderProps,
  payload: PayloadProps| Record<string, any>,stateControl: (isLoading: boolean) => void,
  onConfirmed?:any,
  filter?: string,
  autoClosed=false,
  timeout: number = 120000,  useZlib: boolean = false): Promise<void> => {
  stateControl(true);
  try {
    const isValidPayload = (payload: any): payload is PayloadProps => {
      return (
        Array.isArray(payload.items) &&
        typeof payload.totalItems === "number" &&
        payload.items.every((item: any) => typeof item.where === "object" && !Array.isArray(item.where))
      );
    };
    const normalizedValue = isValidPayload(payload) ? payload : CreateInsert(payload);
    const element = await httpPost( header, normalizedValue, timeout,filter || "", useZlib);
    resNotification(element,onConfirmed,autoClosed); // Calls resNotification to display success or error message
  } catch (error) {
    console.error("Error during httpPostFlat:", error);
    resNotification({ status: false, sMessage: "An unexpected error occurred. Please try again." },onConfirmed);
  } finally {
    stateControl(false);
  }
};

/**
 * Handles an HTTP PUT request with state control and standardized dialog display for success/error messages.
 *
 * @param {HeaderProps>} header - Custom headers for the request.
 * @param {PayloadProps|Record<string, any>} payload - The payload to be sent in the request body.
 * @param {(isLoading: boolean) => void} stateControl - Function to control loading state.
 * @param {number} [timeout=120000] - Timeout for the request in milliseconds (default is 120 seconds).
 * @param {string} [filter] - Optional filter to be appended to the endpoint.
 * @param {boolean} [useZlib=false] - Whether to use Zlib compression.
 * @returns {Promise<void>} - A promise that resolves when the request is complete.
 */
export const httpPutFlat = async (
  header: HeaderProps,payload: PayloadProps|Record<string, any>,
  stateControl: (isLoading: boolean) => void,
  onConfirmed?:any,
  filter?: string,  
  autoClosed=false,
  timeout: number = 120000,  useZlib: boolean = false): Promise<void> => {
  stateControl(true);
  try {
    const isValidPayload = (payload: any): payload is PayloadProps => {
      return (
        Array.isArray(payload.items) &&
        typeof payload.totalItems === "number" &&
        payload.items.every((item: any) => typeof item.where === "object" && !Array.isArray(item.where))
      );
    };
    const normalizedValue = isValidPayload(payload) ? payload : CreateInsert(payload);
    const element = await httpPut(header, normalizedValue, timeout,filter || "",  useZlib);
    resNotification(element,onConfirmed,autoClosed); // Calls resNotification to display success or error message
  } catch (error) {
    console.error("Error during httpPutFlat:", error);
    resNotification({ status: false, sMessage: "An unexpected error occurred. Please try again." },onConfirmed);
  } finally {
    stateControl(false);
  }
};

/**
 * Handles an HTTP DELETE request with state control and standardized dialog display for success/error messages.
 *
 * @param {HeaderProps} header - Custom headers for the request.
 * @param {(isLoading: boolean) => void} stateControl - Function to control loading state.
 * @param {number} [timeout=120000] - Timeout for the request in milliseconds (default is 120 seconds).
 * @param {string} [filter] - Optional filter to be appended to the endpoint.
 * @returns {Promise<void>} - A promise that resolves when the request is complete.
 */
export const httpDeleteFlat = async (
  header:HeaderProps,
  stateControl: (isLoading: boolean) => void,
  onConfirmed?:any,
  filter?: string,
  autoClosed=false,
  timeout: number = 120000
): Promise<void> => {
  stateControl(true);
  try {
    const element = await httpDelete(filter || "", header, timeout);
    resNotification(element,onConfirmed,autoClosed); // Calls resNotification to display success or error message
  } catch (error) {
    console.error("Error during httpDeleteFlat:", error);
    resNotification({ status: false, sMessage: "An unexpected error occurred. Please try again." },onConfirmed);
  } finally {
    stateControl(false);
  }
};
