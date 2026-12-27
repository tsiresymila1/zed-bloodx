# `.bloodx` for Zed

`.bloodx` is [Blood](https://github.com/anomalyco/blood) with JSX-like markup, for web apps built with [VeinJs](https://veinjs.vercel.app).

- Highlighting, indentation, matching brackets and an outline
- Errors from `vein check`, under the code you wrote, when you open or save a file
- Completion for your components and their props, HTML, `action.`, `to.` links and hooks, the names in scope, and after a dot the methods and fields of the value
- Formatting: indentation, spaces and empty lines
- Hover: the signature and the documentation of a function, a component or a type, and where a local name's value comes from
- Go to definition and find all references

In a VeinJs app this works in plain `.blood` files too. Their highlighting comes from Blood's own extension.

It isn't in Zed's list yet. Until then:

```sh
git clone --depth 1 https://github.com/tsiresymila1/zed-bloodx
```

In Zed, open the command palette (`Cmd+Shift+P`), run **zed: install dev extension**, and choose the folder. The first time takes a few minutes, as Zed compiles the grammar. It needs [Rust from rustup](https://rustup.rs) for that.

## Settings

The language server runs `vein` from your `PATH` or `~/.blood/bin`. If yours is elsewhere:

```json
"lsp": { "vein-lsp": { "initialization_options": { "path": "/full/path/to/vein" } } }
```

It is [one JavaScript file](https://github.com/tsiresymila1/vein/tree/main/editors/lsp), downloaded from the releases of vein, and runs with Zed's Node.js.

## Working on it

`grammar/grammar.js` adds the markup to `grammar/blood.js`, Blood's own grammar, unchanged.

```sh
cd grammar
npm install --no-save tree-sitter-cli
npx tree-sitter generate && npx tree-sitter test
```

Then commit, and put that commit's hash in `extension.toml`. Blood's grammar and queries are © Anomaly, under the MIT license, like the rest.
