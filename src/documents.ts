import type { RegistrationParams, RenameMiddleware } from "vscode-languageclient";

/** Whether the version a server reports is a release from before 0.24.0. */
function isBefore024(version: string): boolean {
  const release = version.trim().match(/(?:^|\s)0\.(\d+)\.\d+$/);
  return release !== null && Number(release[1]) < 24;
}

/**
 * The files the server knows since 0.24.0, for releases that do. Earlier ones
 * offer PHP completion in a template. In Drupal's YAML, 0.23 has no answers, and
 * before it a class could be renamed from there, in its own file only.
 *
 * - Twig templates, for the variables Symfony passes them. They're matched by
 *   file name, as the server does. VS Code has no Twig language of its own: a
 *   template is plain text, or the "twig" or "html" of whichever extension is
 *   installed.
 * - Drupal's routing and links files, for the routes, classes and methods they
 *   name. The server answers only in a Drupal project, and watches them itself.
 */
export function filtersSince024(scheme: string, serverVersion: string | undefined): { scheme: string; language?: string; pattern: string }[] {
  if (serverVersion !== undefined && isBefore024(serverVersion)) return [];
  return [
    { scheme, pattern: "**/*.twig" },
    { scheme, language: "yaml", pattern: "**/*.routing.yml" },
    { scheme, language: "yaml", pattern: "**/*.links.{menu,task,action,contextual}.yml" },
  ];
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
 * Middleware that has nothing to say about renaming in a template or a YAML file.
 * The server doesn't rename there, and its refusal would stop VS Code from asking
 * the extension that does, such as HTML's for tags.
 */
export const leaveRename: NonNullable<RenameMiddleware["prepareRename"]> = (document, position, token, next) =>
  /\.(twig|ya?ml)$/.test(document.uri.path) ? undefined : next(document, position, token);
