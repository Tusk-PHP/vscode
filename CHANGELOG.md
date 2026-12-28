# Changelog

User-facing changes to the **Tusk PHP** VS Code extension — the editor integration
itself (settings, commands, binary handling) and which **Tusk PHP language server**
version each release bundles.

For the language server's own changes — diagnostics, completions, hover, and Laravel /
Symfony intelligence — see the
[Tusk PHP LSP changelog](https://github.com/Tusk-PHP/lsp/blob/main/CHANGELOG.md). Each
release below links the server notes for the version it ships.

This changelog is written for people installing the extension; it does not follow
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) strictly. The format is based on
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-28

Bundles **Tusk PHP language server 1.0.0**, the first stable release —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/1.0.0).

- **Stable from here on**: your settings, the names of the checks and `.tusk-php.json` keep working through every 1.x release.
- **WordPress templates, scripts and styles**: names complete in `get_template_part()`, `wp_enqueue_script()` and the like, and go to the file or to where they're registered.
- **Safer renames**: renaming a member declared by `@method` or `@property` changes its tag, renaming an Eloquent relation changes its method, its property and their uses, and a rename that would hit a file you're still editing is refused.
- **Fast during big searches**: completion and hover stay quick while find references or rename runs, with far less memory.
- **Better types**: `array_map()` callbacks, `@var` above a `foreach`, type aliases built from other aliases and closure parameters with several types.
- Organize Imports no longer removes an import that only a type alias uses.

## [0.25.0] - 2026-12-24

Bundles **Tusk PHP language server 0.25.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.25.0).

- **Settings apply as you change them**: changes to `tuskPhpLsp` settings take effect at once, and Tusk PHP offers a restart or window reload for the few that need one.
- **WordPress hooks**: hook names complete in `add_action()`, `apply_filters()` and the like, go to the call that fires them and show its documentation on hover. Callback parameters are typed from what the hook passes.
- **Pest**: `$this` in a test is your project's test case and traits, and properties set in `beforeEach()` are no longer reported as unknown.
- **More of the errors PHP stops on** show as you type, with PHP's own message and following your project's PHP version.
- **Safer renames**: renaming a class no longer edits unrelated code with the same name, a renamed parameter follows its interfaces and overrides, and renaming to a name that's already taken is refused.
- **Faster**: Laravel projects index sooner the first time, and the first completion or hover after opening a big project comes sooner.
- Packages are found when `composer.json` sets a custom `vendor-dir`.
- Variables assigned at the top level of a file are no longer reported as unused.

## [0.24.0] - 2026-12-23

Bundles **Tusk PHP language server 0.24.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.24.0).
It fixes two security problems in opening projects you don't trust, so update
soon ([advisories](https://github.com/Tusk-PHP/lsp/security/advisories)).

- **Code lens**: reference and implementation counts appear above classes, methods and functions. Click one to list the locations. `tuskPhpLsp.codeLens.enabled` turns them off.
- **Several folders in one window**: every folder of a multi-root workspace is indexed, with its own Composer autoloading, PHP version and framework.
- **Files**: renaming or moving a PHP file or folder updates its namespace, class and references, and a new PHP file starts with its class.
- **Twig templates**: in a Symfony project, the variables your PHP passes a template complete in `.twig` files, show their type on hover and go to their definition. It works with or without a Twig extension, which you still need for highlighting.
- **Drupal routes in YAML**: in `*.routing.yml` and `*.links.{menu,task,action,contextual}.yml` files, route names complete and go to their definition, and controllers and forms go to their class.
- **Livewire**: `wire:` attributes, `$wire`, component tags, events and Volt components complete and navigate, and renaming a component's property or method changes its view too.
- **Drupal**: plugin ids, route names and entity types complete and go to their definition, and `getStorage('node')->load()` is typed.
- Laravel Pint is offered as a formatter for PHP files only, so it no longer competes with your formatter for `composer.json` and YAML files.
- Renaming in YAML files is left to other extensions, which Tusk PHP used to block in the YAML files it handles.
- `phpBinary`, `phpstanPath` and `pintPath` are ignored in a project's `.tusk-php.json`: set them in `tuskPhpLsp.diagnostics.phpstan.path` and `tuskPhpLsp.diagnostics.pint.path` instead.

## [0.23.0] - 2026-12-21

Bundles **Tusk PHP language server 0.23.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.23.0).

- **Drupal**: services from every module's `*.services.yml` are typed in `\Drupal::service()` and `$container->get()`, and hooks link to their `hook_<name>()` documentation and implementations.
- **Shopware 6**: DAL repositories are typed by their entity, and plugin config keys in `SystemConfigService` complete and go to their `config.xml` field.
- **Livewire**: in a component's view, `$this` is the component, with its public and computed properties typed.
- **Symfony and Drupal YAML**: YAML files under `config/` and Drupal's `*.services.yml` files are sent to the language server, so `%parameter%`, `%env(…)%` and `@service` references complete and go to their definition.
- Call hierarchy, linked editing of local variables, Format Document with Laravel Pint, and indexing progress in the status bar.

## [0.22.2] - 2026-12-20

Still bundles **Tusk PHP language server 0.22.0**.

- The question about opening Drupal's `.theme` and `.inc` files as PHP is now a dialog, so it no longer disappears before you can answer it. Cancel asks again the next time the workspace opens.

## [0.22.1] - 2026-12-20

Still bundles **Tusk PHP language server 0.22.0**.

- **Drupal files open as PHP**: `.module`, `.install`, `.profile` and `.engine` files are PHP, and in a Drupal workspace the extension offers to open `.theme` and `.inc` files as PHP too, through the workspace's `files.associations`. Tusk then analyses them like any other PHP file.

## [0.22.0] - 2026-12-20

Bundles **Tusk PHP language server 0.22.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.22.0).

