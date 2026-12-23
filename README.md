# browser-ext-ast-to-js

A lightweight Manifest V3 browser extension (Chrome & Firefox) that reads **ESTree AST JSON** from any **Monaco Editor** on the active tab and converts it into **JavaScript** using [`estree-printer`](https://github.com/keshavsoft/estree-printer).

## Purpose

When working with AST-based code generators (such as KeshavSoft's JSON API Builder), pages often display one or more Monaco Editors containing ESTree AST JSON. This extension lets you:

1. **Detect all Monaco Editors** on the active page (`window.monaco.editor.getModels()`).
2. **Select any editor** from a dropdown in the popup.
3. **Validate & convert** ESTree `Program` AST JSON to formatted JavaScript using `estree-printer` (bundled locally—no external network requests required).
4. **Copy** the generated JavaScript with one click.

## Project Structure

```text
browser-ext-ast-to-js/
├── manifest.json                 # Manifest V3 configuration
├── lib/
│   └── estree-printer.js         # Local estree-printer bundle
└── popup/
    ├── popup.html                # Popup UI
    ├── popup.css                 # Popup styles
    ├── popup.js                  # Entry point
    └── addListeners/
        ├── index.js              # Binds bindings.json to actions
        ├── bindings.json         # Declarative event-to-action map
        ├── actions.js            # Action orchestration
        ├── ast/buildJs.js        # ESTree AST -> JS conversion
        ├── clipboard/copyJs.js   # Clipboard copy helper
        ├── dom/elements.js       # DOM element getters & status
        ├── monaco/
        │   ├── readMonaco.js     # Reads Monaco models from active tab (MAIN world)
        │   └── selectModel.js    # Loads selected model into AST input
        └── state/models.js       # Holds detected Monaco models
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
# browser-ext-ast-to-js
