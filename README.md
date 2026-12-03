<p align="center">
  <img src="images/icon.png" alt="CRS logo" width="96">
</p>

<h1 align="center">RegExp-Assemble Syntax</h1>

<p align="center">
  ✨ Syntax highlighting for the regex-assembly (<code>.ra</code>) files behind the <a href="https://github.com/coreruleset/coreruleset">OWASP CRS</a> rules ✨
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=OWASPCRS.regexp-assemble-syntax"><img src="https://img.shields.io/visual-studio-marketplace/v/OWASPCRS.regexp-assemble-syntax?label=VS%20Marketplace" alt="VS Marketplace"></a>
  <a href="https://open-vsx.org/extension/OWASPCRS/regexp-assemble-syntax"><img src="https://img.shields.io/open-vsx/v/OWASPCRS/regexp-assemble-syntax?label=Open%20VSX" alt="Open VSX"></a>
  <a href="https://github.com/coreruleset/regexp-assemble-syntax/actions/workflows/ci.yml"><img src="https://github.com/coreruleset/regexp-assemble-syntax/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

## 🎨 Features

Regex-assembly files are compiled into the CRS rules' regular expressions by [crs-toolchain](https://github.com/coreruleset/crs-toolchain). This extension highlights:

- 💬 comments (`##!`) and flags (`##!+ i`)
- 🧩 prefixes and suffixes (`##!^`, `##!$`)
- 🧱 blocks: `assemble`, `cmdline unix|windows`, with folding
- 📦 `define`, `include` and `include-except` directives
- 🏷️ named assemblies (`##!=<`, `##!=>`) and `{{definition}}` references
- 🔍 the regular expressions themselves: groups, sets, escapes, anchors and quantifiers

```
##! Matches SQL sleep/benchmark calls
##!+ i
##!> define keyword (?:select|insert)\s+

##!> assemble
  {{keyword}}benchmark
  {{keyword}}sleep
##!<
```

See the [regex-assembly documentation](https://coreruleset.org/docs/development/regex_assembly/) for the full syntax.

## 🚀 Installation

Install **RegExp-Assemble Syntax** from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=OWASPCRS.regexp-assemble-syntax) or [Open VSX](https://open-vsx.org/extension/OWASPCRS/regexp-assemble-syntax) (VSCodium and other VS Code forks).

Or download the `.vsix` from the [latest release](https://github.com/coreruleset/regexp-assemble-syntax/releases/latest) and install it:

```
code --install-extension regexp-assemble-syntax-<version>.vsix
```

## 🛠️ Development

Edit `syntaxes/ra.tmLanguage.yaml`, then run `npm run build` to regenerate `syntaxes/ra.tmLanguage.json`. The tests fail if the two differ.

## 📦 Releases

Releases are cut by [release-please](https://github.com/googleapis/release-please) from [Conventional Commits](https://www.conventionalcommits.org/) on `main`: `fix:` and `feat:` commits open a release PR, and merging it tags the release, attaches the packaged `.vsix` and publishes it to the Marketplace and Open VSX.

---

<p align="center">Made with 🛡️ by the <a href="https://coreruleset.org">OWASP CRS</a> team</p>
