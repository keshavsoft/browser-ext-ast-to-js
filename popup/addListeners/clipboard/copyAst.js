import { getAstOutputEl, setStatus } from "../dom/elements.js";

export const copyAst = async () => {
  const text = getAstOutputEl()?.value;
  if (!text) return;
  await navigator.clipboard.writeText(text);
  setStatus("Copied AST!");
};
