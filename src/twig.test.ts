import { expect, test } from "bun:test";
import type { TextDocument } from "vscode";
import { formatOnlyPhp, leaveTwigRename, twigFilters } from "./twig";

test("templates are matched by name, whatever language an extension gives them", () => {
  expect(twigFilters("file", "tusk-php 0.24.0")).toEqual([{ scheme: "file", pattern: "**/*.twig" }]);
  expect(twigFilters("vscode-vfs", "0.24.0")).toEqual([{ scheme: "vscode-vfs", pattern: "**/*.twig" }]);
});

test("a release that would answer templates as PHP doesn't get them", () => {
  expect(twigFilters("file", "tusk-php 0.23.0")).toEqual([]);
  expect(twigFilters("file", "0.9.12\n")).toEqual([]);
});

test("later releases, development builds and unknown versions get them", () => {
  for (const version of ["tusk-php 0.100.0", "tusk-php 1.0.0", "tusk-php 0.23.0-14-g1efd2c95", "tusk-php dev", undefined]) {
    expect(twigFilters("file", version)).toHaveLength(1);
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
  return leaveTwigRename({ uri: { path } } as TextDocument, undefined!, undefined!, () => Promise.reject(new Error("The element can't be renamed.")));
}

test("renaming in a template is left to other extensions, not refused", async () => {
  expect(await prepareRename("/app/templates/show.html.twig")).toBeUndefined();
});

test("renaming anywhere else is up to the server", async () => {
  await expect(prepareRename("/app/src/User.php")).rejects.toThrow("can't be renamed");
});
