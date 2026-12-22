import type { BaseLanguageClient, CodeLensMiddleware } from "vscode-languageclient";

type Converter = BaseLanguageClient["protocol2CodeConverter"];

/**
 * Middleware that makes the server's "N references" lenses clickable. They carry
 * a URI, a position and locations as plain JSON, and the editor's command only
 * takes its own objects. The converter is asked for late, as a client's options
 * exist before the client does.
 */
export function resolveCodeLensWith(converter: () => Converter): NonNullable<CodeLensMiddleware["resolveCodeLens"]> {
  return async (unresolved, token, next) => {
    const lens = await next(unresolved, token);
    if (lens?.command?.command !== "editor.action.showReferences") return lens;
    const [uri, position, locations] = lens.command.arguments ?? [];
    const { asUri, asPosition, asLocation } = converter();
    lens.command.arguments = [asUri(uri), asPosition(position), locations.map((location: Parameters<typeof asLocation>[0]) => asLocation(location))];
    return lens;
  };
}
