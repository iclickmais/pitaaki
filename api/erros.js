// Monitorização de erros do frontend.
// POST   /api/erros { mensagem, pilha, url, loja, agente }  (público, com limite)
// GET    /api/erros (admin) -> últimos erros
// DELETE /api/erros?chave=... (admin)
const { escreverJSON, lerColecao, apagar } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, exigirAdmin } = require('./_lib/http');
const { limitar } = require('./_lib/limite');

const texto = (v, n) => String(v === null || v === undefined ? '' : v).slice(0, n);

module.exports = async (req, res) => {
  if (!metodoPermitido(req, res, 'GET', 'POST', 'DELETE')) return;

  if (req.method === 'POST') {
    if (!limitar(req, res, { rota: 'erros', max: 10, minutos: 10 })) return;
    const c = await lerCorpo(req);
    const chave = `plataforma/erros/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await escreverJSON(chave, {
      chave,
      d: Date.now(),
      mensagem: texto(c.mensagem, 300),
      pilha: texto(c.pilha, 1200),
      url: texto(c.url, 200),
      loja: texto(c.loja, 40),
      agente: texto(c.agente, 160),
    });
    return responder(res, 201, { ok: true });
  }

  if (!exigirAdmin(req, res)) return;

  if (req.method === 'DELETE') {
    const chave = String((req.query && req.query.chave) || '');
    if (!chave.startsWith('plataforma/erros/')) return responder(res, 400, { error: 'Chave inválida' });
    await apagar(chave);
    return responder(res, 200, { ok: true });
  }

  const lista = await lerColecao('plataforma/erros', 50);
  return responder(res, 200, { erros: lista.slice().reverse() });
};
