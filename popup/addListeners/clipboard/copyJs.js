import { getJsOutputEl, setStatus } from "../dom/elements.js";

export const copyJs = async () => {
  const text = getJsOutputEl()?.value;
  if (!text) return;
  await navigator.clipboard.writeText(text);
  setStatus("Copied!");
};
