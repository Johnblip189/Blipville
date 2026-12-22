// Copies the web game (go/ and frontiers/) into desktop/web (the offline copy bundled in the app) and adds a local three.js. Run before building: node prepare.js
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), OUT = path.join(__dirname, "web");
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, "go"), path.join(OUT, "go"), { recursive: true, filter: (s) => !/[\\/]go[\\/](dev|shots)([\\/]|$)/.test(s) });   // the shared data.js lives in go/
fs.cpSync(path.join(ROOT, "frontiers"), path.join(OUT, "frontiers"), { recursive: true });
const three = path.join(__dirname, "node_modules", "three", "build", "three.min.js");
if (!fs.existsSync(three)) throw new Error("three.js is missing: run npm install first");
fs.mkdirSync(path.join(OUT, "vendor"), { recursive: true });
fs.copyFileSync(three, path.join(OUT, "vendor", "three.min.js"));
console.log("web copy ready:", fs.readdirSync(OUT).length, "entries");
