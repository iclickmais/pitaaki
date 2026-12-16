// POST /api/ia-menu?acao=catalogar|importar|ler-menu
// Um só endpoint para as funções de IA do menu (limite de funções do plano Hobby).
const { responder } = require('./_lib/http');
const rotas = {
  catalogar: require('./_lib/ia/catalogar'),
  importar: require('./_lib/ia/importar'),
  'ler-menu': require('./_lib/ia/ler-menu'),
};

module.exports = async (req, res) => {
  const acao = String((req.query && req.query.acao) || '');
  const fn = rotas[acao];
  if (!fn) return responder(res, 404, { error: 'Ação inválida (catalogar, importar, ler-menu)' });
  return fn(req, res);
};
