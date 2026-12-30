// Fabrique particules.html : web/index.html avec le module WebAssembly a l'interieur.
const fs = require("fs");
const path = require("path");
const at = (name) => path.join(__dirname, "..", name);

function swap(text, from, to) {
  if (!text.includes(from)) throw new Error("marque absente de web/index.html : " + from);
  return text.replace(from, () => to);
}

const wasm = fs.readFileSync(at("web/particules.wasm")).toString("base64");
let page = fs.readFileSync(at("web/index.html"), "utf8");
page = swap(page, 'const WASM_BASE64 = "";', 'const WASM_BASE64 = "' + wasm + '";');
page = swap(page, "connect-src 'self'", "connect-src 'none'");
fs.writeFileSync(at("particules.html"), page);
console.log("particules.html : " + Buffer.byteLength(page) + " octets");
