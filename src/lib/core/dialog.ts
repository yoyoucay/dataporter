/**
 * Displays a dialog with customizable options.
 *
 * @param {Object} input - The input options for the dialog.
 * @param {string} input.title - The title of the dialog.
 * @param {string} input.message - The message to be displayed.
 * @param {string} input.type - The type of dialog ("Warning", "Error", etc.).
 * @param {string} input.icon - Optional custom icon class.
 * @param {string} input.confirmText - Text for the confirm button.
 * @param {string} input.cancelText - Text for the cancel button.
 * @param {boolean} input.showCancel - Flag to show the cancel button.
 * @param {boolean} input.showDenny - Flag to show the deny button.
 * @param {string} input.denyText - Text for the deny button.
 * @returns {Promise<Object>} - A promise that resolves with the user's choice.
 */
export function showDialog(input: any, autoClosed?: any): Promise<any> {
  return new Promise((resolve) => {
    const dialogHTML = `
          <dialog class="dtMessage message   rounded-lg w-[18em]  md:min-w-[32em] min-h-[5em]  " style="Montserrat, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", Helvetica, Arial, sans-serif">
              <div class="flex flex-col justify-between items-stretch p-2 h-full">
                  <div style="font-size:80px;" class="w-full ${getDialogTextColor(input)} text-center py-5">
                      <i class="bi ${getDialogIcon(input)}"></i>
                  </div>
                   <div class="text-center  text-md md:text-[1.875em] font-bold md:font-[600]" style="color:hsl(0,0%,33%) ;font-family: sans-serif;" class="w-full   text-center">
                   ${input.title}
                  </div>
                  <div class="text-center mt-3  text-xs md:text-lg font-normal md:font-[600]" style="color:hsl(0,0%,33%);min-width:200px; max-width:500px;font-family:monospace;">
                      ${input.message}
                  </div>
                  <div class="w-full text-center   p-2 pb-3 py-5">
                    
                      ${input.showCancel
        ? createButtonHTML(
          input.cancelText || "Cancel",
          "btn-canceldt",
          "bg-orange-600 hover:bg-orange-400"
        )
        : ""
      }
                      ${input.showDenny
        ? createButtonHTML(
          input.denyText || "Deny",
          "btn-denydt",
          "border-tese-base hover:border-tese-hover"
        )
        : ""
      }
        <button class="btn-confirmdt md:p-2 md:px-5 p-1 px-2 text-lg min-w-[50px] md:text-auto  text-white  rounded bg-tese-base hover:bg-tese-hover ">
                          ${input.confirmText || "OK"}
                      </button>
                  </div>
              </div>
          </dialog>
      `;
    let dialogs: any = document.querySelectorAll(".dtMessage");
    if (dialogs && dialogs.length > 0) {
      dialogs.forEach((dialog: any) => {
        dialog.remove();
      });
    }
    document.body.insertAdjacentHTML("beforeend", dialogHTML);
    const dialog: any = document.querySelector(".dtMessage");
    dialog.showModal();
    dialog.addEventListener("keydown", handleEscapeKey);
    setupDialogButtons(dialog, resolve, input);
    if (autoClosed) {
      const timer = setTimeout(() => {
        dialog.close();       
        dialog.remove();     
      }, 1000); 
      dialog.addEventListener("close", () => clearTimeout(timer));
    }
  });
}

/**
 * Handles the escape key event for the dialog.
 *
 * @param {KeyboardEvent} event - The keyboard event.
 */
function handleEscapeKey(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    event.preventDefault();
  }
}

/**
 * Sets up button event listeners for the dialog.
 *
 * @param {HTMLDialogElement} dialog - The dialog element.
 * @param {Function} resolve - The promise resolve function.
 * @param {Object} input - The input options for the dialog.
 */
function setupDialogButtons(
  dialog: HTMLDialogElement,
  resolve: Function,
  input: any
): void {
  const confirmBtn: any = dialog.querySelector(".btn-confirmdt");
  confirmBtn.addEventListener("click", () => {
    dialog.remove();
    resolve({ isConfirmed: true, isDenied: false, isCancelled: false });
  });

  if (input.showDenny) {
    const denyBtn: any = dialog.querySelector(".btn-denydt");
    denyBtn.addEventListener("click", () => {
      dialog.remove();
      resolve({ isConfirmed: false, isDenied: true, isCancelled: false });
    });
  }

  if (input.showCancel) {
    const cancelBtn: any = dialog.querySelector(".btn-canceldt");
    cancelBtn.addEventListener("click", () => {
      dialog.remove();
      resolve({ isConfirmed: false, isDenied: false, isCancelled: true });
    });
  }
}

/**
 * Returns the appropriate icon class based on input type.
 *
 * @param {Object} input - The input options.
 * @returns {string} - The icon class name.
 */
function getDialogIcon(input: any): string {
  return (
    input.icon ||
    (input.type === "Warning"
      ? "bi-exclamation-circle"
      : input.type === "Error"
        ? "bi-x-circle"
        : "bi-check-circle")
  );
}

/**
 * Returns the appropriate text color class based on input type.
 *
 * @param {Object} input - The input options.
 * @returns {string} - The text color class.
 */
function getDialogTextColor(input: any): string {
  return input.type === "Warning"
    ? "text-tese-warning"
    : input.type === "Error"
      ? "text-tese-error"
      : "text-tese-success";
}

/**
 * Creates button HTML for the dialog.
 *
 * @param {string} text - The button text.
 * @param {string} className - The button class.
 * @param {string} additionalClasses - Additional button classes.
 * @returns {string} - The button HTML.
 */
function createButtonHTML(
  text: string,
  className: string,
  additionalClasses: string
): string {
  return `<button class="${className} text-white   ${additionalClasses}  md:p-2 md:px-5 p-1 px-2 text-lg min-w-[50px] md:text-auto  text-white rounded  font-bold">
              ${text || "Button"}
          </button>`;
}

/**
 * Manages the state of a modal.
 *
 * @param {string} modalName - The ID of the modal to manage.
 * @param {number} state - The state to set (1 for open, others for close).
 */
export const ModalState = (modalName: string | undefined, state: number) => {
  if (modalName) {
    const modal: any = document.getElementById(modalName);
    if (state === 1) {
      modal?.showModal();
      modal?.addEventListener("keydown", handleEscapeKey);
    } else {
      modal?.close();
    }
  } else {
    console.log("Please input modal name!");
  }
};

/**
 * Reads data from an item, returning an empty string if undefined.
 *
 * @param {any} item - The item to read data from.
 * @returns {string} - The data or an empty string.
 */
export function ReadData(item: any): string {
  return item ? item : "";
}

/**
 * Opens a dialog using a reference.
 *
 * @param {Object} dialogRef - The reference to the dialog.
 */
export const openDialog = (dialogRef: any) => {
  if (dialogRef.current) {
    dialogRef.current.showModal();
  }
};

/**
 * Closes a dialog using a reference.
 *
 * @param {Object} dialogRef - The reference to the dialog.
 */
export const closeDialog = (dialogRef: any) => {
  if (dialogRef.current) {
    dialogRef.current.close();
  }
};


export const errorMessage = (message: any) => {
  return showDialog({
    title: "Error Message",
    type: "Error",
    message: message,
  })
}
export const errorMessageFocus = (message: any) => {
  return showDialog({
    title: "Error Message",
    type: "Error",
    message: message,
  }).then((result) => {
    const scan: any = document.querySelector(".input-scan");
    scan.focus();
  });
}