import type { commands, Disposable, window, workspace, WorkspaceConfiguration } from "vscode";
import type { BaseLanguageClient } from "vscode-languageclient";

/** Settings in the shape of the server's initializationOptions, which it also reads from workspace/didChangeConfiguration. */
type Settings = Record<string, unknown>;

/** Options the server reads only when it starts. */
const READ_AT_START = ["framework", "coverageReportPath"];

function sharedSettings(config: WorkspaceConfiguration) {
  return {
    phpVersion: config.get("phpVersion", "8.5"),
    framework: config.get("framework", "auto"),
    diagnosticsEnabled: config.get("diagnostics.enable", true),
    maxIndexFiles: userSetting<number>(config, "maxIndexFiles"),
    excludePaths: config.get("excludePaths", ["vendor", "node_modules", ".git"]),
    phpManualLocale: config.get("phpManual.locale", ""),
    composer: { hover: { enable: config.get("composer.hover.enable", true) } },
    autoImport: { aliasStyle: userSetting<string>(config, "autoImport.aliasStyle") },
    codeLens: { enabled: userSetting<boolean>(config, "codeLens.enabled") },
  };
}

export function desktopSettings(config: WorkspaceConfiguration): Settings {
  const shared = sharedSettings(config);
  return {
    ...shared,
    phpstanEnabled: config.get("diagnostics.phpstan.enable", true),
    phpstanPath: config.get("diagnostics.phpstan.path", ""),
    phpstanLevel: config.get("diagnostics.phpstan.level", ""),
    phpstanConfig: config.get("diagnostics.phpstan.configPath", ""),
    coverageReportPath: config.get("coverage.reportPath", ""),
    coverageNotifications: true,
    pintEnabled: config.get("diagnostics.pint.enable", true),
    pintPath: config.get("diagnostics.pint.path", ""),
    pintConfig: config.get("diagnostics.pint.configPath", ""),
    phpManualOpenOnDefinition: config.get("phpManual.openOnDefinition", false),
    composer: { ...shared.composer, openOnDefinition: config.get("composer.openOnDefinition", false) },
  };
}

/** The same settings as on desktop, except for PHPStan and Pint: a browser can't run them. */
export function webSettings(config: WorkspaceConfiguration): Settings {
  return { ...sharedSettings(config), phpstanEnabled: false, pintEnabled: false };
}

// The value the user set for a setting, or undefined when they set none. Settings
// read this way are left out of the server's options unless set, so the server's
// own default applies: for maxIndexFiles that is no limit on desktop and 10,000
// in the browser, where memory is tight.
function userSetting<T>(config: WorkspaceConfiguration, key: string): T | undefined {
  const value = config.inspect<T>(key);
  return value?.workspaceFolderValue ?? value?.workspaceValue ?? value?.globalValue;
}

interface Host {
  onDidChangeConfiguration: typeof workspace.onDidChangeConfiguration;
  read(): Settings;
  /** The setting for the server's binary, where the client starts one. */
  executablePath?(): string;
  offerRestart(): void;
  log(message: string): void;
}

/**
 * Keeps a server's settings current: sends it the changed ones, and offers a restart for
 * those it can't apply while it runs. Make one per client, and dispose it with the client.
 */
export class LiveSettings implements Disposable {
  private readonly listeners: Disposable[];
  private readonly executablePath: string | undefined;
  private client: Pick<BaseLanguageClient, "isRunning" | "onDidChangeState" | "sendNotification"> | undefined;
  private started: Settings = {};
  private sent = "";
  private offered = "[]";

  constructor(private readonly host: Host) {
    this.executablePath = host.executablePath?.();
    this.listeners = [host.onDidChangeConfiguration((e) => { if (e.affectsConfiguration("tuskPhpLsp")) this.update(); })];
  }

  /** The client's initializationOptions. A function, as the client asks again whenever it starts a server, such as after a crash. */
  readonly initializationOptions = (): Settings => {
    this.started = this.host.read();
    this.sent = JSON.stringify(this.started);
    return this.started;
  };

  follow(client: NonNullable<LiveSettings["client"]>): void {
    this.client = client;
    // Settings may change while the server starts, when it can't be told yet.
    this.listeners.push(client.onDidChangeState(() => this.update()));
  }

  dispose(): void {
    for (const listener of this.listeners.splice(0)) listener.dispose();
  }

  private update(): void {
    const restartFor: unknown[] = [];
    const executablePath = this.host.executablePath?.();
    if (executablePath !== this.executablePath) restartFor.push(["executablePath", executablePath]);

    if (this.client?.isRunning()) {
      const settings = this.host.read();
      const json = JSON.stringify(settings);
      if (json !== this.sent) {
        this.sent = json;
        this.client.sendNotification("workspace/didChangeConfiguration", { settings }).catch((err) => {
          this.host.log(`Could not send the changed settings: ${err instanceof Error ? err.message : String(err)}`);
        });
      }
      restartFor.push(...needRestart(this.started, settings));
    }

    // Offered once for each change, so declining it isn't followed by another offer.
    const wanted = JSON.stringify(restartFor);
    if (wanted !== this.offered && restartFor.length > 0) this.host.offerRestart();
    this.offered = wanted;
  }
}

/** Offers the restart command, for settings the running server can't apply. */
export async function offerRestart(
  { showInformationMessage }: Pick<typeof window, "showInformationMessage">,
  { executeCommand }: Pick<typeof commands, "executeCommand">
): Promise<void> {
  const restart = "Restart Server";
  if (await showInformationMessage("Tusk PHP needs a restart to apply the changed settings.", restart) === restart) {
    await executeCommand("tuskPhpLsp.restart");
  }
}

/**
 * The options, with their new values, that a server started with other ones can't apply.
 * It lays new settings over those it started with and reads an empty value as "not set",
 * so clearing a value it started with would bring that value back.
 */
function needRestart(started: Settings, now: Settings): unknown[] {
  const current = new Map(options(now));
  return options(started)
    .filter(([name, value]) => READ_AT_START.includes(name)
      ? value !== current.get(name)
      : isSet(value) && !isSet(current.get(name)))
    .map(([name]) => [name, current.get(name)]);
}

/** Every option by its dotted name. */
function options(settings: Settings, prefix = ""): Array<[string, unknown]> {
  return Object.entries(settings).flatMap(([name, value]) =>
    value && typeof value === "object" && !Array.isArray(value)
      ? options(value as Settings, `${prefix}${name}.`)
      : [[prefix + name, value] as [string, unknown]]);
}

function isSet(value: unknown): boolean {
  return value !== undefined && value !== "" && !(Array.isArray(value) && value.length === 0);
}
