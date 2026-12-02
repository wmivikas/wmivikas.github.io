// Turns config/content.yaml into the typed data modules under src/data/.
// Every top-level key becomes src/data/<key>.ts, checked against
// src/types/content.ts when TypeScript compiles the site.
import fs from "fs";
import path from "path";

import { ensureDirExists, addBasePathIfAbsolute, loadYamlOrExit } from "./utils.js";

// Top-level key -> type in src/types/content.ts. Anything else is a typo.
const TYPE_MAP = {
  homepage: "HomepageType",
  profile: "ProfileType",
  news: "NewsType",
  education: "EducationType",
  workExperience: "WorkExperienceType",
  publications: "PublicationsType",
  talks: "TalksType",
  services: "ServicesType",
  skills: "SkillsType",
};

// Read by generate-site-json.js, not turned into a module.
const SKIPPED_KEYS = new Set(["site"]);

function fail(message) {
  console.error(`\n❌ ${message}\n`);
  process.exit(1);
}

const sitePath = path.join(process.cwd(), "src", "data", "generated", "site.json");
const site = JSON.parse(fs.readFileSync(sitePath, "utf8"));

// Serialises a value as TypeScript source. Strings go through
// JSON.stringify, so quotes, backslashes, backticks and "${" in the
// content can never break the generated code.
export function toTS(obj, indent = 0) {
  const pad = (level) => " ".repeat(level);

  if (Array.isArray(obj)) {
    if (obj.length === 0) return "[]";
    const items = obj.map((i) => pad(indent + 2) + toTS(i, indent + 2));
    return `[\n${items.join(",\n")}\n${pad(indent)}]`;
  }

  if (obj && typeof obj === "object") {
    const entries = Object.entries(obj).map(([key, value]) => {
      const formattedKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);

      if (key === "icon" && typeof value === "string") {
        return pad(indent + 2) + `${formattedKey}: ${value}`; // imported component, no quotes
      }

      return pad(indent + 2) + `${formattedKey}: ${toTS(value, indent + 2)}`;
    });

    if (entries.length === 0) return "{}";
    return `{\n${entries.join(",\n")}\n${pad(indent)}}`;
  }

  if (typeof obj === "string") {
    return JSON.stringify(addBasePathIfAbsolute(obj.trim(), site.base));
  }

  if (obj === undefined) return "null";
  return String(obj);
}

// 1. Load the YAML file (syntax errors are reported with their line).
const inputFile = process.argv[2] || "config/content.yaml";
const data = await loadYamlOrExit(inputFile);

if (!data || typeof data !== "object") fail(`${inputFile} is empty.`);

// 2. Catch misspelled or missing sections before TypeScript does.
const allowed = [...Object.keys(TYPE_MAP), ...SKIPPED_KEYS];
for (const key of Object.keys(data)) {
  if (!allowed.includes(key)) {
    fail(`Unknown section "${key}:" in ${inputFile}.\n   Allowed sections: ${allowed.join(", ")}`);
  }
}
for (const key of Object.keys(TYPE_MAP)) {
  if (!(key in data)) {
    fail(`Section "${key}:" is missing from ${inputFile}. Add it back (an empty list [] is fine).`);
  }
}

const outDir = path.join(process.cwd(), "src", "data");
ensureDirExists(path.join(outDir, "x"));

// 3. Write one module per section.
function writeTS(filename, variable, typeName, content) {
  const iconsByPackage = new Map();

  // Replace { name, package } icon objects with the imported component name.
  function collectIcons(node) {
    if (Array.isArray(node)) {
      node.forEach(collectIcons);
    } else if (node && typeof node === "object") {
      for (const [key, value] of Object.entries(node)) {
        if (key === "icon" && value && typeof value === "object") {
          const { name, package: pkg } = value;
          if (!/^[A-Za-z][A-Za-z0-9]*$/.test(name || "") || !/^react-icons\/[a-z0-9]+$/.test(pkg || "")) {
            fail(
              `Invalid icon in ${variable}: name "${name}", package "${pkg}".\n` +
                `   Use a react-icons name and package, e.g. name: "FaGithub", package: "react-icons/fa6".`,
            );
          }
          if (!iconsByPackage.has(pkg)) iconsByPackage.set(pkg, new Set());
          iconsByPackage.get(pkg).add(name);
          node[key] = name;
        } else {
          collectIcons(value);
        }
      }
    }
  }
  collectIcons(content);

  let header = "// Generated from config/content.yaml by scripts/yaml-to-ts.js. Do not edit.\n";
  iconsByPackage.forEach((icons, pkg) => {
    header += `import { ${[...icons].join(", ")} } from "${pkg}";\n`;
  });
  header += `import type { ${typeName} } from "@/types/content";\n\n`;

  const source = `${header}export const ${variable}: ${typeName} = ${toTS(content)};\n`;
  fs.writeFileSync(path.join(outDir, filename), source);
}

for (const [key, value] of Object.entries(data)) {
  if (SKIPPED_KEYS.has(key)) continue;
  const typeName = TYPE_MAP[key];

  if (key === "publications" && value && Array.isArray(value.items)) {
    const featured = {
      ...value,
      items: value.items.filter((item) => item.featured).map(({ featured: _f, ...rest }) => rest),
    };
    writeTS("publications.featured.ts", "publicationsFeatured", typeName, structuredClone(featured));
  }

  writeTS(`${key}.ts`, key, typeName, structuredClone(value));
}

console.log(`✅ Generated src/data/ from ${inputFile}`);
