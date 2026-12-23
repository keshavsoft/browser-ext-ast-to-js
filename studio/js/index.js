import { createStudioEditors } from "./editors/index.js";
import { addStudioListeners } from "./addListeners/index.js";
import { initPaneResizers } from "./ui/resizer.js";

const els = {
  jsonPathInputEl: document.getElementById("jsonPathInputId"),
  suggestionsListEl: document.getElementById("jsonPathSuggestionsId"),
  selectedPathEl: document.getElementById("selectedPathId"),
  matchBadgeEl: document.getElementById("matchBadgeId"),
  statusEl: document.getElementById("statusId")
};

const editors = createStudioEditors();
const actions = addStudioListeners({ editors, els });
initPaneResizers();

const init = async () => {
  const data = await chrome.storage.local.get("studioSource");
  const source = data?.studioSource;
  if (source?.astText) {
    editors.source.setValue(source.astText);
    actions.showPathAction();
    actions.buildJsAction();
  }
  if (source?.jsText && !editors.js.getValue()) {
    editors.js.setValue(source.jsText);
  }
};

init().catch(console.error);
