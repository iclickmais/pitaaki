// GET  /api/conta                     (autenticado) -> quem sou eu (+ donos, se for dono da plataforma)
// POST /api/conta { acao:'mudar-senha', senhaAtual, novaSenha }
// POST /api/conta { acao:'repor-senha', login, novaSenha }        (só dono da plataforma)
// POST /api/conta { acao:'gerar-recuperacao' }                    -> devolve um código novo (mostrado uma vez)
const crypto = require('crypto');
const { clienteDe, hashSenha, senhaConfere } = require('./_lib/auth');
const { lerJSON, escreverJSON, listar } = require('./_lib/blobstore');
const { lerCorpo, responder, metodoPermitido, tenantDe } = require('./_lib/http');
const { donos, guardarDonos, encontrarDono, normalizar, publico: donoPublico } = require('./_lib/plataforma');
const { limitar } = require('./_lib/limite');

const novoCodigo = () => 'REC-' + crypto.randomBytes(6).toString('hex').toUpperCase();

// Encontra o registo por trás do token: dono da plataforma ou membro da equipa da loja.
async function registoDe(req) {
  const c = clienteDe(req);
  if (!c) return null;
  const listaDonos = await donos();
  const iDono = listaDonos.findIndex(d => encontrarDono([d], c.email));
  if (iDono >= 0) return { tipo: 'dono', lista: listaDonos, indice: iDono, registo: listaDonos[iDono], cliente: c };
  const equipa = (await lerJSON(`tenants/${c.tenant || 'kuzola'}/equipa`)) || [];
  const iMembro = equipa.findIndex(e => e.email === c.email);
  if (iMembro >= 0) return { tipo: 'equipa', lista: equipa, indice: iMembro, registo: equipa[iMembro], cliente: c, tenant: c.tenant || 'kuzola' };
  return null;
}

module.exports = async (req, res) => {
  if (!metodoPermitido(req, res, 'GET', 'POST')) return;
  const corpo = req.method === 'POST' ? await lerCorpo(req) : {};
  if (req.method === 'POST' && !limitar(req, res, { rota: 'conta', max: 10, minutos: 10 })) return;
  if (!process.env.APP_SECRET || !process.env.ADMIN_PASSWORD) {
    return responder(res, 503, { error: 'Servidor sem APP_SECRET/ADMIN_PASSWORD configurados' });
  }

  const acao = String(corpo.acao || '');

  /* Recuperação pública (sem sessão): código de uso único do dono ou da equipa. */
  if (req.method === 'POST' && acao === 'recuperar') {
    const tenant = tenantDe(req, corpo);
    if (!tenant) return responder(res, 400, { error: 'Tenant inválido' });
    const login = String(corpo.login || corpo.email || '').trim();
    const codigo = String(corpo.codigo || '').trim().toUpperCase().replace(/\s+/g, '');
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
  }

  const achado = await registoDe(req);
  if (!achado) return responder(res, 401, { error: 'Sessão inválida. Entra outra vez.' });
  const { tipo, lista, indice, registo } = achado;
  const salvar = () => tipo === 'dono' ? guardarDonos(lista) : escreverJSON(`tenants/${achado.tenant}/equipa`, lista);

  if (req.method === 'GET') {
    const extra = tipo === 'dono' ? { donos: (await donos()).map(donoPublico) } : {};
    return responder(res, 200, {
      conta: {
        nome: registo.nome,
        email: registo.email || registo.login,
        login: registo.login || registo.email,
        tel: registo.tel || '',
        papel: registo.papel || 'admin',
        tipo,
        temRecuperacao: !!(registo.recHash),
      },
      ...extra,
    });
  }

  if (acao === 'mudar-senha') {
    if (!senhaConfere(corpo.senhaAtual, registo.senhaSalt, registo.senhaHash)) {
      return responder(res, 401, { error: 'Senha atual incorreta' });
    }
    const nova = String(corpo.novaSenha || '');
    if (nova.length < 6) return responder(res, 400, { error: 'A nova senha precisa de 6 caracteres' });
    const { salt, hash } = hashSenha(nova);
    registo.senhaSalt = salt;
    registo.senhaHash = hash;
    registo.deveMudarSenha = false;
    await salvar();
    return responder(res, 200, { ok: true });
  }

  if (acao === 'gerar-recuperacao') {
    const codigo = novoCodigo();
    const { salt, hash } = hashSenha(codigo);
    registo.recSalt = salt;
    registo.recHash = hash;
    await salvar();
    return responder(res, 200, { ok: true, codigo });
  }

  if (acao === 'repor-senha') {
    if (tipo !== 'dono') return responder(res, 403, { error: 'Só um dono da plataforma repõe senhas de donos' });
    const alvo = encontrarDono(lista, corpo.login);
    if (!alvo) return responder(res, 404, { error: 'Conta não encontrada' });
    const nova = String(corpo.novaSenha || '');
    if (nova.length < 6) return responder(res, 400, { error: 'A senha precisa de 6 caracteres' });
    const { salt, hash } = hashSenha(nova);
    alvo.senhaSalt = salt;
    alvo.senhaHash = hash;
    alvo.deveMudarSenha = false;
    await guardarDonos(lista);
    return responder(res, 200, { ok: true, login: alvo.login });
  }

  return responder(res, 400, { error: 'Ação inválida' });
};
