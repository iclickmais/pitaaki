// Donos da plataforma PITAAKI: contas globais (acima de qualquer loja).
//
// Ficam em "plataforma/equipa" no mesmo armazenamento do resto (Vercel Blob,
// cifrado com APP_SECRET). Na primeira utilização são criadas as duas contas
// iniciais com a senha inicial abaixo — muda-a no painel (A minha conta).
// A chave de ADMIN_PASSWORD continua a ser o acesso de emergência.
const { lerJSON, escreverJSON } = require('./blobstore');
const { hashSenha, senhaConfere, criarToken } = require('./auth');

const CHAVE = 'plataforma/equipa';
const SENHA_INICIAL = 'Luba2026';
const DONOS_PADRAO = [
  { nome: 'Fausto Silva', login: '921346544', tel: '921346544', email: '', papel: 'master' },
  { nome: 'Luba Technology', login: 'lubatechnology@gmail.com', tel: '', email: 'lubatechnology@gmail.com', papel: 'master' },
];

// Telefone: só os últimos 9 dígitos contam (aceita +244, espaços, etc.).
const telNormal = v => String(v || '').replace(/\D/g, '').slice(-9);
// Identificador de entrada: email em minúsculas ou telefone normalizado.
const normalizar = v => {
  const s = String(v || '').trim().toLowerCase();
  return s.includes('@') ? s : telNormal(s);
};

async function donos() {
  let lista = await lerJSON(CHAVE);
  if (!Array.isArray(lista)) {
    lista = DONOS_PADRAO.map(d => {
      const { salt, hash } = hashSenha(SENHA_INICIAL);
      return { ...d, senhaSalt: salt, senhaHash: hash };
    });
    await escreverJSON(CHAVE, lista);
  }
  return lista;
}
async function guardarDonos(lista) {
  await escreverJSON(CHAVE, lista);
}

function encontrarDono(lista, ident) {
  const n = normalizar(ident);
  if (!n) return null;
  return lista.find(d => normalizar(d.login) === n || (d.email && normalizar(d.email) === n) || (d.tel && telNormal(d.tel) === n)) || null;
}

// Entra um dono: devolve o registo (sem segredos) ou null.
async function entrarDono(ident, senha) {
  const d = encontrarDono(await donos(), ident);
  if (!d || !senhaConfere(senha, d.senhaSalt, d.senhaHash)) return null;
  return d;
}

const publico = d => ({ nome: d.nome, login: d.login, email: d.email || '', tel: d.tel || '', papel: d.papel || 'master' });

const tokenDono = (dono, tenant) => criarToken({
  email: dono.email || dono.login,
  nome: dono.nome,
  papel: 'master',
  plataforma: true,
  tenant,
});

module.exports = { donos, guardarDonos, encontrarDono, entrarDono, publico, tokenDono, normalizar, telNormal, CHAVE };
