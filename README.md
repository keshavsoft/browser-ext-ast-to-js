# browser-ext-ast-to-js

A lightweight **Manifest V3** browser extension (Chrome, Edge & Firefox) that reads **ESTree AST JSON** from any **Monaco Editor** on the active tab, filters it with **JSONPath**, and converts both full **templates** and bare **snippets** into **JavaScript** using [`estree-printer`](https://github.com/keshavsoft/estree-printer) — all running locally with **CodeMirror 6** and zero network requests.

## Links

- **GitHub:** https://github.com/keshavsoft/browser-ext-ast-to-js
- **Issues:** https://github.com/keshavsoft/browser-ext-ast-to-js/issues
- **GitHub Pages:** https://keshavsoft.github.io/browser-ext-ast-to-js/
- **Companion Repos:**
  - Templates (`Program` ASTs): https://github.com/keshavsoft/json-api-builder-input-templates
  - Snippets (spliceable statement ASTs): https://github.com/keshavsoft/json-api-builder-input-snippets
  - ESTree Printer: https://github.com/keshavsoft/estree-printer

## The Story & Purpose

When building AST-based code generators (like KeshavSoft JSON API Builder), pages often display large ESTree JSON payloads inside Monaco Editors:

- **Templates** are complete ESTree `Program` nodes (`{ type: "Program", body: [...] }`).
- **Snippets** are bare ESTree statement/declaration nodes (single node like `ImportDeclaration`, or an array of nodes) meant to be spliced into a template's `body`.

Instead of forcing snippet repos to wrap every node in `Program`, this extension normalizes the input right before printing (`studio/js/ast/normalizeAst.js`):

1. **`Program` node** → treated as a `template` and printed as-is.
2. **Array of ESTree nodes** → treated as a `snippet-list` and wrapped in a synthetic `Program`.
3. **Single ESTree node** → treated as a `snippet` and wrapped in a synthetic `Program`.

## Features

- **Active Tab Capture:** Detects all Monaco Editors on the active tab (`window.monaco.editor.getModels()`) from the popup.
- **CodeMirror 6 Studio (MV3-safe, local bundle):**
  - Left pane: **Source JSON** with JSONPath combobox & autocomplete.
  - Middle pane: **Filtered JSON / ESTree AST** with line numbers & collapsible folding arrows.
  - Right pane: **JavaScript** output with syntax highlighting, `estree-printer` (**Build JS**), and `acorn` (**JS → AST**).
- **100% Local & Fast:** `codemirror.js`, `estree-printer.js`, and `acorn.js` are bundled locally inside `lib/` — no CDN, no Web Workers, zero CSP headaches.
- **Modular Architecture:** Both `popup/` and `studio/` use the declarative `bindings.json` + `actions.js` pattern.

## Project Structure

```text
browser-ext-ast-to-js/
├── manifest.json                      # Manifest V3 configuration
├── lib/
│   ├── acorn.js                       # JS -> ESTree parser
│   ├── codemirror.js                  # Local CodeMirror 6 bundle (JSON + JS + folding)
│   └── estree-printer.js              # ESTree -> JS printer
├── popup/
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   └── addListeners/
│       ├── index.js                   # Binds bindings.json to actions
│       ├── bindings.json              # Declarative event-to-action map
│       ├── actions.js                 # Action orchestration
│       ├── ast/                       # buildAst.js, buildJs.js
│       ├── clipboard/                 # copyAst.js, copyJs.js
│       ├── dom/elements.js
│       ├── monaco/                    # readMonaco.js, selectModel.js
│       ├── state/models.js
│       └── ui/                        # openStudio.js, switchTab.js
└── studio/
    ├── index.html                     # 3-pane CodeMirror 6 Studio
    ├── styles/index.css
    └── js/
        ├── index.js                   # Entry point (loads chrome.storage.local)
        ├── editors/index.js           # Creates Source, Result, and JS CodeMirror editors
        ├── ast/normalizeAst.js        # Template / snippet / snippet-list normalizer
        └── addListeners/
            ├── index.js               # Binds bindings.json to actions
            ├── bindings.json          # Declarative event-to-action map
            └── actions.js             # JSONPath, Build JS, JS -> AST, Copy actions
```

## Load Locally

### Chrome / Edge
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select `browser-ext-ast-to-js/`

### Firefox
1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on...**
3. Select `browser-ext-ast-to-js/manifest.json`
