// Envio de notificações Web Push para o painel do restaurante.
const crypto = require('crypto');
const { listar, lerJSON, escreverJSON, apagar } = require('./blobstore');

function configurado() {
  return !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}
function webpush() {
  const w = require('web-push');
  w.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  return w;
}
const idSub = endpoint => crypto.createHash('sha1').update(String(endpoint)).digest('hex').slice(0, 20);
const CHAVE_PLATAFORMA = 'plataforma/push';

async function guardarSub(tenant, sub, plataforma) {
  const chave = plataforma ? `${CHAVE_PLATAFORMA}/${idSub(sub.endpoint)}` : `tenants/${tenant}/push/${idSub(sub.endpoint)}`;
  await escreverJSON(chave, { endpoint: sub.endpoint, keys: sub.keys, criada: Date.now() });
  return chave;
}
async function apagarSub(tenant, endpoint, plataforma) {
  await apagar(plataforma ? `${CHAVE_PLATAFORMA}/${idSub(endpoint)}` : `tenants/${tenant}/push/${idSub(endpoint)}`);
}
async function enviarPush(tenant, dados) {
  if (!configurado()) return { enviados: 0 };
  const w = webpush();
  /* Donos da plataforma recebem os pedidos de todas as lojas. */
  const nomes = [...new Set([...(await listar(`tenants/${tenant}/push`)), ...(await listar(CHAVE_PLATAFORMA))])];
  const vistos = new Set();
  let enviados = 0;
  for (const nome of nomes) {
    const s = await lerJSON(nome);
    if (!s || !s.endpoint || vistos.has(s.endpoint)) continue;
    vistos.add(s.endpoint);
    try {
      await w.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(dados));
      enviados++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await apagar(nome);
    }
  }
  return { enviados };
}

module.exports = { configurado, guardarSub, apagarSub, enviarPush };
