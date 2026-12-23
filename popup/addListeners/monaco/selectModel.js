import { getAstInputEl, getJsInputEl } from "../dom/elements.js";
import { getModel } from "../state/models.js";
import { buildJs } from "../ast/buildJs.js";
import { buildAst } from "../ast/buildAst.js";
import { switchTab } from "../ui/switchTab.js";

export const selectModel = (index) => {
  const model = getModel(index);
  if (!model) return;

  if (model.language === "javascript") {
    switchTab("jsToAst");
    getJsInputEl().value = model.value;
    buildAst();
    return;
  }

  switchTab("astToJs");
  getAstInputEl().value = model.value;
  buildJs();
};
