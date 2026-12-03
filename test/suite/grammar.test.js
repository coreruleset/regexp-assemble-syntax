const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vscodeTextmate = require('vscode-textmate');
const oniguruma = require('vscode-oniguruma');

const grammarPath = path.resolve(__dirname, '../../syntaxes/ra.tmLanguage.json');
const languageConfigurationPath = path.resolve(__dirname, '../../language-configuration.json');
let grammarPromise;

async function loadGrammar() {
  if (grammarPromise) {
    return grammarPromise;
  }

  const wasmPath = require.resolve('vscode-oniguruma/release/onig.wasm');
  const wasmBin = fs.readFileSync(wasmPath);
  await oniguruma.loadWASM(wasmBin.buffer.slice(wasmBin.byteOffset, wasmBin.byteOffset + wasmBin.byteLength));

  const registry = new vscodeTextmate.Registry({
    onigLib: Promise.resolve({
      createOnigScanner: (sources) => new oniguruma.OnigScanner(sources),
      createOnigString: (string) => new oniguruma.OnigString(string),
    }),
    loadGrammar: async (scopeName) => {
      if (scopeName !== 'source.ra') {
        return null;
      }

      return JSON.parse(fs.readFileSync(grammarPath, 'utf8'));
    },
  });

  grammarPromise = registry.loadGrammar('source.ra');
  return grammarPromise;
}

// Returns the scopes of the token at the first occurrence of `text` in the
// last line, tokenizing all lines in order so block state carries over.
async function scopesAt(lines, text) {
  const grammar = await loadGrammar();
  let ruleStack = vscodeTextmate.INITIAL;
  let tokens;
  for (const line of lines) {
    ({ tokens, ruleStack } = grammar.tokenizeLine(line, ruleStack));
  }
  const line = lines[lines.length - 1];
  const index = line.indexOf(text);
  assert.notStrictEqual(index, -1, `"${text}" not in "${line}"`);
  return tokens.find((token) => token.startIndex <= index && index < token.endIndex).scopes;
}