- **Filament**: `$record`, `$get`, `$set` and the other values Filament injects into closures are typed, and `$get()` / `$set()` field paths complete and go to the field.
- **Shopware 6**: shops and plugins are detected and get every Symfony feature; `tuskPhpLsp.framework` now accepts `shopware`.
- **Symfony**: services from `services.xml`, parameters from `config/packages` and bundles, and Twig templates from `twig.paths` folders complete and go to their definition.
- **Drupal**: `.module`, `.install`, `.theme` and other Drupal PHP files are indexed, so their functions resolve.
- **Faster and leaner**: large projects index on several cores, reopening a project reuses a cached index of its Composer dependencies, memory use drops by about a quarter, and find references, rename and go to implementation are much faster.
- Open files refresh their diagnostics when a signature, type or parent class changes in another file.

## [0.21.0] - 2026-12-17

Bundles **Tusk PHP language server 0.21.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.21.0).

- **Symfony**: container parameters and `.env` keys, Twig template names, form type options and Messenger handlers complete and go to their definition. Routes and translations from bundles in `vendor/`, services in `services_<env>.yaml`, and the repositories and factories Sylius generates are known, and a new on-save check reports a dispatched message no handler takes.
- **WordPress**: a template's variables are typed from the `wc_get_template()`, `load_template()` and `get_template_part()` calls that render it.
- **Magento**: `$block` in a template is typed as the block class the layout XML renders it with.
- **Drupal**: sites, and modules, themes and profiles opened on their own, are detected. `tuskPhpLsp.framework` now accepts `drupal`; set it by hand only if detection misses yours.
- Completion is faster on long lines with non-ASCII text.

## [0.20.0] - 2026-12-14

