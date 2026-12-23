import * as acorn from "../../../lib/acorn.js";
import { getAstOutputEl, getJsInputEl, setStatus } from "../dom/elements.js";

export const buildAst = () => {
  const jsInputEl = getJsInputEl();
  const astOutputEl = getAstOutputEl();
  const code = jsInputEl.value.trim();

  if (!code) {
    setStatus("Enter JS first");
    return;
  }

  try {
    const ast = acorn.parse(code, {
      ecmaVersion: "latest",
      sourceType: "module",
      locations: true
    });
    astOutputEl.value = JSON.stringify(ast, null, 2);
    setStatus("Built Acorn AST");
  } catch (err) {
    setStatus("Invalid JS");
    astOutputEl.value = `// ${err.message}`;
  }
};
