// GET  /api/upload?foto=tenants/<loja>/fotos/<hash>.jpg  -> serve a foto (bucket privado)
// POST /api/upload { tenant, nome, mime, base64 } (admin) -> { url }
const crypto = require('crypto');
const { guardarFicheiro, lerFicheiro } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, tenantDe, exigirAdmin, exigirTenant } = require('./_lib/http');

const MIMES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

module.exports = async (req, res) => {
  if (!metodoPermitido(req, res, 'GET', 'POST')) return;

  if (req.method === 'GET') {
    const foto = String((req.query && req.query.foto) || '');
    if (!/^tenants\/[a-z0-9][a-z0-9-]*\/fotos\/[a-f0-9]+\.(jpg|jpeg|png|webp|bin)$/i.test(foto)) {
      return responder(res, 400, { error: 'Foto inválida' });
    }
    const f = await lerFicheiro(foto);
    if (!f) return responder(res, 404, { error: 'Foto não encontrada' });
    res.statusCode = 200;
    res.setHeader('Content-Type', f.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.end(f.buffer);
  }

  const corpo = await lerCorpo(req);
  const tenant = tenantDe(req, corpo);
  if (!tenant) return responder(res, 400, { error: 'Tenant inválido' });
  if (!exigirAdmin(req, res)) return;
  if (!exigirTenant(req, res, tenant)) return;

  const mime = String(corpo.mime || '').toLowerCase();
  if (!MIMES[mime]) return responder(res, 400, { error: 'Formato inválido (jpeg, png ou webp)' });
  const base64 = String(corpo.base64 || '');
  if (!base64) return responder(res, 400, { error: 'Ficheiro vazio' });
  let buffer;
  try { buffer = Buffer.from(base64, 'base64'); } catch { return responder(res, 400, { error: 'Base64 inválido' }); }
  if (!buffer.length || buffer.length > 3e6) return responder(res, 400, { error: 'Imagem demasiado grande (máx. 3 MB)' });

  const hash = crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 16);
  const nome = `tenants/${tenant}/fotos/${hash}`;
  const url = await guardarFicheiro(nome, buffer, mime);
  return responder(res, 200, { url });
};
