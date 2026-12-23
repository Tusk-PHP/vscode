import { expect, test } from "bun:test";
import type { ConfigurationChangeEvent, WorkspaceConfiguration } from "vscode";
import type { StateChangeEvent } from "vscode-languageclient";
import { desktopSettings, LiveSettings, offerRestart, webSettings } from "./settings";

// Stands in for VS Code: package.json's defaults with the user's values over them.
const defaults: Record<string, unknown> = Object.fromEntries(
  Object.entries(require("../package.json").contributes.configuration.properties as Record<string, { default: unknown }>)
    .map(([key, value]) => [key.replace("tuskPhpLsp.", ""), value.default])
);

function configuration(user: Record<string, unknown>): WorkspaceConfiguration {
  return {
    get: (key: string) => user[key] ?? defaults[key],
    inspect: (key: string) => ({ key, defaultValue: defaults[key], globalValue: user[key] }),
  } as unknown as WorkspaceConfiguration;
}

/** An event that counts its listeners. */
function emitter<T>() {
  const listeners = new Set<(event: T) => unknown>();
  return {
    listeners,
    event: (listener: (event: T) => unknown) => {
      listeners.add(listener);
      return { dispose: () => { listeners.delete(listener); } };
    },
    fire: (event: T) => { for (const listener of [...listeners]) listener(event); },
  };
}

function editor(user: Record<string, unknown> = {}) {
  const changes = emitter<ConfigurationChangeEvent>();
  const states = emitter<StateChangeEvent>();
  const sent: Array<{ method: string; params: any }> = [];
  let running = false;
  let offers = 0;
  const live = new LiveSettings({
    onDidChangeConfiguration: changes.event as never,
    read: () => desktopSettings(configuration(user)),
    executablePath: () => (user.executablePath as string) ?? "",
    offerRestart: () => { offers++; },
    log: () => undefined,
  });
  live.follow({
    onDidChangeState: states.event as never,
    isRunning: () => running,
    sendNotification: (async (method: string, params: unknown) => { sent.push({ method, params }); }) as never,
  });
  return {
    live, sent, changes, states,
    offers: () => offers,
    initialize: () => live.initializationOptions(),
    run: () => { running = true; states.fire({ oldState: 3, newState: 2 }); },
    start() { const options = this.initialize(); this.run(); return options; },
    set(values: Record<string, unknown>, section = "tuskPhpLsp") {
      Object.assign(user, values);
      changes.fire({ affectsConfiguration: (asked: string) => asked === section } as ConfigurationChangeEvent);
    },
  };
}

test("the desktop's settings are the options the server reads", () => {
  expect(desktopSettings(configuration({ phpVersion: "8.3", "diagnostics.phpstan.path": "tools/phpstan", "codeLens.enabled": false }))).toEqual({
    phpVersion: "8.3",
    framework: "auto",
    diagnosticsEnabled: true,
    phpstanEnabled: true,
    phpstanPath: "tools/phpstan",
    phpstanLevel: "",
    phpstanConfig: "",
    coverageReportPath: "",
    coverageNotifications: true,
    pintEnabled: true,
    pintPath: "",
    pintConfig: "",
    maxIndexFiles: undefined,
    excludePaths: ["vendor", "node_modules", ".git", "storage", "var/cache"],
    phpManualLocale: "",
    phpManualOpenOnDefinition: false,
    composer: { hover: { enable: true }, openOnDefinition: false },
    autoImport: { aliasStyle: undefined },
    codeLens: { enabled: false },
  });
});

test("the browser never runs PHPStan or Pint", () => {
  const settings = webSettings(configuration({ "diagnostics.phpstan.enable": true, "diagnostics.pint.enable": true, "diagnostics.phpstan.path": "phpstan", maxIndexFiles: 50 }));
  expect(settings).toMatchObject({ phpstanEnabled: false, pintEnabled: false, maxIndexFiles: 50, composer: { hover: { enable: true } } });
  expect(settings).not.toHaveProperty("phpstanPath");
});

test("a changed setting is sent in the shape of the initialization options", () => {
  const e = editor();
  const options = e.start();
  e.set({ "diagnostics.enable": false });
  expect(e.sent).toEqual([{ method: "workspace/didChangeConfiguration", params: { settings: { ...options, diagnosticsEnabled: false } } }]);
  expect(e.offers()).toBe(0);
});

