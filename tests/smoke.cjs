// Smoke test: no dependencies. Run with: node tests/smoke.cjs
const fs = require("fs");
const { execFileSync } = require("child_process");
let failed = 0;
const check = (name, ok) => { console.log((ok ? "PASS " : "FAIL ") + name); if (!ok) failed++; };

const html = fs.readFileSync("index.html", "utf8");
check("index.html links src/styles.css", html.includes('href="src/styles.css"'));
check("index.html loads src/game.js", html.includes('src="src/game.js"'));
check("index.html has no big inline script left", !/<script>[^<]{5000,}/.test(html));
check("src/styles.css exists and is not empty", fs.existsSync("src/styles.css") && fs.statSync("src/styles.css").size > 1000);
check("src/game.js exists and is not empty", fs.existsSync("src/game.js") && fs.statSync("src/game.js").size > 100000);
try { execFileSync(process.execPath, ["--check", "src/game.js"], { stdio: "pipe" }); check("src/game.js parses", true); }
catch (e) { check("src/game.js parses", false); }
if (failed) { console.log(failed + " check(s) failed"); process.exit(1); }
console.log("All checks passed");
