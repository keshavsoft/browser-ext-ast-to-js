/**
 * Normalize any ESTree input into a printable Program AST.
 *
 * Story:
 * - Templates are already full ESTree `Program` nodes (`{ type: "Program", body: [...] }`).
 * - Snippets are bare ESTree statement/declaration nodes (single node or array of nodes)
 *   meant to be spliced into a template's `body`.
 *
 * Instead of forcing snippet repos to wrap every node in `Program`,
 * the viewer normalizes them right before calling `estree-printer`.
 */
export const normalizeToProgram = (node) => {
  if (isProgram(node)) {
    return {
      ok: true,
      kind: "template",
      label: "Built JS (template)",
      program: node
    };
  }

  if (isStatementList(node)) {
    return {
      ok: true,
      kind: "snippet-list",
      label: `Built JS (snippet list: ${node.length})`,
      program: wrapInProgram(node)
    };
  }

  if (isEstreeNode(node)) {
    return {
      ok: true,
      kind: "snippet",
      label: `Built JS (snippet: ${node.type})`,
      program: wrapInProgram([node])
    };
  }

  return {
    ok: false,
    kind: "invalid",
    label: "Not an ESTree AST",
    reason:
      "// Target JSON is neither an ESTree Program template nor a spliceable ESTree snippet node."
  };
};

const isEstreeNode = (value) =>
  Boolean(value && typeof value === "object" && !Array.isArray(value) && typeof value.type === "string");

const isProgram = (value) =>
  Boolean(isEstreeNode(value) && value.type === "Program" && Array.isArray(value.body));

const isStatementList = (value) =>
  Boolean(Array.isArray(value) && value.length > 0 && value.every(isEstreeNode));

const wrapInProgram = (body) => ({
  type: "Program",
  sourceType: "module",
  body
});
