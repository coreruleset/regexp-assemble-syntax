# RegExp Assemble Syntax

This is a VSCode language extension built for working with the regex-assembly (`.ra`) files used in [coreruleset](https://github.com/coreruleset/coreruleset) and processed by [crs-toolchain](https://github.com/coreruleset/crs-toolchain).

## Features

Syntax highlighting for all regex-assembly directives (comments, flags, prefix/suffix, `assemble`, `define`, `include`, `include-except`, `cmdline` and named assemblies), `{{definition}}` references and the regular expressions themselves. See the [regex-assembly documentation](https://coreruleset.org/docs/development/regex_assembly/) for the syntax.

## Development

Edit `syntaxes/ra.tmLanguage.yaml`, then run `npm run build` to regenerate `syntaxes/ra.tmLanguage.json`. The tests fail if the two differ.

## Installation

Clone the repository to the `~/.vscode/extensions` folder.

```
git clone https://github.com/coreruleset/regexp-assemble-syntax ~/.vscode/extensions/coreruleset.regexp-assemble-syntax-0.0.1/
```

Then reload VSCode: <kbd>Ctrl</kbd> + <kbd>SHIFT</kbd> + <kbd>P</kbd>, "Reload Window", <kbd>Enter</kbd>.

