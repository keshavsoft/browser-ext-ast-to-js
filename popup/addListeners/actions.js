import { readMonaco } from "./monaco/readMonaco.js";
import { selectModel } from "./monaco/selectModel.js";
import { buildJs } from "./ast/buildJs.js";
import { buildAst } from "./ast/buildAst.js";
import { copyJs } from "./clipboard/copyJs.js";
import { copyAst } from "./clipboard/copyAst.js";
import { switchTab } from "./ui/switchTab.js";
import { openStudio } from "./ui/openStudio.js";

export const actions = {
  readMonacoAction: () => readMonaco(),
  buildJsAction: () => buildJs(),
  buildAstAction: () => buildAst(),
  copyJsAction: () => copyJs(),
  copyAstAction: () => copyAst(),
  selectModelAction: (event) => selectModel(Number(event.target.value)),
  switchTabAction: (event) => switchTab(event.currentTarget.dataset.tab),
  openStudioAction: () => openStudio()
};

export default actions;
