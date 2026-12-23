import bindings from "./bindings.json" with { type: "json" };
import actions from "./actions.js";

const startFunc = (container = document.body) => {
  bindings.forEach(({ event, selector, action }) => {
    const handler = actions[action];
    if (!handler) return;
    container.querySelectorAll(selector).forEach((el) => {
      el.addEventListener(event, handler);
    });
  });
};

export default startFunc;
