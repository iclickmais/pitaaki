// Avaliações das lojas.
// POST  (público) { tenant, num, tel, estrelas, texto } -> o cliente avalia o pedido (telefone tem de bater com o pedido)
// GET   ?tenant=&publico=1 -> média + últimas avaliações aprovadas
// GET   ?tenant=          (admin) -> todas, incluindo pendentes
// PATCH (admin) { num, acao:'aprovar'|'remover' }
const { lerJSON, escreverJSON, lerColecao, apagar } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, tenantDe, exigirAdmin } = require('./_lib/http');
const { limitar } = require('./_lib/limite');

const texto = (v, n) => String(v === null || v === undefined ? '' : v).slice(0, n);
const tel9 = v => String(v || '').replace(/\D/g, '').slice(-9);
const chave = (tenant, num) => `tenants/${tenant}/avaliacoes/${num}`;

module.exports = async (req, res) => {
  if (!metodoPermitido(req, res, 'GET', 'POST', 'PATCH')) return;
  const corpo = ['POST', 'PATCH'].includes(req.method) ? await lerCorpo(req) : {};
  const tenant = tenantDe(req, corpo);
  if (!tenant) return responder(res, 400, { error: 'Tenant inválido' });

  if (req.method === 'GET') {
    const lista = await lerColecao(`tenants/${tenant}/avaliacoes`);
    const publico = !!(req.query && req.query.publico);
    if (publico) {
      const aprovadas = lista.filter(a => a.aprovada);
      const media = aprovadas.length ? Math.round(aprovadas.reduce((s, a) => s + a.estrelas, 0) / aprovadas.length * 10) / 10 : 0;
      return responder(res, 200, {
        media,
        total: aprovadas.length,
        avaliacoes: aprovadas.slice(-5).reverse().map(a => ({ nome: a.nome, estrelas: a.estrelas, texto: a.texto, d: a.d })),
      });
    }
    if (!exigirAdmin(req, res)) return;
    return responder(res, 200, { avaliacoes: lista.slice().reverse() });
  }

  if (req.method === 'POST') {
    if (!limitar(req, res, { rota: 'avaliacoes', max: 6, minutos: 10 })) return;
    const num = texto(corpo.num, 40);
    const estrelas = Math.round(+corpo.estrelas);
    if (!num) return responder(res, 400, { error: 'Pedido inválido' });
    if (!(estrelas >= 1 && estrelas <= 5)) return responder(res, 400, { error: 'Escolhe 1 a 5 estrelas' });
    const pedido = await lerJSON(`tenants/${tenant}/pedidos/${num}`);
    if (!pedido) return responder(res, 404, { error: 'Pedido não encontrado' });
    if (!tel9(corpo.tel) || tel9(corpo.tel) !== tel9(pedido.tel)) return responder(res, 403, { error: 'Telefone não corresponde ao pedido' });
    if (await lerJSON(chave(tenant, num))) return responder(res, 409, { error: 'Este pedido já foi avaliado' });
    const aval = {
      num,
      nome: texto(pedido.nome, 60),
      estrelas,
      texto: texto(corpo.texto, 300).trim(),
      d: Date.now(),
      aprovada: false,
    };
    await escreverJSON(chave(tenant, num), aval);
    return responder(res, 201, { ok: true, avaliacao: { num: aval.num, estrelas: aval.estrelas } });
  }

  // PATCH (admin): aprovar ou remover.
  if (!exigirAdmin(req, res)) return;
  const num = texto(corpo.num, 40);
  if (!num) return responder(res, 400, { error: 'Pedido inválido' });
  if (corpo.acao === 'remover') {
    await apagar(chave(tenant, num));
    return responder(res, 200, { ok: true });
  }
  if (corpo.acao !== 'aprovar') return responder(res, 400, { error: 'Ação inválida' });
  const aval = await lerJSON(chave(tenant, num));
  if (!aval) return responder(res, 404, { error: 'Avaliação não encontrada' });
  aval.aprovada = true;
  await escreverJSON(chave(tenant, num), aval);
  return responder(res, 200, { ok: true, avaliacao: aval });
};
