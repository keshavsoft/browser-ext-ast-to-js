import { getAstInputEl } from "../dom/elements.js";
import { getModel } from "../state/models.js";
import { buildJs } from "../ast/buildJs.js";

export const selectModel = (index) => {
  const model = getModel(index);
  if (!model) return;
  getAstInputEl().value = model.value;
  buildJs();
};