test("a change that leaves the server's settings alone isn't sent", () => {
  const e = editor();
  e.start();
  e.set({ "diagnostics.enable": false }, "editor");
  e.set({ "diagnostics.enable": true });
  expect(e.sent).toEqual([]);
});

test("setting a value back is sent too", () => {
  const e = editor();
  const options = e.start();
  e.set({ phpVersion: "8.2" });
  e.set({ phpVersion: "8.5" });
  expect(e.sent.map((m) => m.params.settings.phpVersion)).toEqual(["8.2", "8.5"]);
  expect(e.sent[1].params.settings).toEqual(options);
});

test.each([["framework", "laravel"], ["coverage.reportPath", "build/clover.xml"]])("changing %s offers a restart", (key, value) => {
  const e = editor();
  e.start();
  e.set({ [key]: value });
  expect(e.offers()).toBe(1);
});

test("changing the binary's path offers a restart and sends nothing", () => {
  const e = editor();
  e.start();
  e.set({ executablePath: "/opt/tusk-php" });
  expect(e.offers()).toBe(1);
  expect(e.sent).toEqual([]);
});

test("a binary's path set after none was found offers a restart", () => {
  const e = editor();
  e.set({ executablePath: "/opt/tusk-php" });
  expect(e.offers()).toBe(1);
});

test.each([
  ["diagnostics.phpstan.path", "tools/phpstan", ""],
  ["excludePaths", ["vendor", "build"], []],
  ["codeLens.enabled", false, undefined],
  ["autoImport.aliasStyle", "prefix", undefined],
  ["maxIndexFiles", 100, undefined],
])("clearing the %s the server started with offers a restart", (key, value, cleared) => {
  const e = editor({ [key]: value });
  e.start();
  e.set({ [key]: cleared });
  expect(e.offers()).toBe(1);
});

test("clearing a value set after the start needs no restart", () => {
  const e = editor();
  e.start();
  e.set({ "diagnostics.phpstan.path": "tools/phpstan" });
  e.set({ "diagnostics.phpstan.path": "" });
  expect(e.offers()).toBe(0);
  expect(e.sent).toHaveLength(2);
});

test("a declined restart isn't offered again until its settings change", () => {
  const e = editor();
  e.start();
  e.set({ framework: "laravel" });
  e.set({ phpVersion: "8.3" });
  expect(e.offers()).toBe(1);
  e.set({ framework: "symfony" });
  expect(e.offers()).toBe(2);
  e.set({ framework: "auto" });
  expect(e.offers()).toBe(2);
});

test("a change made while the server starts is sent once it runs", () => {
  const e = editor();
  e.initialize();
  e.set({ phpVersion: "8.2" });
  expect(e.sent).toEqual([]);
  e.run();
  expect(e.sent.map((m) => m.params.settings.phpVersion)).toEqual(["8.2"]);
});

test("a server that starts again gets the current settings and needs no restart", () => {
  const e = editor();
  e.start();
  e.set({ framework: "laravel" });
  expect(e.start()).toMatchObject({ framework: "laravel" });
  e.set({ phpVersion: "8.3" });
  expect(e.offers()).toBe(1);
});

test("a failed send is logged", async () => {
  const changes = emitter<ConfigurationChangeEvent>();
  const logged: string[] = [];
  let version = "8.5";
  const live = new LiveSettings({
    onDidChangeConfiguration: changes.event as never,
    read: () => ({ phpVersion: version }),
    offerRestart: () => undefined,
    log: (message) => logged.push(message),
  });
  live.follow({
    onDidChangeState: emitter<StateChangeEvent>().event as never,
    isRunning: () => true,
    sendNotification: (() => Promise.reject(new Error("gone"))) as never,
  });
  live.initializationOptions();
  version = "8.4";
  changes.fire({ affectsConfiguration: () => true });
  await Bun.sleep(0);
  expect(logged).toEqual(["Could not send the changed settings: gone"]);
});

test("disposing stops listening", () => {
  const e = editor();
  e.start();
  e.live.dispose();
  expect(e.changes.listeners.size).toBe(0);
  expect(e.states.listeners.size).toBe(0);
});

test.each([["Restart Server", ["tuskPhpLsp.restart"]], [undefined, []]])("answering the offer with %s runs %j", async (answer, expected) => {
  const ran: string[] = [];
  await offerRestart(
    { showInformationMessage: (async () => answer) as never },
    { executeCommand: (async (command: string) => { ran.push(command); }) as never }
  );
  expect(ran).toEqual(expected);
});
