export const getStatusEl = () => document.getElementById("statusId");
export const getModelSelectEl = () => document.getElementById("modelSelectId");
export const getAstInputEl = () => document.getElementById("astInputId");
export const getJsOutputEl = () => document.getElementById("jsOutputId");

export const setStatus = (text) => {
  const el = getStatusEl();
  if (el) el.textContent = text;
};
