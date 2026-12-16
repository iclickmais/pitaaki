// Cliente: cartão do clube + avaliações dos pedidos.
// GET   /api/clube?tenant=kuzola&tel=923000111 -> { clube }
// GET   /api/clube?tenant=&avaliacoes=1[&publico=1] -> avaliações (público: aprovadas; admin: todas)
// POST  /api/clube { acao:'avaliar', tenant, num, tel, estrelas, texto }
// PATCH /api/clube { acao:'moderar-avaliacao', tenant, num, moderar:'aprovar'|'remover' } (admin)
//
// O cartão é criado/creditado quando o restaurante confirma o pagamento de um
// pedido (ver api/pedidos.js). O saldo é em Kwanza, só serve nesta loja e não
// é levantável; é usado como desconto no checkout.
const { lerJSON, escreverJSON, lerColecao, apagar } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, tenantDe, exigirAdmin } = require('./_lib/http');
const { limitar } = require('./_lib/limite');

const texto = (v, n) => String(v === null || v === undefined ? '' : v).slice(0, n);
const telLimpo = t => String(t || '').replace(/\D/g, '').slice(-9);
const chaveClube = (tenant, tel) => `tenants/${tenant}/clube/${telLimpo(tel)}`;
const vista = c => (c ? { tel: c.tel, nome: c.nome, carteira: Math.max(0, Math.round(+c.carteira || 0)), historico: c.historico || [], desafio: c.desafio || null } : null);
const chaveAvaliacao = (tenant, num) => `tenants/${tenant}/avaliacoes/${num}`;

async function avaliacoes(req, res, tenant, corpo) {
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
    if (!limitar(req, res, { rota: 'avaliar', max: 6, minutos: 10 })) return;
    const num = texto(corpo.num, 40);
    const estrelas = Math.round(+corpo.estrelas);
    if (!num) return responder(res, 400, { error: 'Pedido inválido' });
    if (!(estrelas >= 1 && estrelas <= 5)) return responder(res, 400, { error: 'Escolhe 1 a 5 estrelas' });
    const pedido = await lerJSON(`tenants/${tenant}/pedidos/${num}`);
    if (!pedido) return responder(res, 404, { error: 'Pedido não encontrado' });
    if (!telLimpo(corpo.tel) || telLimpo(corpo.tel) !== telLimpo(pedido.tel)) return responder(res, 403, { error: 'Telefone não corresponde ao pedido' });
    if (await lerJSON(chaveAvaliacao(tenant, num))) return responder(res, 409, { error: 'Este pedido já foi avaliado' });
    const aval = { num, nome: texto(pedido.nome, 60), estrelas, texto: texto(corpo.texto, 300).trim(), d: Date.now(), aprovada: false };
    await escreverJSON(chaveAvaliacao(tenant, num), aval);
    return responder(res, 201, { ok: true, avaliacao: { num: aval.num, estrelas: aval.estrelas } });
  }

  // PATCH (admin): aprovar ou remover.
  if (!exigirAdmin(req, res)) return;
  const num = texto(corpo.num, 40);
  if (!num) return responder(res, 400, { error: 'Pedido inválido' });
  if (corpo.moderar === 'remover') {
    await apagar(chaveAvaliacao(tenant, num));
    return responder(res, 200, { ok: true });
  }
  if (corpo.moderar !== 'aprovar') return responder(res, 400, { error: 'Ação inválida' });
  const aval = await lerJSON(chaveAvaliacao(tenant, num));
  if (!aval) return responder(res, 404, { error: 'Avaliação não encontrada' });
  aval.aprovada = true;
  await escreverJSON(chaveAvaliacao(tenant, num), aval);
  return responder(res, 200, { ok: true, avaliacao: aval });
}

module.exports = async (req, res) => {
  if (!metodoPermitido(req, res, 'GET', 'POST', 'PATCH')) return;
  if (!limitar(req, res, { rota: 'clube', max: 60, minutos: 10 })) return;
  const corpo = ['POST', 'PATCH'].includes(req.method) ? await lerCorpo(req) : {};
  const tenant = tenantDe(req, corpo);
  if (!tenant) return responder(res, 400, { error: 'Tenant inválido' });

  const acao = String(corpo.acao || '');
  const querAvaliacoes = (req.query && req.query.avaliacoes) || acao === 'avaliar' || acao === 'moderar-avaliacao';
  if (querAvaliacoes) return avaliacoes(req, res, tenant, corpo);

  if (req.method !== 'GET') return responder(res, 400, { error: 'Ação inválida' });
  const tel = telLimpo(req.query && req.query.tel);
  if (!/^9\d{8}$/.test(tel)) return responder(res, 400, { error: 'Número inválido' });
  try {
    return responder(res, 200, { clube: vista(await lerJSON(chaveClube(tenant, tel))) });
  } catch (e) {
    return responder(res, 500, { error: 'Armazenamento: ' + e.message });
  }
};
