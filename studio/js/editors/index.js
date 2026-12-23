import { createEditor } from "../../../lib/codemirror.js";

export const createStudioEditors = () => {
  const source = createEditor({
    parent: document.getElementById("sourceJsonEditorId"),
    language: "json"
  });

  const result = createEditor({
    parent: document.getElementById("queryResultEditorId"),
    language: "json"
  });

  const js = createEditor({
    parent: document.getElementById("jsOutputEditorId"),
    language: "javascript"
  });

  return { source, result, js };
};
