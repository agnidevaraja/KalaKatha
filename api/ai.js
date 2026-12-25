// The live site is built from `frontend/`, so the real function is frontend/api/ai.js.
// This file only passes requests on, in case the project is ever built from this folder.
module.exports = async function handler(req, res) {
  const { default: handle } = await import('../frontend/api/ai.js');
  return handle(req, res);
};
