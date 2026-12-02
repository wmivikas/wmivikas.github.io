import fs from "node:fs";
import path from "node:path";

// ensure the directory for a given file path exists.
export function ensureDirExists(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// determine whether a string represents a URL, absolute path, or relative path.
export function checkPathOrUrl(str) {
  if (typeof str !== "string" || str.trim() === "") return "invalid";
  try {
    const url = new URL(str);
    if (url.protocol === "http:" || url.protocol === "https:") return "url";
  } catch (err) {} // not a valid URL, continue
  if (path.isAbsolute(str)) return "absolute";
  if (/^(\.\/|\.\.\/)/.test(str)) return "relative";
  return "invalid";
}

// check if a string represents a local file path (absolute or relative), not a URL.
export function isLocalFile(str) {
  const result = checkPathOrUrl(str);
  return result === "absolute" || result === "relative";
}

// if the string is an absolute path, prepend a base path.
export function addBasePathIfAbsolute(str, basePath) {
  if (checkPathOrUrl(str) !== "absolute") return str;
  const cleanedBase = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  const normalized = str.startsWith("/") ? str : `/${str}`;
  return `${cleanedBase}${normalized}`;
}

// Load a YAML file, or stop the build with a short message that names the
// line and shows it, instead of a stack trace.
export async function loadYamlOrExit(inputFile) {
  const { default: yaml } = await import("js-yaml");
  const yamlPath = path.join(process.cwd(), inputFile);

  if (!fs.existsSync(yamlPath)) {
    console.error(`\n❌ ${inputFile} not found.\n`);
    process.exit(1);
  }

  try {
    return yaml.load(fs.readFileSync(yamlPath, "utf8"));
  } catch (error) {
    const mark = error.mark;
    const where = mark ? ` at line ${mark.line + 1}, column ${mark.column + 1}` : "";
    console.error(`\n❌ ${inputFile} is not valid YAML${where}: ${error.reason || error.message}\n`);
    if (mark?.snippet) console.error(`${mark.snippet}\n`);
    console.error(
      "   Common causes: a tab used for indentation (use spaces), a \" inside\n" +
        '   double-quoted text (write it as \\"), or a missing space after a colon.\n',
    );
    process.exit(1);
  }
}
