# Blood and `.bloodx` for Zed

Highlighting, indentation, matching brackets and an outline for [Blood](https://github.com/anomalyco/blood), and for `.bloodx`: Blood with JSX-like markup, for apps built with [VeinJs](https://veinjs.vercel.app).

It isn't in Zed's list of extensions yet. Until then:

```sh
git clone --depth 1 https://github.com/tsiresymila1/zed-bloodx
```

In Zed, open the command palette (`Cmd+Shift+P`), run **zed: install dev extension**, and choose the folder. The first time takes a few minutes: Zed compiles both grammars. It needs [Rust from rustup](https://rustup.rs) for that.

Errors and completion are only in [the extension for VS Code](https://veinjs.vercel.app/start#set-up-your-editor) so far.

## Working on it

`grammar/grammar.js` adds the markup to `grammar/blood.js`, Blood's own grammar, unchanged.

```sh
cd grammar
npm install --no-save tree-sitter-cli
npx tree-sitter generate && npx tree-sitter test
npx tree-sitter parse -q -s path/to/app/**/*.bloodx
```

Then commit, and put that commit's hash in `extension.toml`.

Blood's grammar and queries are © Anomaly, under the MIT license, like the rest.
