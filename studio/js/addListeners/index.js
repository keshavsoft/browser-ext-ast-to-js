import bindings from "./bindings.json" with { type: "json" };
import { createActions } from "./actions.js";

export const addStudioListeners = ({ editors, els }) => {
  const actions = createActions({ editors, els });

  for (const { id, event, action } of bindings) {
    const el = document.getElementById(id);
    const handler = actions[action];
    if (el && typeof handler === "function") {
      el.addEventListener(event, handler);
    }
  }

  els.jsonPathInputEl.addEventListener("focus", actions.updateSuggestions);
  els.jsonPathInputEl.addEventListener("input", actions.handleJsonPathInput);
  els.jsonPathInputEl.addEventListener("keydown", actions.handleJsonPathKeydown);

  document.addEventListener("pointerdown", (event) => {
    if (!event.target?.closest?.(".jsonpath-combobox")) {
      actions.closeSuggestions();
    }
  });

  return actions;
};
