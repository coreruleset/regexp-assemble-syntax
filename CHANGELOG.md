# Change Log

All notable changes to the "regexp-assemble-syntax" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [Unreleased]

- Initial release
- Highlight all current crs-toolchain directives: `include-except`, `cmdline` (with `@`/`~` modifiers and `'` verbatim entries), `include -- old new` replacements, `{{definition}}` references, named assembly labels and flag values
- Fix hex escapes, anchors, exact quantifiers, set ranges and group assertions in regular expressions
- Fix the comment toggle (`##!`) and fold only `assemble`/`cmdline` blocks, including nested ones
- Stop associating `.data` files, which CRS uses for plain word lists
- Generate the JSON grammar from the YAML source with `npm run build`