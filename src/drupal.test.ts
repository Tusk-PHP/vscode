import { afterEach, expect, test } from "bun:test";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { isDrupalProject, missingAssociations } from "./drupal";

const dirs: string[] = [];
afterEach(() => { for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });

function project(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tusk-drupal-"));
  dirs.push(root);
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), content);
  }
  return root;
}

test("a site that requires drupal/core-recommended is Drupal", () => {
  expect(isDrupalProject(project({ "composer.json": JSON.stringify({ require: { "drupal/core-recommended": "^11" } }) }))).toBe(true);
});

test("a contrib module's composer type marks it Drupal", () => {
  expect(isDrupalProject(project({ "composer.json": JSON.stringify({ type: "drupal-module" }) }))).toBe(true);
});

test("core in the scaffold web root marks a site", () => {
  expect(isDrupalProject(project({
    "composer.json": JSON.stringify({ extra: { "drupal-scaffold": { locations: { "web-root": "site/" } } } }),
    "site/core/lib/Drupal.php": "<?php",
  }))).toBe(true);
});

test("a tarball install with core/ at the top is Drupal", () => {
  expect(isDrupalProject(project({ "core/lib/Drupal.php": "<?php" }))).toBe(true);
});

test("a module opened on its own is detected from its .info.yml", () => {
  expect(isDrupalProject(project({ "shop.info.yml": "name: Shop\ntype: module\ncore_version_requirement: '^10 || ^11'\n", "shop.module": "<?php" }))).toBe(true);
});

test("an .info.yml that isn't a Drupal extension doesn't count", () => {
  expect(isDrupalProject(project({ "app.info.yml": "type: module\n" }))).toBe(false);
});

test("a Laravel project with .inc files isn't Drupal", () => {
  expect(isDrupalProject(project({ "composer.json": JSON.stringify({ require: { "laravel/framework": "^12" } }), "lib/helpers.inc": "<?php" }))).toBe(false);
});

test("only unmapped Drupal extensions are added", () => {
  expect(missingAssociations({})).toEqual({ "*.theme": "php", "*.inc": "php" });
  expect(missingAssociations({ "*.inc": "ini" })).toEqual({ "*.theme": "php" });
  expect(missingAssociations({ "*.theme": "php", "*.inc": "php" })).toEqual({});
});
