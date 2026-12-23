let monacoModels = [];

export const setModels = (models) => {
  monacoModels = Array.isArray(models) ? models : [];
};

export const getModel = (index) => monacoModels[index];
