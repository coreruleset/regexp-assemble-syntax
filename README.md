# RegExp Assemble Syntax

This is a VSCode language extension built for working with the regex-assembly (`.ra`) files used in [coreruleset](https://github.com/coreruleset/coreruleset) and processed by [crs-toolchain](https://github.com/coreruleset/crs-toolchain).

## Features

Syntax highlighting for all regex-assembly directives (comments, flags, prefix/suffix, `assemble`, `define`, `include`, `include-except`, `cmdline` and named assemblies), `{{definition}}` references and the regular expressions themselves. See the [regex-assembly documentation](https://coreruleset.org/docs/development/regex_assembly/) for the syntax.

## Development

Edit `syntaxes/ra.tmLanguage.yaml`, then run `npm run build` to regenerate `syntaxes/ra.tmLanguage.json`. The tests fail if the two differ.

## Installation

Install [RegExp-Assemble Syntax](https://marketplace.visualstudio.com/items?itemName=OWASPCRS.regexp-assemble-syntax) from the Visual Studio Marketplace or [Open VSX](https://open-vsx.org/extension/OWASPCRS/regexp-assemble-syntax) (VSCodium and other VS Code forks), or download the `.vsix` file from the [latest release](https://github.com/coreruleset/regexp-assemble-syntax/releases/latest) and install it:

```
code --install-extension regexp-assemble-syntax-<version>.vsix
```

## Releases

Releases are cut by [release-please](https://github.com/googleapis/release-please) from [Conventional Commits](https://www.conventionalcommits.org/) on `main`: `fix:` and `feat:` commits open a release PR, and merging it tags the release, attaches the packaged `.vsix` and publishes it to the Marketplace and Open VSX.

