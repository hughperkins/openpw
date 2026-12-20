/* OpenPW v3. See V3.md before changing any byte of this derivation. */
(function (root) {
  "use strict";
  const hashwasm = typeof module === "object" && module.exports
    ? require("./vendor/argon2.umd.min.js") : root.hashwasm;
  const prefix = "OpenPW-v3\0";
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const encoder = new TextEncoder();

  function draw(bytes, index, symbols) {
    const limit = Math.floor(256 / symbols.length) * symbols.length;
    while (index.position < bytes.length) {
      const value = bytes[index.position++];
      if (value < limit) return symbols[value % symbols.length];
    }
    throw new Error("OpenPW v3 output stream exhausted");
  }

  async function derive(master, site, length = 24) {
    if (typeof master !== "string" || !master || typeof site !== "string" || !site) {
      throw new Error("Master password and site ID are required");
    }
    if (![16, 20, 24].includes(length)) throw new Error("Unsupported v3 length");
    if (!root.crypto || !root.crypto.subtle) throw new Error("A secure browser context is required");
    const saltHash = new Uint8Array(await root.crypto.subtle.digest("SHA-256", encoder.encode(prefix + site)));
    const salt = saltHash.slice(0, 16);
    const bytes = await hashwasm.argon2id({
      password: encoder.encode(master), salt,
      parallelism: 1, iterations: 3, memorySize: 65536,
      hashLength: 128, outputType: "binary"
    });
    const index = { position: 0 };
    let result = draw(bytes, index, alphabet.slice(0, 26));
    result += draw(bytes, index, alphabet.slice(26, 52));
    result += draw(bytes, index, alphabet.slice(52));
    while (result.length < length - 1) result += draw(bytes, index, alphabet);
    bytes.fill(0);
    return result + "!";
  }

  const api = { derive };
  root.OpenPWV3 = api;
  if (typeof module === "object" && module.exports) module.exports = api;
})(typeof globalThis === "object" ? globalThis : this);
