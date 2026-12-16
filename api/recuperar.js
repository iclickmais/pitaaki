// POST /api/recuperar { login, codigo, novaSenha, tenant? }
// Recupera a conta (dono da plataforma ou membro da equipa) com o código
// gerado em "A minha conta". O código é de uso único.
const { hashSenha, senhaConfere } = require('./_lib/auth');
const { lerJSON, escreverJSON, listar } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, tenantDe } = require('./_lib/http');
const { donos, guardarDonos, encontrarDono, normalizar } = require('./_lib/plataforma');
const { limitar } = require('./_lib/limite');

const codigoNormal = v => String(v || '').trim().toUpperCase().replace(/\s+/g, '');

module.exports = async (req, res) => {
  if (!metodoPermitido(req, res, 'POST')) return;
  if (!limitar(req, res, { rota: 'recuperar', max: 6, minutos: 10 })) return;
  if (!process.env.APP_SECRET) return responder(res, 503, { error: 'Servidor sem APP_SECRET configurado' });

  const corpo = await lerCorpo(req);
  const tenant = tenantDe(req, corpo);
  if (!tenant) return responder(res, 400, { error: 'Tenant inválido' });
  const login = String(corpo.login || corpo.email || '').trim();
  const codigo = codigoNormal(corpo.codigo);
  const novaSenha = String(corpo.novaSenha || '');
  if (!login || !codigo) return responder(res, 400, { error: 'Preenche o email/telefone e o código' });
  if (novaSenha.length < 6) return responder(res, 400, { error: 'A nova senha precisa de 6 caracteres' });

  const aplicar = reg => {
    const { salt, hash } = hashSenha(novaSenha);
    reg.senhaSalt = salt;
    reg.senhaHash = hash;
    reg.deveMudarSenha = false;
    delete reg.recSalt;
    delete reg.recHash;
  };

  // 1) Dono da plataforma.
  const listaDonos = await donos();
  const dono = encontrarDono(listaDonos, login);
  if (dono) {
    if (!dono.recHash || !senhaConfere(codigo, dono.recSalt, dono.recHash)) {
      return responder(res, 401, { error: 'Código de recuperação inválido' });
    }
    aplicar(dono);
    await guardarDonos(listaDonos);
    return responder(res, 200, { ok: true, tipo: 'dono', nome: dono.nome });
  }

  // 2) Membro da equipa: primeiro a loja do pedido, depois qualquer loja (master).
  const n = normalizar(login);
  const procurar = async chave => {
    const equipa = (await lerJSON(chave)) || [];
    return equipa.find(e => normalizar(e.email) === n) || null;
  };
  let chave = `tenants/${tenant}/equipa`;
  let equipa = (await lerJSON(chave)) || [];
  let membro = equipa.find(e => normalizar(e.email) === n) || null;
  if (!membro) {
    const docs = [...new Set((await listar('tenants')).filter(x => /\/equipa$/.test(x)))];
    for (const doc of docs) {
      if (doc === chave) continue;
      const lista = (await lerJSON(doc)) || [];
      const m = lista.find(e => normalizar(e.email) === n);
      if (m) { chave = doc; equipa = lista; membro = m; break; }
    }
  }
  if (!membro) return responder(res, 404, { error: 'Conta não encontrada' });
  if (!membro.recHash || !senhaConfere(codigo, membro.recSalt, membro.recHash)) {
    return responder(res, 401, { error: 'Código de recuperação inválido' });
  }
  aplicar(membro);
  await escreverJSON(chave, equipa);
  return responder(res, 200, { ok: true, tipo: 'equipa', nome: membro.nome || membro.email });
};
