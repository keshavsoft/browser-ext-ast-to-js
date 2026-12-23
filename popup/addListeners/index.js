import bindings from "./bindings.json" with { type: "json" };
import actions from "./actions.js";

const startFunc = (container = document.body) => {
  bindings.forEach(({ event, selector, action }) => {
    const el = container.querySelector(selector);
    const handler = actions[action];
    if (el && handler) {
      el.addEventListener(event, handler);
    }
  });
};

export default startFunc;
