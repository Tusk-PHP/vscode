import { expect, test } from "bun:test";
import type { CancellationToken, TextDocument } from "vscode";
import type { ProvideDiagnosticSignature } from "vscode-languageclient";
import { keepDiagnosticsWhenCancelled } from "./diagnostics";

// Stands in for VS Code's own, which needs a running VS Code.
class CancellationError extends Error {}

const document = {} as TextDocument;
type Report = Awaited<ReturnType<ProvideDiagnosticSignature>>;

function pull(token: { isCancellationRequested: boolean }, next: ProvideDiagnosticSignature) {
  return keepDiagnosticsWhenCancelled(CancellationError)(document, "previous", token as CancellationToken, next);
}

test("an answered pull keeps its report", async () => {
  const token = { isCancellationRequested: false };
  const report = { kind: "full", resultId: "1", items: [] } as unknown as Report;
  const asked: unknown[] = [];
  expect(await pull(token, (...args) => { asked.push(...args); return report; })).toBe(report);
  expect(asked).toEqual([document, "previous", token]);
});

test("a pull cancelled while it waits is a cancellation, not a report without problems", async () => {
  const token = { isCancellationRequested: false };
  const pulled = pull(token, async () => {
    token.isCancellationRequested = true;
    return { kind: "full", items: [] } as unknown as Report;
  });
  await expect(pulled).rejects.toBeInstanceOf(CancellationError);
});

test("a failed pull keeps its error", async () => {
  const failure = new Error("server failed");
  await expect(pull({ isCancellationRequested: false }, () => Promise.reject(failure))).rejects.toBe(failure);
});
