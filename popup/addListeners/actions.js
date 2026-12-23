import { readMonaco } from "./monaco/readMonaco.js";
import { selectModel } from "./monaco/selectModel.js";
import { buildJs } from "./ast/buildJs.js";
import { copyJs } from "./clipboard/copyJs.js";

export const actions = {
  readMonacoAction: () => readMonaco(),
  buildJsAction: () => buildJs(),
  copyJsAction: () => copyJs(),
  selectModelAction: (event) => selectModel(Number(event.target.value))
};

export default actions;
