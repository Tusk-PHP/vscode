import type { DiagnosticProviderMiddleware } from "vscode-languageclient";

/**
 * Middleware that keeps a file's problems on screen while you type. Each edit
 * cancels the pull in flight, and the client takes a cancelled pull for a report
 * without problems, so they'd disappear until the next answer. Given a
 * cancellation instead, it leaves them alone and pulls again.
 */
export function keepDiagnosticsWhenCancelled(CancellationError: new () => Error): NonNullable<DiagnosticProviderMiddleware["provideDiagnostics"]> {
  return async (document, previousResultId, token, next) => {
    const report = await next(document, previousResultId, token);
    if (token.isCancellationRequested) throw new CancellationError();
    return report;
  };
}
