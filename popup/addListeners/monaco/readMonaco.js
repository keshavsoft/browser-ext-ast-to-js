import { getJsOutputEl, getModelSelectEl, setStatus } from "../dom/elements.js";
import { setModels } from "../state/models.js";
import { selectModel } from "./selectModel.js";

export const readMonaco = async () => {
  const modelSelectEl = getModelSelectEl();
  const jsOutputEl = getJsOutputEl();

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: "MAIN",
      func: () => {
        const models = window.monaco?.editor?.getModels?.() || [];
        return models.map((m) => ({
          language: m.getLanguageId?.() || "unknown",
          value: m.getValue()
        }));
      }
    });

    const models = results?.[0]?.result || [];
    setModels(models);
    modelSelectEl.replaceChildren();

    if (models.length === 0) {
      modelSelectEl.disabled = true;
      modelSelectEl.add(new Option("No Monaco editors found", ""));
      setStatus("No Monaco found");
      return;
    }

    models.forEach((m, idx) => {
      modelSelectEl.add(new Option(`Editor ${idx + 1} (${m.language})`, String(idx)));
    });
    modelSelectEl.disabled = false;
    setStatus(`Found ${models.length} editor(s)`);
    selectModel(0);
  } catch (err) {
    setStatus("Read failed");
    jsOutputEl.value = `// ${err.message}`;
  }
};
