import { expect, test } from "bun:test";
import type { CodeLens } from "vscode";
import type { BaseLanguageClient } from "vscode-languageclient";
import { resolveCodeLensWith } from "./codeLens";

// Stands in for the client's converter, whose results need a running VS Code.
const converter = {
  asUri: (value: string) => ({ uri: value }),
  asPosition: (value: unknown) => ({ position: value }),
  asLocation: (value: unknown) => ({ location: value }),
} as unknown as BaseLanguageClient["protocol2CodeConverter"];

const range = { start: { line: 4, character: 6 }, end: { line: 4, character: 10 } };

function resolve(resolved: unknown) {
  return resolveCodeLensWith(() => converter)({ range } as unknown as CodeLens, undefined!, () => resolved as CodeLens);
}

test("a references lens gets the editor's own objects as arguments", async () => {
  const uri = "file:///app/User.php";
  const locations = [{ uri: "file:///app/A.php", range }, { uri: "file:///app/B.php", range }];
  const lens = await resolve({
    range,
    command: { title: "2 references", command: "editor.action.showReferences", arguments: [uri, range.start, locations] },
  });
  expect(lens as unknown).toEqual({
    range,
    command: {
      title: "2 references",
      command: "editor.action.showReferences",
      arguments: [{ uri }, { position: range.start }, [{ location: locations[0] }, { location: locations[1] }]],
    },
  });
});

test("another command keeps its arguments", async () => {
  const command = { title: "Run", command: "other.command", arguments: ["file:///app/User.php", range.start, []] };
  expect((await resolve({ range, command }))?.command).toEqual({ ...command, arguments: ["file:///app/User.php", range.start, []] });
});

test("a lens that counts nothing keeps its title and empty command", async () => {
  expect(await resolve({ range, command: { title: "0 references", command: "" } }) as unknown)
    .toEqual({ range, command: { title: "0 references", command: "" } });
});

test("a lens without a command is returned as it is", async () => {
  expect(await resolve({ range }) as unknown).toEqual({ range });
});

test("a cancelled resolve, which has no lens, stays empty", async () => {
  expect(await resolve(undefined)).toBeUndefined();
});
