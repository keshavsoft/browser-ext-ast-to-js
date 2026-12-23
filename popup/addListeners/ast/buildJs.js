import estreePrinter from "../../../lib/estree-printer.js";
import { getAstInputEl, getJsOutputEl, setStatus } from "../dom/elements.js";

export const buildJs = () => {
  const astInputEl = getAstInputEl();
  const jsOutputEl = getJsOutputEl();

  try {
    const ast = JSON.parse(astInputEl.value);
    if (ast?.type !== "Program" || !Array.isArray(ast.body)) {
      setStatus("Not an ESTree Program");
      jsOutputEl.value = "// JSON is valid, but not an ESTree Program AST.";
      return;
    }
    jsOutputEl.value = estreePrinter(ast);
    setStatus("Built JS");
  } catch (err) {
    setStatus("Invalid JSON");
    jsOutputEl.value = `// ${err.message}`;
  }
};