suite('Grammar and language configuration', () => {
  test('defines the expected comment and folding markers', () => {
    const configuration = JSON.parse(fs.readFileSync(languageConfigurationPath, 'utf8'));
    const start = new RegExp(configuration.folding.markers.start);
    const end = new RegExp(configuration.folding.markers.end);

    assert.strictEqual(configuration.comments.lineComment, '##!');
    assert.ok(start.test('##!> assemble'));
    assert.ok(start.test('  ##!> assemble'));
    assert.ok(start.test('##!> cmdline unix'));
    assert.ok(!start.test('##!> define name value'));
    assert.ok(!start.test('##!> include file'));
    assert.ok(end.test('  ##!<'));
  });

  test('only associates .ra files', () => {
    const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../package.json'), 'utf8'));

    assert.deepStrictEqual(manifest.contributes.languages[0].extensions, ['.ra']);
  });

  test('JSON grammar is generated from the YAML source', () => {
    const yaml = require('js-yaml');
    const source = yaml.load(fs.readFileSync(path.resolve(__dirname, '../../syntaxes/ra.tmLanguage.yaml'), 'utf8'));

    assert.deepStrictEqual(JSON.parse(fs.readFileSync(grammarPath, 'utf8')), source);
  });

  const cases = [
    [['##!+ is'], 'is', 'constant.language.flag.ra'],
    [['##!+ x'], 'x', 'invalid.illegal.flag.ra'],
    [['##!> assemble'], 'assemble', 'keyword.control.directive.ra'],
    [['  ##!=< my-label'], 'my-label', 'entity.name.label.ra'],
    [['  ##!=> my-label'], 'my-label', 'entity.name.label.ra'],
    [['##!> define ws [\\s]+'], 'ws', 'variable.other.define'],
    [['##!> include sql-functions -- old new'], 'sql-functions', 'string.unquoted.filename.ra'],
    [['##!> include sql-functions -- old new'], '--', 'keyword.operator.replacement.ra'],
    [['##!> include-except windows-commands 932370-exclusions'], 'include-except', 'keyword.control.directive.ra'],
    [['##!> include-except windows-commands 932370-exclusions'], '932370-exclusions', 'string.unquoted.filename.ra'],
    [['##!> cmdline windows'], 'cmdline', 'keyword.control.directive.ra'],
    [['##!> cmdline windows'], 'windows', 'constant.language.platform.ra'],
    [['##!> cmdline unix', '  del@'], '@', 'keyword.operator.cmdline-modifier.ra'],
    [['##!> cmdline unix', '  python~'], '~', 'keyword.operator.cmdline-modifier.ra'],
    [['##!> cmdline unix', "  'literal"], "'literal", 'string.quoted.single.ra'],
    [['##!> cmdline unix', '  ##!> include-except unix-shell-upto3 unix-shell-fps-pl1'], 'unix-shell-upto3', 'string.unquoted.filename.ra'],
    [['{{keyword}}benchmark'], '{{keyword}}', 'variable.other.define'],
    [['\\x0b'], '\\x0b', 'constant.character.escape.regexp'],
    [['foo^'], '^', 'keyword.control.anchors.regexp'],
    [['\\bfoo'], '\\b', 'keyword.control.anchors.regexp'],
    [['[a-z]'], 'a-z', 'constant.other.range.regexp'],
    [['[\\x00-\\x1f]'], '\\x00-\\x1f', 'constant.other.range.regexp'],
    [['##!^ (?i)'], '(?i)', 'constant.other.assertion.regexp'],
    [['(?:a)'], '?:', 'constant.other.assertion.regexp'],
    [['b{3}'], '{3}', 'keyword.operator.quantifier.regexp'],
    [['##!$ )'], '##!$', 'keyword.block.suffix'],
    [['##!$ \\b'], '\\b', 'keyword.control.anchors.regexp'],
    [['  ##!=>'], '##!=>', 'keyword.block.output'],
    [['##!> define ws [\\s]+'], '\\s', 'keyword.control.character-class.regexp'],
    [['[[:alpha:]]'], '[:alpha:]', 'constant.other.posix-class.regexp'],
    [['(?P<name>a)'], '?P<name>', 'constant.other.assertion.regexp'],
    [['a|b'], '|', 'keyword.operator.regexp'],
    [['##!> cmdline unix', '  ##! comment'], '##! comment', 'comment.line.ra'],
  ];

  for (const [lines, text, scope] of cases) {
    test(`scopes "${text}" in "${lines[lines.length - 1]}" as ${scope}`, async () => {
      assert.ok((await scopesAt(lines, text)).includes(scope));
    });
  }

  test('does not treat @ outside cmdline blocks as a modifier', async () => {
    const scopes = await scopesAt(['##!> cmdline unix', '  del@', '##!<', 'del@'], '@');

    assert.ok(!scopes.includes('keyword.operator.cmdline-modifier.ra'));
  });

  test('does not carry an unclosed group into the next line', async () => {
    assert.ok(!(await scopesAt(['##!^ (', 'foo'], 'foo')).includes('string.regexp.group'));
  });

  test('does not treat a flag group as an open group', async () => {
    assert.ok(!(await scopesAt(['(?i)foo'], 'foo')).includes('string.regexp.group'));
  });

  // RA_CORPUS points at a directory of real .ra files, e.g. coreruleset's regex-assembly.
  test('tokenizes every file in RA_CORPUS cleanly', async function () {
    const root = process.env.RA_CORPUS;
    if (!root) {
      this.skip();
    }

    const grammar = await loadGrammar();
    const files = fs.readdirSync(root, { recursive: true }).filter((file) => file.endsWith('.ra'));
    const problems = [];
    assert.ok(files.length > 0, `no .ra files in ${root}`);

    for (const file of files) {
      let ruleStack = vscodeTextmate.INITIAL;
      fs.readFileSync(path.join(root, file), 'utf8').split('\n').forEach((line, index) => {
        let tokens;
        ({ tokens, ruleStack } = grammar.tokenizeLine(line, ruleStack));
        const where = `${file}:${index + 1}: ${line.trim()}`;
        if (tokens.some((token) => token.scopes.some((scope) => scope.startsWith('invalid')))) {
          problems.push(`invalid token, ${where}`);
        }
        const first = tokens.find((token) => token.startIndex === line.search(/\S/));
        if (/^\s*##!/.test(line) && first && first.scopes.length === 1) {
          problems.push(`unscoped directive, ${where}`);
        }
      });
      if (ruleStack.depth > 1) {
        problems.push(`block still open at end of file, ${file}`);
      }
    }

    assert.deepStrictEqual(problems, []);
  });

  test('tokenizes line comments', async () => {
    const grammar = await loadGrammar();
    const result = grammar.tokenizeLine('##! comment');

    assert.ok(result.tokens.some((token) => token.scopes.includes('comment.line.ra')));
  });

  test('tokenizes block markers', async () => {
    const grammar = await loadGrammar();
    const result = grammar.tokenizeLine('##!> assemble');

    assert.ok(result.tokens.some((token) => token.scopes.includes('keyword.block.start')));
  });

  test('tokenizes regular expression groups', async () => {
    const grammar = await loadGrammar();
    const result = grammar.tokenizeLine('(foo)');

    assert.ok(result.tokens.some((token) => token.scopes.includes('string.regexp.group')));
  });
});
