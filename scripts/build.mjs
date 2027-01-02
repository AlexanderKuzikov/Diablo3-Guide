import { readFile, writeFile, mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "src");
const outDir = path.join(root, "showcase");

const [template, css, data, app, logo] = await Promise.all([
  readFile(path.join(src, "index.template.html"), "utf8"),
  readFile(path.join(src, "styles.css"), "utf8"),
  readFile(path.join(src, "data.js"), "utf8"),
  readFile(path.join(src, "app.js"), "utf8"),
  readFile(path.join(root, "assets/logo.svg"), "utf8")
]);

const favicon = `data:image/svg+xml;base64,${Buffer.from(logo, "utf8").toString("base64")}`;

const html = template
  .replace("/*__FAVICON__*/", () => favicon)
  .replace("/*__CSS__*/", () => `\n${css}\n`)
  .replace("/*__DATA__*/", () => `\n${data}\n`)
  .replace("/*__APP__*/", () => `\n${app}\n`);

if (html.includes("/*__FAVICON__*/") || html.includes("/*__CSS__*/") || html.includes("/*__DATA__*/") || html.includes("/*__APP__*/")) {
  throw new Error("Placeholder replacement failed");
}

let commit = "dev";
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || "dev";
} catch {
  commit = "dev";
}

const now = new Date();
const iso = now.toISOString();
const dateLabel = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Asia/Yekaterinburg",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit"
}).format(now);

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "index.html"), html, "utf8");
await writeFile(path.join(outDir, "version.txt"), `${commit}\n${iso} (${dateLabel} Екатеринбург)\n`, "utf8");

console.log(`built showcase/index.html — ${(Buffer.byteLength(html, "utf8") / 1024).toFixed(1)} KB`);
console.log(`version: ${commit} · ${dateLabel}`);
