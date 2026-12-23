export const switchTab = (tabName) => {
  const panels = {
    astToJs: document.getElementById("astToJsPanelId"),
    jsToAst: document.getElementById("jsToAstPanelId")
  };

  Object.entries(panels).forEach(([key, panel]) => {
    if (panel) panel.hidden = key !== tabName;
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
  });
};