Bundles **Tusk PHP language server 0.20.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.20.0).
Thanks to [@stubbedev](https://github.com/stubbedev), who contributed most of this release's Laravel support, and to [@ChinesePrince07](https://github.com/ChinesePrince07) and [@chenxiaokeng666-prog](https://github.com/chenxiaokeng666-prog) for their first contributions.

- **WordPress**: sites, plugins and themes are detected on their own, `global $wpdb` and core's other globals are typed, and WP-CLI's API is known without installing it. `tuskPhpLsp.framework` now accepts `wordpress`; set it by hand only if detection misses yours.
- **Laravel validation rules, Gate abilities, middleware names and `env()` keys** complete, show on hover and go to their definition, and new on-save checks report misspelt rules, abilities and middleware.
- **Eloquent**: attribute casts type their attribute, to-many relations type their items as the related model, and a model's own collection class types its collections.
- **Symfony**: services follow the environment `APP_ENV` selects, and the services your bundles register (`form.factory`, `router`, …) are known.
- **Magento**: `di.xml` preferences answer an interface's missing methods, and find references lists where `di.xml` names a class.
- **Fewer false warnings** in templates, in files with several namespaces and after `method_exists()` checks, and projects opened through a symbolic link are indexed.

## [0.19.0] - 2026-12-09

Bundles **Tusk PHP language server 0.19.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.19.0).
Thanks to [@stubbedev](https://github.com/stubbedev), who contributed most of this server release.

- **Compile errors as you type**: code PHP parses but refuses to compile is reported with PHP's own message, only on the PHP versions where it fails.
- **PHP's own constants, classes and functions follow your project's PHP version and extensions**, with hover, completion and real signatures for about 2,900 constants and the built-in classes.
- **Faster on large files**: hover, completion, go to definition, references and inlay hints no longer re-parse the file on each request.
- **Types read like your code**: narrowing on comparisons and early returns, types shown as declared (`string|false`, `'asc'|'desc'`), and method chains split over lines typed and completed like any other.
- **Rename** also changes the named arguments that pass a renamed parameter, and **files with several namespaces** resolve names through the block they are in.
- **Laravel**: route names follow their group's prefix, resource routes are registered, and `withSum`/`withAvg` complete the related model's columns.
- **Fewer false warnings**, and undefined and unused variable checks stay quiet where a function reaches its variables by name.
- Removed the `tuskPhpLsp.containerAware` setting, which never had an effect.

## [0.18.0] - 2026-12-01

Bundles **Tusk PHP language server 0.18.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.18.0).
Thanks to [@stubbedev](https://github.com/stubbedev), who contributed to this server release.

- **Syntax errors match PHP's own parser**, for the PHP versions your project runs on, and with PHP's wording.
- **Faster on large projects**: checking a project is almost three times faster, `vendor/` sources no longer stay in memory, typing in a large file sends only the edit, and opening files no longer holds up completion and hover.
- **Find references and rename** keep only what refers to the symbol and follow a method through its interfaces and overrides.
- **More settings and Composer changes apply without a restart**, and PHPStan and Pint runs now time out.
- **Fewer false warnings**, and Doctrine, Eloquent, Symfony and container code are read more accurately, including files that declare several namespaces.
- **Signature help when calling a closure** held in a variable, and PHP 8.6 deprecations.

## [0.17.0] - 2026-11-27

Bundles **Tusk PHP language server 0.17.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.17.0).
Thanks to [@stubbedev](https://github.com/stubbedev), who contributed to this server release.

- **Right columns on lines with non-ASCII text**: after `'Größe'`, an emoji or CJK, hover, go to definition, rename and diagnostics no longer point a few characters too far right, and names with non-ASCII letters such as `$café` work.
- **Changes on disk are picked up**: files changed by a branch switch, a code generator or `composer install`, and a new PHP version in `composer.json` or `.tusk-php.json`, apply without a restart.
- **Hover on a constant** shows its docblock, and column and relation names now complete on query builders held in variables and on typed relations.
- **More accurate answers** for trait `insteadof`/`as` rules, `Class::NAME` versus `Class::$NAME`, bare function calls, Eloquent relation and accessor properties, and document highlights.
- **Faster** workspace symbol search on large projects, which now returns at most the 500 best matches.

## [0.16.0] - 2026-11-25

Bundles **Tusk PHP language server 0.16.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.16.0).
Thanks to [@stubbedev](https://github.com/stubbedev) and [@AJenbo](https://github.com/AJenbo), who contributed to this server release.

- **Type hierarchy**: browse a class's parents, interfaces and traits, and the classes that extend or implement it.
- **Go to declaration** opens the interface, parent class or trait that first declares a method, property or constant, while go to definition keeps opening the implementation.
- **Ignore a diagnostic** with a `// @tusk-ignore` comment (or the new "Ignore … on this line" quick fix), across files with `diagnosticIgnore` rules in `.tusk-php.json`, and through the `@phpstan-ignore` comments a project already has.
- **Clickable links** on `require` and `include` paths, Laravel path helpers such as `base_path('routes/web.php')`, and URLs in comments.
- **New diagnostics**: `unknown-named-argument` for a named argument the callee has no parameter for, and `unused-private-constant` for a private constant nothing reads.
- **Right answers from the first request**: while a project is still being indexed, a class the editor asks about is loaded straight away, so definition, hover and completion work immediately.
- **Fewer false warnings** on real projects, and Symfony translation keys and console command names now complete and link.

## [0.15.0] - 2026-11-22

Bundles **Tusk PHP language server 0.15.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.15.0).

- **Blade views, in full**: hover, completion, go to definition, references and rename work in the PHP inside Blade views. Directives, view names, sections, stacks and components (including Flux and Filament) complete and link, variables passed to a view are typed, and unclosed directives and unknown components are reported.
- **PHP 8.6**: projects on PHP 8.6 get its new syntax (partial function application, parameter doc comments, readonly property defaults), its new functions and classes, and its deprecations.
- **Eloquent static calls** such as `Category::where()` complete and hover with the query builder's methods and keep the model's type, and local scopes (`scopeActive()` or `#[Scope]`) complete on models and their queries.
- **Fewer false warnings** on real projects: about 1,000 fewer across Laravel, Symfony, WordPress and Magento 2, from classes in PSR-0 and optional Composer packages, plain PHP views, and private members used by traits.

## [0.14.0] - 2026-11-18

Bundles **Tusk PHP language server 0.14.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.14.0).

