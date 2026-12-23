import { getAstInputEl, getJsInputEl } from "../dom/elements.js";

export const openStudio = async () => {
  const astText = getAstInputEl()?.value || "";
  const jsText = getJsInputEl()?.value || "";

  await chrome.storage.local.set({
    studioSource: {
      astText,
      jsText,
      savedAt: Date.now()
    }
  });

  await chrome.tabs.create({
    url: chrome.runtime.getURL("studio/index.html")
  });
};
