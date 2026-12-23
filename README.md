# Tusk PHP

A fast, framework-aware PHP language server for VS Code. Completion, hover, go to definition, refactoring and diagnostics that understand Laravel, Symfony, WordPress and Magento 2, from one small bundled binary. Nothing else to install.

Also on [Open VSX](https://open-vsx.org/extension/open-southeners/tusk-php) for VSCodium, and it runs on vscode.dev and over Remote SSH.

## Getting started

1. Install **Tusk PHP** from the Extensions view (or `ext install open-southeners.tusk-php`).
2. Open a folder with a `composer.json`. The server starts on its own and indexes the project.
3. Turn off other PHP language servers (Intelephense, Phpactor, PHP Tools) so two don't answer the same request.

## Features

**Navigate and understand**
- Completion that follows method chains through return types and docblocks, and adds the `use` line for you.
- Hover with signatures, docblocks and inheritance; php.net links for built-ins.
- Go to definition, implementation and type definition; find references, type hierarchy, symbols, signature help and inlay hints.

**Refactor**
- Rename variables, classes, methods and properties across the workspace, Blade views included.
- Move a class to another namespace (file and references with it), organize imports, generate constructors, getters and setters, implement missing methods, extract or inline a variable.

**Catch mistakes**
- Built-in checks as you type: unknown classes and members, undefined and unused variables, wrong arguments, code PHP won't compile, dead code and more. Every check can be re-graded, turned off or ignored on one line.
- PHPStan and Laravel Pint on save, when your project has them.
- Test coverage from Pest and PHPUnit Clover reports, on hover and in **Tusk PHP: Show Test Coverage**.

**Modern PHP**
- PHP 7.4 to 8.6, following the version and extensions in your `composer.json`.
- PHPStan-style generics, array shapes, conditional return types and assertions.

**Frameworks**
- **Laravel**: container bindings, `config()`, `env()`, routes, views, translations, Gate abilities and middleware; Eloquent chains, relations, casts and scopes; Blade and Livewire.
- **Symfony**: services and autowiring, container parameters and `.env` keys, routes, translations, Twig templates, form options and Messenger handlers.
- **Magento 2**: generated factories and proxies, `ObjectManager::get()` and `di.xml` preferences and plugins.
- **WordPress**: sites, plugins and themes detected on their own; core globals and template variables typed.
- **Drupal**: sites, modules, themes and profiles detected; deeper support is on the way. See [Drupal files](#drupal-files).

## Drupal files

Drupal keeps PHP in `.module`, `.install`, `.profile`, `.engine`, `.theme` and `.inc` files.

- `.module`, `.install`, `.profile` and `.engine` open as PHP everywhere.
- `.theme` and `.inc` mean other things in other projects, so in a Drupal workspace the extension asks once, in a dialog, whether to open them as PHP. **Open as PHP** adds them to the workspace's `files.associations` (`.vscode/settings.json`); remove those two entries to undo it. **Not in this workspace** stops the question for this workspace; closing the dialog asks again the next time the workspace opens.

## Commands

| Command | Does |
|---|---|
| Tusk PHP: Restart Server | Restarts the language server |
| Tusk PHP: Re-index Workspace | Rebuilds the index from disk |
| Tusk PHP: Show Test Coverage | Shows coverage from your Clover report |
| Tusk PHP: Copy Namespace | Copies the namespace of the current file |
| Tusk PHP: Move to Namespace… | Moves the class to another namespace |

## Settings

Most projects need none. The ones people change:

| Setting | Default | Does |
|---|---|---|
| `tuskPhpLsp.phpVersion` | `8.5` | PHP version to analyse against |
| `tuskPhpLsp.framework` | `auto` | `auto`, `laravel`, `symfony`, `magento` or `none` |
| `tuskPhpLsp.diagnostics.enable` | `true` | Built-in checks |
| `tuskPhpLsp.diagnostics.phpstan.enable` | `true` | PHPStan on save |
| `tuskPhpLsp.diagnostics.pint.enable` | `true` | Laravel Pint on save |
| `tuskPhpLsp.excludePaths` | `vendor`, `node_modules`, … | Folders left out of the index |
| `tuskPhpLsp.executablePath` | | Use your own `tusk-php` binary |

Changes apply as you make them. When one needs the server restarted or the window reloaded, Tusk PHP offers to do it.

Every option is in the Settings UI under **Tusk PHP**, and the [configuration guide](https://github.com/Tusk-PHP/lsp/blob/main/docs/configuration.md) covers the project-level `.tusk-php.json`.

## Learn more

- [Documentation](https://github.com/Tusk-PHP/lsp/blob/main/docs/README.md) and [benchmarks](https://github.com/Tusk-PHP/lsp#benchmarks) against Intelephense, Phpactor and others
- [Language server repository](https://github.com/Tusk-PHP/lsp) and its [changelog](https://github.com/Tusk-PHP/lsp/blob/main/CHANGELOG.md)
- [Report an issue with the extension](https://github.com/Tusk-PHP/vscode/issues), or [with the server](https://github.com/Tusk-PHP/lsp/issues)
- [Contributing](https://github.com/Tusk-PHP/vscode/blob/main/CONTRIBUTING.md)

MIT licence.
