const STORAGE_KEY = "studioPaneWidths";
const DEFAULT_RATIOS = [36, 28, 36];

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const loadRatios = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_RATIOS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 3 && parsed.every((n) => typeof n === "number" && n >= 0)) {
      return parsed;
    }
  } catch {
    // Ignore storage errors and use defaults.
  }
  return [...DEFAULT_RATIOS];
};

const saveRatios = (ratios) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ratios));
  } catch {
    // Ignore storage errors.
  }
};

export const initPaneResizers = () => {
  const grid = document.getElementById("editorGridId");
  const splitLeft = document.getElementById("splitLeftId");
  const splitRight = document.getElementById("splitRightId");
  if (!grid || !splitLeft || !splitRight) return;

  let ratios = loadRatios();
  let lastMiddleRatio = ratios[1] > 4 ? ratios[1] : DEFAULT_RATIOS[1];

  const applyRatios = () => {
    grid.style.gridTemplateColumns = `${ratios[0]}fr 8px ${ratios[1]}fr 8px ${ratios[2]}fr`;
  };

  const toggleMiddlePane = () => {
    if (ratios[1] > 2) {
      lastMiddleRatio = ratios[1];
      const half = ratios[1] / 2;
      ratios = [ratios[0] + half, 0, ratios[2] + half];
    } else {
      const restore = clamp(lastMiddleRatio, 12, 60);
      const take = restore / 2;
      ratios = [Math.max(10, ratios[0] - take), restore, Math.max(10, ratios[2] - take)];
    }
    applyRatios();
    saveRatios(ratios);
  };

  const bindSplitter = (splitter, index) => {
    splitter.addEventListener("dblclick", toggleMiddlePane);

    splitter.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      splitter.setPointerCapture(event.pointerId);
      splitter.classList.add("is-dragging");

      const startX = event.clientX;
      const totalWidth = Math.max(1, grid.getBoundingClientRect().width - 16);
      const startRatios = [...ratios];
      const sum = startRatios[0] + startRatios[1] + startRatios[2] || 100;

      const onMove = (moveEvent) => {
        const deltaPercent = ((moveEvent.clientX - startX) / totalWidth) * sum;
        const pairTotal = startRatios[index] + startRatios[index + 1];
        const minA = index === 1 ? 0 : 12;
        const minB = index === 0 ? 0 : 12;
        const nextA = clamp(startRatios[index] + deltaPercent, minA, pairTotal - minB);
        const nextB = pairTotal - nextA;

        ratios = [...startRatios];
        ratios[index] = nextA;
        ratios[index + 1] = nextB;
        applyRatios();
      };

      const onUp = () => {
        splitter.classList.remove("is-dragging");
        splitter.removeEventListener("pointermove", onMove);
        splitter.removeEventListener("pointerup", onUp);
        splitter.removeEventListener("pointercancel", onUp);
        if (ratios[1] > 4) lastMiddleRatio = ratios[1];
        saveRatios(ratios);
      };

      splitter.addEventListener("pointermove", onMove);
      splitter.addEventListener("pointerup", onUp);
      splitter.addEventListener("pointercancel", onUp);
    });
  };

  applyRatios();
  bindSplitter(splitLeft, 0);
  bindSplitter(splitRight, 1);
};
