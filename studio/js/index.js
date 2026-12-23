import estreePrinter from "../../lib/estree-printer.js";
import * as acorn from "../../lib/acorn.js";

const jsonPathInputEl = document.getElementById("jsonPathInputId");
const suggestionsListEl = document.getElementById("jsonPathSuggestionsId");
const selectedPathEl = document.getElementById("selectedPathId");
const matchBadgeEl = document.getElementById("matchBadgeId");
const statusEl = document.getElementById("statusId");
const sourceJsonEl = document.getElementById("sourceJsonId");
const queryResultEl = document.getElementById("queryResultId");
const jsOutputEl = document.getElementById("jsOutputId");

let activeIndex = -1;
let currentSuggestions = [];

const setStatus = (text) => {
  statusEl.textContent = text;
};

const closeSuggestions = () => {
  activeIndex = -1;
  currentSuggestions = [];
  suggestionsListEl.hidden = true;
  suggestionsListEl.replaceChildren();
  jsonPathInputEl.setAttribute("aria-expanded", "false");
};

const getHint = (val) => {
  if (val === null) return "null";
  if (Array.isArray(val)) return `array(${val.length})`;
  if (typeof val === "object") {
    if (val.type === "Program") return "AST Program";
    return `object(${Object.keys(val).length})`;
  }
  return typeof val;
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
  const options = Array.from(suggestionsListEl.querySelectorAll(".jsonpath-option"));
  if (options.length === 0) return;
  activeIndex = (nextIndex + options.length) % options.length;
  options.forEach((opt, idx) => {
    opt.classList.toggle("is-active", idx === activeIndex);
    if (idx === activeIndex) opt.scrollIntoView({ block: "nearest" });
  });
};

const applySuggestion = (path) => {
  jsonPathInputEl.value = path;
  runShowPath();
  updateSuggestions();
  jsonPathInputEl.focus();
};

const updateSuggestions = () => {
  try {
    const source = JSON.parse(sourceJsonEl.value);
    const items = getSuggestions(source, jsonPathInputEl.value);
    currentSuggestions = items;
    activeIndex = -1;
    suggestionsListEl.replaceChildren();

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
      suggestionsListEl.append(li);
    });

    suggestionsListEl.hidden = false;
    jsonPathInputEl.setAttribute("aria-expanded", "true");
  } catch {
    closeSuggestions();
  }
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

const runShowPath = () => {
  const path = jsonPathInputEl.value.trim() || "$";
  selectedPathEl.textContent = path;

  try {
    const source = JSON.parse(sourceJsonEl.value);
    const result = resolvePath(source, path);
    if (result === undefined) {
      matchBadgeEl.textContent = "0 matches";
      queryResultEl.value = "null";
      return;
    }
    matchBadgeEl.textContent = "1 match";
    queryResultEl.value = JSON.stringify(result, null, 2);
    setStatus("Filtered JSON");
  } catch (err) {
    matchBadgeEl.textContent = "invalid json";
    queryResultEl.value = `// ${err.message}`;
  }
};

const runBuildJs = () => {
  try {
    const candidateText = queryResultEl.value.trim() || sourceJsonEl.value.trim();
    const ast = JSON.parse(candidateText);
    if (ast?.type !== "Program" || !Array.isArray(ast.body)) {
      jsOutputEl.value = "// Target JSON is not an ESTree Program AST. Filter to a Program node first (e.g. $.simple).";
      setStatus("Not a Program AST");
      return;
    }
    jsOutputEl.value = estreePrinter(ast);
    setStatus("Built JS");
  } catch (err) {
    jsOutputEl.value = `// ${err.message}`;
    setStatus("Build JS failed");
  }
};

const runJsToAst = () => {
  const code = jsOutputEl.value.trim();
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
    queryResultEl.value = JSON.stringify(ast, null, 2);
    selectedPathEl.textContent = "Acorn AST";
    matchBadgeEl.textContent = "Program";
    setStatus("Built Acorn AST");
  } catch (err) {
    queryResultEl.value = `// ${err.message}`;
    setStatus("Invalid JS");
  }
};

const copyText = async (text, label) => {
  if (!text) return;
  await navigator.clipboard.writeText(text);
  setStatus(`Copied ${label}`);
};

document.getElementById("showPathBtnId").addEventListener("click", () => {
  runShowPath();
  closeSuggestions();
});
document.getElementById("buildJsBtnId").addEventListener("click", runBuildJs);
document.getElementById("jsToAstBtnId").addEventListener("click", runJsToAst);
document.getElementById("copyJsonBtnId").addEventListener("click", () => copyText(queryResultEl.value, "JSON"));
document.getElementById("copyJsBtnId").addEventListener("click", () => copyText(jsOutputEl.value, "JS"));

jsonPathInputEl.addEventListener("focus", updateSuggestions);
jsonPathInputEl.addEventListener("input", () => {
  runShowPath();
  updateSuggestions();
});
jsonPathInputEl.addEventListener("keydown", (event) => {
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
});
document.addEventListener("pointerdown", (event) => {
  if (!event.target?.closest?.(".jsonpath-combobox")) {
    closeSuggestions();
  }
});

const init = async () => {
  const data = await chrome.storage.local.get("studioSource");
  const source = data?.studioSource;
  if (source?.astText) {
    sourceJsonEl.value = source.astText;
    runShowPath();
    runBuildJs();
  }
  if (source?.jsText && !jsOutputEl.value) {
    jsOutputEl.value = source.jsText;
  }
};

init().catch(console.error);
