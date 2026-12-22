import { Glob } from "bun";
import { expect, test } from "bun:test";
import type { TextDocument } from "vscode";
import { filtersSince024, formatOnlyPhp, leaveRename } from "./documents";

/** The filters that would send the file at a path to a server of this version. */
function sending(path: string, version: string | undefined) {
  return filtersSince024("file", version).filter((filter) => new Glob(filter.pattern).match(path));
}

test("templates are matched by name, whatever language an extension gives them", () => {
  expect(sending("app/templates/show.html.twig", "tusk-php 0.24.0")).toEqual([{ scheme: "file", pattern: "**/*.twig" }]);
});

test("Drupal's routing and links files are sent, as YAML", () => {
  for (const name of ["shop.routing.yml", "shop.links.menu.yml", "shop.links.task.yml", "shop.links.action.yml", "shop.links.contextual.yml"]) {
    expect(sending(`web/modules/custom/shop/${name}`, "tusk-php 0.24.0")).toMatchObject([{ scheme: "file", language: "yaml" }]);
    expect(sending(name, "tusk-php 0.24.0")).toHaveLength(1);
  }
});

test("other YAML isn't sent", () => {
  for (const name of ["shop.info.yml", "shop.permissions.yml", "shop.libraries.yml", "routing.yml", "shop.links.yml", "shop.links.other.yml", "docker-compose.yml"]) {
    expect(sending(`web/modules/custom/shop/${name}`, "tusk-php 0.24.0")).toEqual([]);
  }
});

test("files are looked for where the workspace is", () => {
  expect(new Set(filtersSince024("vscode-vfs", "0.24.0").map((filter) => filter.scheme))).toEqual(new Set(["vscode-vfs"]));
});

test("a release that would answer these files as PHP, or not at all, doesn't get them", () => {
  expect(filtersSince024("file", "tusk-php 0.23.0")).toEqual([]);
  expect(filtersSince024("file", "0.9.12\n")).toEqual([]);
});

test("later releases, development builds and unknown versions get them", () => {
  for (const version of ["tusk-php 0.100.0", "tusk-php 1.0.0", "tusk-php 0.23.0-14-g1efd2c95", "tusk-php dev", undefined]) {
    expect(sending("show.html.twig", version)).toHaveLength(1);
    expect(sending("shop.routing.yml", version)).toHaveLength(1);
  }
});

function register(method: string, registerOptions?: unknown) {
  return formatOnlyPhp({ registrations: [{ id: "1", method, registerOptions }] }).registrations;
}

test("the server's formatter is offered for PHP only", () => {
  expect(register("textDocument/formatting", {}))
    .toEqual([{ id: "1", method: "textDocument/formatting", registerOptions: { documentSelector: [{ scheme: "file", language: "php" }] } }]);
});

test("other registrations are passed on as they are", () => {
  const options = { watchers: [{ globPattern: "**/*.twig" }] };
  expect(register("workspace/didChangeWatchedFiles", options)).toEqual([{ id: "1", method: "workspace/didChangeWatchedFiles", registerOptions: options }]);
});

function prepareRename(path: string) {
  return leaveRename({ uri: { path } } as TextDocument, undefined!, undefined!, () => Promise.reject(new Error("The element can't be renamed.")));
}

test("renaming in a template or a YAML file is left to other extensions, not refused", async () => {
  for (const path of ["/app/templates/show.html.twig", "/app/modules/shop/shop.routing.yml", "/app/modules/shop/shop.links.menu.yml", "/app/config/services.yaml"]) {
    expect(await prepareRename(path)).toBeUndefined();
  }
});

test("renaming anywhere else is up to the server", async () => {
  for (const path of ["/app/src/User.php", "/app/composer.json"]) {
    await expect(prepareRename(path)).rejects.toThrow("can't be renamed");
  }
});
