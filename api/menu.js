// GET  /api/menu?tenant=kuzola   -> { menu }
// PUT  /api/menu  { tenant, menu } (admin)
const { lerJSON, escreverJSON } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, tenantDe, exigirAdmin, exigirTenant } = require('./_lib/http');

function menuValido(menu) {
  return Array.isArray(menu) && menu.length <= 400 && JSON.stringify(menu).length <= 4e6 &&
    menu.every(m => m && typeof m === 'object' && typeof m.id === 'string' && typeof m.nome === 'string');
}

module.exports = async (req, res) => {
  const corpo = req.method === 'PUT' ? await lerCorpo(req) : {};
  const tenant = tenantDe(req, corpo);
  if (!tenant) return responder(res, 400, { error: 'Tenant inválido' });
  if (!metodoPermitido(req, res, 'GET', 'PUT')) return;

  if (req.method === 'GET') {
    try {
      return responder(res, 200, { menu: await lerJSON(`tenants/${tenant}/menu`) });
    } catch (e) {
      return responder(res, 500, { error: 'Armazenamento: ' + e.message });
    }
  }

  if (!exigirAdmin(req, res)) return;
  if (!exigirTenant(req, res, tenant)) return;
  if (!menuValido(corpo.menu)) return responder(res, 400, { error: 'Menu inválido' });
  await escreverJSON(`tenants/${tenant}/menu`, corpo.menu);
  return responder(res, 200, { ok: true });
};
