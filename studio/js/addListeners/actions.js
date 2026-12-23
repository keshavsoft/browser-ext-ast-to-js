import estreePrinter from "../../../lib/estree-printer.js";
import * as acorn from "../../../lib/acorn.js";
import { normalizeToProgram } from "../ast/normalizeAst.js";

export const createActions = ({ editors, els }) => {
  let activeIndex = -1;
  let currentSuggestions = [];

  const setStatus = (text) => {
    els.statusEl.textContent = text;
  };

  const resolvePath = (obj, path) => {
    const clean = (path || "$").trim();
    if (!clean || clean === "$") return obj;
    const parts = clean
      .replace(/^\$\.?/, "")
      .split(".")
      .filter(Boolean);
    return parts.reduce((acc, key) => (acc != null ? acc[key] : undefined), obj);
  };

  const getHint = (val) => {
    if (val === null) return "null";
    if (Array.isArray(val)) return `array(${val.length})`;
    if (typeof val === "object") {
      if (val.type === "Program") return "AST Program";
      if (typeof val.type === "string") return `AST ${val.type}`;
      return `object(${Object.keys(val).length})`;
    }
    return typeof val;
  };

  const closeSuggestions = () => {
    activeIndex = -1;
    currentSuggestions = [];
    els.suggestionsListEl.hidden = true;
    els.suggestionsListEl.replaceChildren();
    els.jsonPathInputEl.setAttribute("aria-expanded", "false");
  };

  const getSuggestions = (rootObj, rawQuery) => {
    const query = (rawQuery || "$").trim();
    const normalized = query.startsWith("$") ? query : `$.${query}`;
    const lastDot = normalized.lastIndexOf(".");
    const parentPath = lastDot <= 0 ? "$" : normalized.slice(0, lastDot);
    const partial = lastDot === -1 ? "" : normalized.slice(lastDot + 1).toLowerCase();

    const parentVal = resolvePath(rootObj, parentPath);
    if (!parentVal || typeof parentVal !== "object" || Array.isArray(parentVal)) {
      return [];
    }

    return Object.keys(parentVal)
      .filter((key) => key.toLowerCase().startsWith(partial))
      .slice(0, 30)
      .map((key) => ({
        label: key,
        path: `${parentPath}.${key}`,
        hint: getHint(parentVal[key])
      }));
  };

  const highlightOption = (nextIndex) => {
    const options = Array.from(els.suggestionsListEl.querySelectorAll(".jsonpath-option"));
    if (options.length === 0) return;
    activeIndex = (nextIndex + options.length) % options.length;
    options.forEach((opt, idx) => {
      opt.classList.toggle("is-active", idx === activeIndex);
      if (idx === activeIndex) opt.scrollIntoView({ block: "nearest" });
    });
  };

  const runShowPath = () => {
    const path = els.jsonPathInputEl.value.trim() || "$";
    els.selectedPathEl.textContent = path;

    try {
      const source = JSON.parse(editors.source.getValue());
      const result = resolvePath(source, path);
      if (result === undefined) {
        els.matchBadgeEl.textContent = "0 matches";
        editors.result.setValue("null");
        return;
      }
      els.matchBadgeEl.textContent = "1 match";
      editors.result.setValue(JSON.stringify(result, null, 2));
      setStatus("Filtered JSON");
    } catch (err) {
      els.matchBadgeEl.textContent = "invalid json";
      editors.result.setValue(`// ${err.message}`);
    }
  };

  const applySuggestion = (path) => {
    els.jsonPathInputEl.value = path;
    runShowPath();
    updateSuggestions();
    els.jsonPathInputEl.focus();
  };

  const updateSuggestions = () => {
    try {
      const source = JSON.parse(editors.source.getValue());
      const items = getSuggestions(source, els.jsonPathInputEl.value);
      currentSuggestions = items;
      activeIndex = -1;
      els.suggestionsListEl.replaceChildren();

      if (items.length === 0) {
        closeSuggestions();
        return;
      }

      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "jsonpath-option";
        li.setAttribute("role", "option");

        const label = document.createElement("span");
        label.textContent = item.label;

        const hint = document.createElement("span");
        hint.className = "jsonpath-option-hint";
        hint.textContent = item.hint;

        li.append(label, hint);
        li.addEventListener("mousedown", (e) => {
          e.preventDefault();
          applySuggestion(item.path);
        });
        els.suggestionsListEl.append(li);
      });

      els.suggestionsListEl.hidden = false;
      els.jsonPathInputEl.setAttribute("aria-expanded", "true");
    } catch {
      closeSuggestions();
    }
  };

  const buildJsAction = () => {
    try {
      const candidateText = editors.result.getValue().trim() || editors.source.getValue().trim();
      const parsed = JSON.parse(candidateText);
      const normalized = normalizeToProgram(parsed);

      if (!normalized.ok) {
        editors.js.setValue(normalized.reason);
        setStatus(normalized.label);
        return;
      }

      editors.js.setValue(estreePrinter(normalized.program));
      setStatus(normalized.label);
    } catch (err) {
      editors.js.setValue(`// ${err.message}`);
      setStatus("Build JS failed");
    }
  };

  const jsToAstAction = () => {
    const code = editors.js.getValue().trim();
    if (!code) {
      setStatus("Enter JS first");
      return;
    }
    try {
      const ast = acorn.parse(code, {
        ecmaVersion: "latest",
        sourceType: "module",
        locations: true
      });
      editors.result.setValue(JSON.stringify(ast, null, 2));
      els.selectedPathEl.textContent = "Acorn AST";
      els.matchBadgeEl.textContent = "Program";
      setStatus("Built Acorn AST");
    } catch (err) {
      editors.result.setValue(`// ${err.message}`);
      setStatus("Invalid JS");
    }
  };

  const copyText = async (text, label) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setStatus(`Copied ${label}`);
  };

  const loadUrlAction = async () => {
    const urlInput = document.getElementById("sourceUrlInputId");
    const url = urlInput?.value.trim();
    if (!url) {
      setStatus("Enter a JSON URL first");
      return;
    }
    try {
      setStatus("Loading URL...");
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      editors.source.setValue(JSON.stringify(json, null, 2));
      runShowPath();
      updateSuggestions();
      setStatus("Loaded JSON from URL");
    } catch (err) {
      setStatus(`URL load failed: ${err.message}`);
    }
  };

  return {
    loadUrlAction,
    showPathAction: () => {
      runShowPath();
      closeSuggestions();
    },
    buildJsAction,
    jsToAstAction,
    copyJsonAction: () => copyText(editors.result.getValue(), "JSON"),
    copyJsAction: () => copyText(editors.js.getValue(), "JS"),
    updateSuggestions,
    closeSuggestions,
    handleJsonPathInput: () => {
      runShowPath();
      updateSuggestions();
    },
    handleJsonPathKeydown: (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (currentSuggestions.length === 0) updateSuggestions();
        highlightOption(activeIndex + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (currentSuggestions.length === 0) updateSuggestions();
        highlightOption(activeIndex <= 0 ? currentSuggestions.length - 1 : activeIndex - 1);
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (activeIndex >= 0 && currentSuggestions[activeIndex]) {
          applySuggestion(currentSuggestions[activeIndex].path);
          return;
        }
        runShowPath();
        closeSuggestions();
      } else if (event.key === "Escape") {
        closeSuggestions();
      }
    }
  };
};