- **Typing no longer waits for diagnostics**: they're worked out once you pause, so completion and hover answer straight away, even in files thousands of lines long.
- **Fewer false warnings**: a variable assigned in different branches, checked with `instanceof`, caught in `catch (A|B $e)` or guarded by `method_exists()` now has the type PHP gives it, in hover and completion too.
- **Too few arguments** to a function or method are reported, since PHP throws on them. Calls inside a version check (`version_compare()`, `PHP_VERSION_ID`) are left alone.
- **Class completion no longer adds a clashing import**: when the short name is already taken, the class is imported under an alias (`use Illuminate\Foundation\Auth\User as UserAuth;`). The new **Auto Import: Alias Style** setting (`tuskPhpLsp.autoImport.aliasStyle`) picks `suffix`, `prefix` or `fullyQualified`.

## [0.13.0] - 2026-11-09

Bundles **Tusk PHP language server 0.13.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.13.0).

- **Generics**: types written in PHPDoc the way PHPStan reads them (`Collection<int, User>`, `@template`, `@extends`, `class-string<T>`, closures, conditional return types, `@phpstan-assert`) now carry through hover, completion and diagnostics, so Laravel's collections and query builders, Symfony's messenger and PHPUnit assertions are typed.
- **Diagnostics are 3–4× faster** on large files, and report fewer false warnings.
- **Long completion lists open faster**: the server sends a member's documentation and signature only when you select it in the list, which VS Code asks for on its own.

## [0.12.0] - 2026-11-09

Bundles **Tusk PHP language server 0.12.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.12.0).

- **Blade views** are sent to the language server when a Blade extension (such as Laravel's) gives them the `blade` language, so their PHP gets the same diagnostics as with no Blade extension installed. The bundled server reads Blade as Blade.
- `tuskPhpLsp.framework` now accepts `magento`. Magento 2 projects are detected on their own with the default `auto`; set it by hand only if detection misses yours.
- **No file limit by default**: `tuskPhpLsp.maxIndexFiles` now defaults to `0`, so the language server indexes your whole project, including large ones such as Magento 2. Set a number only if the server uses too much memory. The extension now passes this setting on only when you set it; in the browser the server keeps its own limit of 10,000 files.

## [0.11.1] - 2026-11-02

Bundles **Tusk PHP language server 0.11.1** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.11.1).

- **Runs in the browser**: on vscode.dev and github.dev, the extension runs the language server as WebAssembly, with completion, hover, navigation and built-in diagnostics. PHPStan, Pint and test coverage stay desktop-only, and the first run asks to install Microsoft's WebAssembly Execution Engine extension. The server is limited to 512 MB there and isn't restarted automatically if it stops; use **Tusk PHP: Restart Server**.

## [0.11.0] - 2026-11-02

Bundles **Tusk PHP language server 0.11.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.11.0).

## [0.10.0] - 2026-10-30

Bundles **Tusk PHP language server 0.10.0** —
[what's new in the server](https://github.com/Tusk-PHP/lsp/releases/tag/0.10.0). The extension
skipped a 0.9.0 release, so this is also the first to include
[server 0.9.0](https://github.com/Tusk-PHP/lsp/releases/tag/0.9.0).

- Show a one-time **"what's new"** prompt after the extension updates, linking to this
  changelog (VS Code only).
- **Test coverage in VS Code's own coverage UI** — covered and uncovered lines and methods
  from the Clover report your tests last wrote (`--coverage-clover clover.xml`). Tusk PHP
  reads the report and never runs your tests. It loads on its own and follows new reports,
  or run *Tusk PHP: Show Test Coverage*. Files that changed since the report are hidden
  until you re-run your tests, and code the report doesn't mention is left unmarked. With
  the PHPUnit extension (`recca0120.vscode-phpunit`) installed, its coverage is left alone
  until you run the command. With your own server build (`tuskPhpLsp.executablePath`), it needs 0.10.0 or newer.
- New `tuskPhpLsp.coverage.reportPath` setting, for reports the server doesn't find on its own.
- Requires VS Code 1.88 or newer.
- **Namespace commands** — *Copy Namespace* and *Move to Namespace…*, plus an automatic
  prompt to update a file's namespace when you move or rename it in the explorer.
- **`composer.json` intelligence** — hover cards on `require` / `require-dev` packages,
  with an option to open a package's Packagist page on Cmd+Click.
- **php.net manual links** — hover on built-in PHP symbols links to the manual, with a
  configurable locale and an option to open the page on Cmd+Click.
- **PHPStan & Laravel Pint diagnostics** on save, auto-detecting `vendor/bin` binaries
  with overrides for paths, config files, and PHPStan level.
- **Zero-setup server** — the matching language-server binary is downloaded and verified
  automatically; set `tuskPhpLsp.executablePath` to use your own build, or rely on one
  found on your `PATH`.
- Reliable startup over **Remote-SSH** and on Windows, with checksum-verified binary
  downloads.
