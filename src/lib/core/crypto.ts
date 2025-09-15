import crypto from "crypto";
/**
 * Encrypts a plain text using AES encryption.
 *
 * @param {string} plainText - The text to be encrypted.
 * @returns {string | { Error: any }} - The encrypted text in base64 or an error object.
 */
export function encrypt(plainText: string|any): string |any| { Error: any } {
    const ivBase64:any = process.env.NEXT_PUBLIC_IV;
    const keyBase64:any = process.env.NEXT_PUBLIC_KEY;
    const getAlgorithm = (keyBase64: any) => {
        return keyBase64.length == 32 ? "aes-256-cbc" : "aes-128-cbc"
    }
    try {
        const cipher = crypto.createCipheriv(getAlgorithm(keyBase64.trim()), keyBase64.trim(), ivBase64.trim());
        let encrypted = cipher.update(plainText, "utf8", "base64")
        encrypted += cipher.final("base64")
        return encrypted;
    }
    catch (e) {
        console.log("Error", e);
        return { Error: e }
    }
}

/**
 * Decrypts an encrypted text using AES decryption.
 * 
 * @param {string} encryptedText - The text to be decrypted.
 * @returns {string | { Error: any }} - The decrypted text or an error object.
 */
export function decrypt(encryptedText: string): string|any | { Error: any } {
    const ivBase64:any = process.env.NEXT_PUBLIC_IV;
    const keyBase64:any = process.env.NEXT_PUBLIC_KEY;
    const getAlgorithm = (keyBase64: any) => {
        return keyBase64.length == 32 ? "aes-256-cbc" : "aes-128-cbc"
    }
    if(typeof encryptedText == "string"){
    try {
        let result = [];
        let data = encryptedText.split("\n");
        for (let i = 0; i < data.length; i++) {
            const decipher = crypto.createDecipheriv(getAlgorithm(keyBase64.trim()), keyBase64.trim(), ivBase64.trim());
            let decrypted = decipher.update(encryptedText, "base64")
            decrypted = Buffer.concat([decrypted, decipher.final()])
            result.push(decrypted.toString())
        }
        return result.join("\n");
    }
    catch (e) {
        console.log("Error", e);
        return { Error: e }
    }
}
}
