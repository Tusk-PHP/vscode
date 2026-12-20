import * as fs from "fs";
import * as path from "path";

// Mirrors the language server's Drupal detection (internal/framework/drupal in
// Tusk-PHP/lsp), which doesn't tell the client what it found.

/** Composer packages that make a project a Drupal site. */
const COMPOSER_PACKAGES = ["drupal/core", "drupal/core-recommended", "drupal/core-dev", "drupal/cms"];
/** Composer package types of Drupal modules, themes, profiles and recipes. */
const COMPOSER_TYPES = ["drupal-module", "drupal-theme", "drupal-profile", "drupal-recipe", "drupal-custom-module", "drupal-custom-theme", "drupal-custom-profile"];
/** Folders a site's web root is usually in; "" is a tarball install with core/ at the top. */
const DOC_ROOTS = ["", "web", "docroot", "html", "public"];

/**
 * Drupal PHP file extensions VS Code's PHP language doesn't claim and package.json
 * doesn't add, because they mean other things elsewhere: a Windows .theme file is INI.
 */
export const AMBIGUOUS_EXTENSIONS = ["theme", "inc"];

/** Whether the folder is a Drupal site, or a module, theme or profile opened on its own. */
export function isDrupalProject(root: string): boolean {
  const composer = readComposer(root);
  if (composer) {
    const required = { ...composer.require, ...composer["require-dev"] };
    if (COMPOSER_PACKAGES.some((p) => p in required)) return true;
    if (typeof composer.type === "string" && COMPOSER_TYPES.includes(composer.type)) return true;
  }
  const webRoot = composer?.extra?.["drupal-scaffold"]?.locations?.["web-root"];
  const inside = typeof webRoot === "string" && !path.isAbsolute(webRoot) && !path.normalize(webRoot).startsWith("..");
  const docRoots = inside ? [webRoot, ...DOC_ROOTS] : DOC_ROOTS;
  if (docRoots.some((dir) => isFile(path.join(root, dir, "core", "lib", "Drupal.php")))) return true;
  return hasExtensionInfo(root);
}

/** The `files.associations` entries to add so the ambiguous Drupal extensions open as PHP; empty when the user already maps them. */
export function missingAssociations(associations: Record<string, string>): Record<string, string> {
  const missing: Record<string, string> = {};
  for (const ext of AMBIGUOUS_EXTENSIONS) {
    const glob = `*.${ext}`;
    if (!(glob in associations)) missing[glob] = "php";
  }
  return missing;
}

type Composer = {
  type?: unknown;
  require?: Record<string, unknown>;
  "require-dev"?: Record<string, unknown>;
  extra?: { "drupal-scaffold"?: { locations?: { "web-root"?: unknown } } };
};

function readComposer(root: string): Composer | undefined {
  try {
    const json = JSON.parse(fs.readFileSync(path.join(root, "composer.json"), "utf8")) as unknown;
    return json && typeof json === "object" ? (json as Composer) : undefined;
  } catch {
    return undefined;
  }
}

/** A <name>.info.yml at the top level declaring a module, theme or profile and the Drupal it's for. */
function hasExtensionInfo(root: string): boolean {
  let names: string[];
  try {
    names = fs.readdirSync(root);
  } catch {
    return false;
  }
  return names.some((name) => {
    if (!name.toLowerCase().endsWith(".info.yml")) return false;
    let text: string;
    try {
      text = fs.readFileSync(path.join(root, name), "utf8").slice(0, 64 * 1024);
    } catch {
      return false;
    }
    const value = (key: string) => text.match(new RegExp(`^${key}:[ \\t]*['"]?([^'"#\\r\\n]*)`, "m"))?.[1]?.trim() ?? "";
    const type = value("type");
    const forDrupal = value("core_version_requirement") !== "" || value("core") !== "" || value("version") === "VERSION";
    return ["module", "theme", "profile"].includes(type) && forDrupal;
  });
}

function isFile(p: string): boolean {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}
