import type { RegistrationParams, RenameMiddleware } from "vscode-languageclient";

/** Whether the version a server reports is a release from before 0.24.0, the first to know Twig. Earlier ones offer PHP completion in a template. */
function isBeforeTwig(version: string): boolean {
  const release = version.trim().match(/(?:^|\s)0\.(\d+)\.\d+$/);
  return release !== null && Number(release[1]) < 24;
}

/**
 * Matches Twig templates by file name, as the server does. VS Code has no Twig
 * language of its own: a template is plain text, or the "twig" or "html" of
 * whichever extension is installed.
 */
export function twigFilters(scheme: string, serverVersion: string | undefined): { scheme: string; pattern: string }[] {
  if (serverVersion !== undefined && isBeforeTwig(serverVersion)) return [];
  return [{ scheme, pattern: "**/*.twig" }];
}

/**
 * The server's registrations, with its formatter, Pint, offered for PHP only. The
 * server registers it for every document it's sent, and with a second formatter
 * for a language VS Code asks which to use and stops formatting on save.
 */
export function formatOnlyPhp(params: RegistrationParams): RegistrationParams {
  return {
    registrations: params.registrations.map((registration) =>
      registration.method === "textDocument/formatting"
        ? { ...registration, registerOptions: { ...registration.registerOptions, documentSelector: [{ scheme: "file", language: "php" }] } }
        : registration),
  };
}

/**
 * Middleware that has nothing to say about renaming in a template. The server
 * doesn't rename there, and its refusal would stop VS Code from asking the
 * extension that does, such as HTML's for tags.
 */
export const leaveTwigRename: NonNullable<RenameMiddleware["prepareRename"]> = (document, position, token, next) =>
  document.uri.path.endsWith(".twig") ? undefined : next(document, position, token);
