// Testes da API do CompraAqui (armazenamento local, sem Vercel Blob).
// Executar: npm test   (ou: node --test tests/)
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pitaaki-'));
process.env.DADOS_DIR = path.join(tmp, 'dados');
process.env.UPLOADS_DIR = path.join(tmp, 'uploads');
process.env.APP_SECRET = 'segredo-de-teste-123';
process.env.ADMIN_PASSWORD = 'chave-de-teste';
process.env.VAPID_PUBLIC_KEY = 'chave-publica-teste';
process.env.WHATSAPP_PROMO = '1';
delete process.env.BLOB_READ_WRITE_TOKEN;

const login = require('../api/login');
const menuApi = require('../api/menu');const pedidosApi = require('../api/pedidos');
const equipaApi = require('../api/equipa');
const tenantApi = require('../api/tenant');
const uploadApi = require('../api/upload');
const clubeApi = require('../api/clube');
const imagemApi = require('../api/imagem');
const iaMenuApi = require('../api/ia-menu');
const pushApi = require('../api/push');
const contaApi = require('../api/conta');
const errosApi = require('../api/erros');
const { enviarPush } = require('../api/_lib/push');

function pedido(extra = {}) {
  return { method: 'POST', headers: {}, query: {}, ...extra };
}

function resposta() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(b) { this.body = b ? JSON.parse(b) : null; },
  };
}

let token = '';
const auth = () => ({ authorization: 'Bearer ' + token });

test('login recusa chave errada e aceita a certa', async () => {
  let r = resposta();
  await login(pedido({ body: { senha: 'errada' } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await login(pedido({ body: { senha: 'chave-de-teste' } }), r);
  assert.equal(r.statusCode, 200);
  assert.ok(r.body.token);
  token = r.body.token;
});

test('menu: leitura pública, escrita só com admin', async () => {
  let r = resposta();
  await menuApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.menu, null);

  const lista = [{ id: 'b1', nome: 'Cheeseburger', cat: 'Burgers', preco: 4500 }];

  r = resposta();
  await menuApi(pedido({ method: 'PUT', body: { tenant: 'kuzola', menu: lista } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await menuApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'kuzola', menu: lista } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await menuApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.deepEqual(r.body.menu, lista);
});

test('pedidos: criar, listar, avançar e apagar', async () => {
  const p = {
    num: 'KZ-ABC123', data: Date.now(), modo: 'entrega', pagamento: 'Dinheiro',
    nome: 'Cliente', tel: '923000111', morada: 'Talatona', itens: [{ nome: 'Cheeseburger', qtd: 2, total: 9000 }],
    subtotal: 9000, desconto: 0, entrega: 1000, total: 10000, pago: true,
  };

  let r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'kuzola', pedido: p } }), r);
  assert.equal(r.statusCode, 201);
  // O cliente não pode marcar o pagamento como confirmado.
  assert.equal(r.body.pedido.pago, false);

  r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'kuzola', pedido: p } }), r);
  assert.equal(r.statusCode, 409);

  r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'kuzola', pedido: { ...p, num: 'invalido' } } }), r);
  assert.equal(r.statusCode, 400);

  r = resposta();
  await pedidosApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await pedidosApi({ method: 'GET', headers: auth(), query: { tenant: 'kuzola' } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.pedidos.length, 1);

  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'kuzola', num: 'KZ-ABC123', estadoAdmin: 2 } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.pedido.estadoAdmin, 2);

  // Confirmar o pagamento não pode reverter o estado de entrega.
  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'kuzola', num: 'KZ-ABC123', pago: true } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.pedido.pago, true);
  assert.equal(r.body.pedido.estadoAdmin, 2);

  r = resposta();
  await pedidosApi({ method: 'DELETE', headers: auth(), query: { tenant: 'kuzola', num: 'KZ-ABC123' } }, r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await pedidosApi({ method: 'GET', headers: auth(), query: { tenant: 'kuzola' } }, r);
  assert.equal(r.body.pedidos.length, 0);
});

test('equipa e tenant: guardar e ler com admin', async () => {
  const equipa = [{ nome: 'Dono', email: 'dono@kuzola.ao', papel: 'master', convite: 'KZ-1234' }];
  let r = resposta();
  await equipaApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'kuzola', equipa } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await equipaApi({ method: 'GET', headers: auth(), query: { tenant: 'kuzola' } }, r);
  assert.deepEqual(r.body.equipa, [{ ...equipa[0], temSenha: false, deveMudarSenha: false }]);

  r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'kuzola', dados: { marca: 'KUZOLA', whatsapp: '+244 921 346 544', capa: 'data:image/png;base64,AAAA' } } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.equal(r.body.tenant.marca, 'KUZOLA');
  assert.equal(r.body.tenant.whatsapp, '244921346544');
  assert.equal(r.body.tenant.capa, 'data:image/png;base64,AAAA');

  // Backup/exportação exige admin.
  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola', backup: '1' } }, r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await tenantApi({ method: 'GET', headers: auth(), query: { tenant: 'kuzola', backup: '1' } }, r);
  assert.equal(r.statusCode, 200);
  for (const k of ['geradoEm', 'tenant', 'menu', 'equipa', 'pedidos', 'clube']) assert.ok(k in r.body, k);
});

test('contas de equipa: criar master, entrar e papéis', async () => {
  let r = resposta();
  await equipaApi(pedido({ headers: auth(), body: { acao: 'criar-master', tenant: 'loja-nova', nome: 'Dona', email: 'dona@loja.ao', senha: 'segredo1' } }), r);
  assert.equal(r.statusCode, 201);
  assert.ok(r.body.token);

  // Só pode existir um primeiro master.
  r = resposta();
  await equipaApi(pedido({ headers: auth(), body: { acao: 'criar-master', tenant: 'loja-nova', nome: 'Outro', email: 'outro@loja.ao', senha: 'segredo1' } }), r);
  assert.equal(r.statusCode, 409);

  // Sem chave de admin não se cria master.
  r = resposta();
  await equipaApi(pedido({ body: { acao: 'criar-master', tenant: 'loja-sem-master', nome: 'X', email: 'x@loja.ao', senha: 'segredo1' } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await login(pedido({ body: { tenant: 'loja-nova', email: 'dona@loja.ao', senha: 'segredo1' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.papel, 'master');
  const tokenDona = r.body.token;

  r = resposta();
  await login(pedido({ body: { tenant: 'loja-nova', email: 'dona@loja.ao', senha: 'errada' } }), r);
  assert.equal(r.statusCode, 401);

  // A master convida um admin com senha.
  r = resposta();
  await equipaApi(pedido({ method: 'PUT', headers: { authorization: 'Bearer ' + tokenDona }, body: { tenant: 'loja-nova', equipa: [
    { nome: 'Dona', email: 'dona@loja.ao', papel: 'master', convite: 'KZ-1000' },
    { nome: 'Gestor', email: 'gestor@loja.ao', papel: 'admin', convite: 'KZ-1001', senha: 'gestor123' },
  ] } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await login(pedido({ body: { tenant: 'loja-nova', email: 'gestor@loja.ao', senha: 'gestor123' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.papel, 'admin');
  const tokenGestor = r.body.token;

  // Um admin não pode gerir a equipa.
  r = resposta();
  await equipaApi(pedido({ method: 'PUT', headers: { authorization: 'Bearer ' + tokenGestor }, body: { tenant: 'loja-nova', equipa: [] } }), r);
  assert.equal(r.statusCode, 403);

  // A resposta nunca expõe hashes de senha.
  r = resposta();
  await equipaApi({ method: 'GET', headers: { authorization: 'Bearer ' + tokenDona }, query: { tenant: 'loja-nova' } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.equipa.length, 2);
  assert.ok(r.body.equipa.every(e => !e.senhaHash && !e.senhaSalt && e.temSenha === true));
});

test('plataforma: criar loja, convidar dono e subscrição de marketing', async () => {
  let r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: auth(), body: {
    acao: 'criar-loja', id: 'loja-teste',
    dados: { marca: 'TESTE', sub: 'Grill', nome: 'Loja Teste', whatsapp: '923123456', endereco: 'Luanda', cidade: 'Luanda · Angola' },
    dono: { nome: 'Dono', email: 'dono@teste.ao', senha: 'dono1234' },
  } }), r);
  assert.equal(r.statusCode, 201);
  assert.equal(r.body.loja.id, 'loja-teste');

  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: auth(), body: { acao: 'criar-loja', id: 'loja-teste', dados: {} } }), r);
  assert.equal(r.statusCode, 409);

  r = resposta();
  await tenantApi({ method: 'GET', headers: auth(), query: { todas: '1' } }, r);
  assert.equal(r.statusCode, 200);
  assert.ok(r.body.lojas.some(l => l.id === 'loja-teste'));

  // O dono convidado entra na própria loja.
  r = resposta();
  await login(pedido({ body: { tenant: 'loja-teste', email: 'dono@teste.ao', senha: 'dono1234' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.papel, 'admin');
  const tokenDono = r.body.token;

  r = resposta();
  await tenantApi({ method: 'GET', headers: { authorization: 'Bearer ' + tokenDono }, query: { tenant: 'loja-teste', subscricao: '1' } }, r);
  assert.equal(r.body.subscricao.ativa, false);

  // Pedido do plano trimestral.
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tokenDono }, body: { acao: 'pedir-pagamento', tenant: 'loja-teste', plano: 'trimestral' } }), r);
  assert.equal(r.statusCode, 201);
  assert.equal(r.body.pagamento.valor, 15000);
  const pagId = r.body.pagamento.id;

  // O dono não confirma o próprio pagamento.
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tokenDono }, body: { acao: 'confirmar-pagamento', tenant: 'loja-teste', pagamentoId: pagId } }), r);
  assert.equal(r.statusCode, 403);

  // O master da plataforma confirma.
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: auth(), body: { acao: 'confirmar-pagamento', tenant: 'loja-teste', pagamentoId: pagId } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.subscricao.ativa, true);
  assert.equal(r.body.subscricao.patrocinioDias, 4);

  // Dias extra de patrocínio.
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tokenDono }, body: { acao: 'pedir-pagamento', tenant: 'loja-teste', plano: 'extra', diasExtra: 4 } }), r);
  assert.equal(r.body.pagamento.valor, 8000);
  const extraId = r.body.pagamento.id;

  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: auth(), body: { acao: 'confirmar-pagamento', tenant: 'loja-teste', pagamentoId: extraId } }), r);
  assert.equal(r.body.subscricao.patrocinioDias, 8);

  // Agente de WhatsApp (promo forçada nos testes).
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tokenDono }, body: { acao: 'pedir-pagamento', tenant: 'loja-teste', plano: 'whatsapp' } }), r);
  assert.equal(r.body.pagamento.valor, 12500);
  const waId = r.body.pagamento.id;

  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: auth(), body: { acao: 'confirmar-pagamento', tenant: 'loja-teste', pagamentoId: waId } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.subscricao.agenteAtivo, true);

  // Ativação direta pelo master, sem pedido do dono.
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: auth(), body: { acao: 'ativar-plano', tenant: 'loja-teste', tipo: 'trimestral' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.subscricao.patrocinioDias, 12);

  // Atividade agregada de todas as lojas (master).
  r = resposta();
  await tenantApi({ method: 'GET', headers: auth(), query: { tenant: 'kuzola', atividade: '1', todas: '1' } }, r);
  assert.equal(r.statusCode, 200);
  assert.ok(Array.isArray(r.body.atividade) && r.body.atividade.length > 0);
  assert.ok(r.body.atividade.every(e => e.txt && e.d));

  // O dono de uma loja não age noutra.
  r = resposta();
  await tenantApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tokenDono }, body: { acao: 'pedir-pagamento', tenant: 'kuzola', plano: 'extra', diasExtra: 1 } }), r);
  assert.equal(r.statusCode, 403);
});

test('loja: taxa de entrega e se faz entregas', async () => {
  let r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'loja-entrega', dados: { marca: 'E', taxaEntrega: 2500, entregas: false } } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'loja-entrega' } }, r);
  assert.equal(r.body.tenant.taxaEntrega, 2500);
  assert.equal(r.body.tenant.entregas, false);

  // Valores absurdos são aparados.
  r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'loja-entrega', dados: { taxaEntrega: -50 } } }), r);
  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'loja-entrega' } }, r);
  assert.equal(r.body.tenant.taxaEntrega, 0);

  // Tipo de negócio e zonas de envio.
  r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'loja-entrega', dados: { tipo: 'loja', zonas: [{ nome: 'Talatona', valor: 1500 }, { nome: '', valor: 9 }] } } }), r);
  assert.equal(r.statusCode, 200);
  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'loja-entrega' } }, r);
  assert.equal(r.body.tenant.tipo, 'loja');
  assert.deepEqual(r.body.tenant.zonas, [{ nome: 'Talatona', valor: 1500 }]);
});

test('equipa: primeiro acesso obriga a mudar a senha', async () => {
  const ip = { 'x-forwarded-for': '198.51.100.7' };
  let r = resposta();
  await login(pedido({ headers: ip, body: { tenant: 'loja-nova', email: 'gestor@loja.ao', senha: 'gestor123' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.deveMudarSenha, true);
  const tk = r.body.token;

  r = resposta();
  await equipaApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tk }, body: { acao: 'mudar-senha', tenant: 'loja-nova', senhaAtual: 'errada', novaSenha: 'nova1234' } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await equipaApi(pedido({ method: 'POST', headers: { authorization: 'Bearer ' + tk }, body: { acao: 'mudar-senha', tenant: 'loja-nova', senhaAtual: 'gestor123', novaSenha: 'nova1234' } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await login(pedido({ headers: ip, body: { tenant: 'loja-nova', email: 'gestor@loja.ao', senha: 'nova1234' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.deveMudarSenha, false);

  r = resposta();
  await login(pedido({ headers: ip, body: { tenant: 'loja-nova', email: 'gestor@loja.ao', senha: 'gestor123' } }), r);
  assert.equal(r.statusCode, 401);
});

test('cashback: 5% por defeito e a loja escolhe a percentagem', async () => {
  // Sem configuração: 5% (10.000 Kz pagos -> 500 Kz).
  let r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'loja-padrao', pedido: { num: 'KZ-DEF01', nome: 'X', tel: '923000333', itens: [{ id: 'x', nome: 'Prato', qtd: 1, total: 10000 }], total: 10000 } } }), r);
  assert.equal(r.statusCode, 201);
  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'loja-padrao', num: 'KZ-DEF01', pago: true } }), r);
  assert.equal(r.statusCode, 200);
  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-padrao', tel: '923000333' } }, r);
  assert.equal(r.body.clube.carteira, 500);

  // A loja escolhe 7%.
  r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'loja-custom', dados: { marca: 'CUSTOM', fidelidade: { modo: 'cashback', cashback: 7 } } } }), r);
  assert.equal(r.statusCode, 200);
  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'loja-custom' } }, r);
  assert.equal(r.body.tenant.fidelidade.cashback, 7);

  r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'loja-custom', pedido: { num: 'KZ-CUS01', nome: 'Y', tel: '923000444', itens: [{ id: 'x', nome: 'Prato', qtd: 1, total: 10000 }], total: 10000 } } }), r);
  assert.equal(r.statusCode, 201);
  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'loja-custom', num: 'KZ-CUS01', pago: true } }), r);
  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-custom', tel: '923000444' } }, r);
  assert.equal(r.body.clube.carteira, 700);

  // Valores fora dos limites são aparados (60 -> 50).
  r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'loja-custom', dados: { marca: 'CUSTOM', fidelidade: { cashback: 60 } } } }), r);
  r = resposta();
  await tenantApi({ method: 'GET', headers: {}, query: { tenant: 'loja-custom' } }, r);
  assert.equal(r.body.tenant.fidelidade.cashback, 50);
});

test('cashback: percentagem configurável e carteira por loja', async () => {
  let r = resposta();
  await tenantApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'loja-cash', dados: { marca: 'CASH', nome: 'Loja Cash', fidelidade: { modo: 'cashback', cashback: 10 } } } }), r);
  assert.equal(r.statusCode, 200);

  // 10.000 Kz pagos -> 1.000 Kz de cashback.
  r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'loja-cash', pedido: { num: 'KZ-CASH01', nome: 'Rita', tel: '925111222', itens: [{ id: 'x', nome: 'Prato', qtd: 1, total: 10000 }], total: 10000 } } }), r);
  assert.equal(r.statusCode, 201);

  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-cash', tel: '925111222' } }, r);
  assert.equal(r.body.clube, null);

  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'loja-cash', num: 'KZ-CASH01', pago: true } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-cash', tel: '925111222' } }, r);
  assert.equal(r.body.clube.carteira, 1000);

  // Segunda compra: usa 400 Kz e ganha 10% de 9.600 = 960.
  r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'loja-cash', pedido: { num: 'KZ-CASH02', nome: 'Rita', tel: '925111222', itens: [{ id: 'x', nome: 'Prato', qtd: 1, total: 9600 }], total: 9600, cashbackUsado: 400 } } }), r);
  assert.equal(r.statusCode, 201);

  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'loja-cash', num: 'KZ-CASH02', pago: true } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-cash', tel: '925111222' } }, r);
  assert.equal(r.body.clube.carteira, 1000 - 400 + 960);

  // Reverter o pagamento repõe a carteira.
  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'loja-cash', num: 'KZ-CASH02', pago: false } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-cash', tel: '925111222' } }, r);
  assert.equal(r.body.clube.carteira, 1000);

  // Ranking de clientes para o painel.
  r = resposta();
  await tenantApi({ method: 'GET', headers: auth(), query: { tenant: 'loja-cash', clientes: '1' } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.clientes[0].tel, '925111222');
  assert.equal(r.body.clientes[0].total, 10000);
});

test('upload: guarda imagem com admin', async () => {
  const png = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').toString('base64');
  let r = resposta();
  await uploadApi(pedido({ body: { tenant: 'kuzola', mime: 'image/png', base64: png } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await uploadApi(pedido({ headers: auth(), body: { tenant: 'kuzola', mime: 'image/png', base64: png } }), r);
  assert.equal(r.statusCode, 200);
  assert.match(r.body.url, /^\/uploads\/tenants\/kuzola\/fotos\/[a-f0-9]+\.png$/);

  r = resposta();
  await uploadApi(pedido({ headers: auth(), body: { tenant: 'kuzola', mime: 'text/html', base64: png } }), r);
  assert.equal(r.statusCode, 400);
});

test('tenant inválido é recusado', async () => {
  const r = resposta();
  await menuApi({ method: 'GET', headers: {}, query: { tenant: '../etc' } }, r);
  assert.equal(r.statusCode, 400);
});

test('clube: cashback só credita com pagamento confirmado', async () => {
  const p = {
    num: 'KZ-CLUB01', data: Date.now(), modo: 'entrega', pagamento: 'Multicaixa Express',
    nome: 'Beto', tel: '924000222', itens: [{ nome: 'Duplo', qtd: 1, total: 5000 }],
    subtotal: 5000, total: 5000,
  };

  let r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'kuzola', pedido: p } }), r);
  assert.equal(r.statusCode, 201);

  // Ainda não há cartão: o pedido não está pago.
  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola', tel: '924000222' } }, r);
  assert.equal(r.body.clube, null);

  r = resposta();
  await pedidosApi(pedido({ method: 'PATCH', headers: auth(), body: { tenant: 'kuzola', num: 'KZ-CLUB01', pago: true } }), r);
  assert.equal(r.body.pedido.pago, true);

  // 5% por defeito de 5.000 Kz = 250 Kz na carteira + 1 pedido no desafio.
  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola', tel: '924000222' } }, r);
  assert.equal(r.body.clube.carteira, 250);
  assert.equal(r.body.clube.desafio.contagem, 1);
});

test('funções de IA exigem sessão de admin', async () => {
  const casos = [
    [imagemApi, { acao: 'gerar', prompt: 'burger' }],
    [imagemApi, { acao: 'buscar', q: 'burger' }],
    [iaMenuApi, { texto: 'Cheeseburger 4500' }, { acao: 'catalogar' }],
  ];
  for (const [fn, corpo, query] of casos) {
    const r = resposta();
    await fn(pedido({ body: corpo, query: query || {} }), r);
    assert.equal(r.statusCode, 401);
  }
});

test('rate limit: trava tentativas repetidas de login', async () => {
  let ultimo = 0;
  for (let i = 0; i < 12; i++) {
    const r = resposta();
    await login(pedido({ headers: { 'x-forwarded-for': '203.0.113.9' }, body: { senha: 'errada' } }), r);
    ultimo = r.statusCode;
    if (ultimo === 429) break;
  }
  assert.equal(ultimo, 429);
});

test('avaliações: cliente avalia o pedido e o dono aprova', async () => {
  const ip = { 'x-forwarded-for': '192.0.2.60' };
  let r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'loja-aval', pedido: { num: 'KZ-AVAL01', nome: 'Ana', tel: '923777888', itens: [{ id: 'x', nome: 'Prato', qtd: 1, total: 5000 }], total: 5000 } } }), r);
  assert.equal(r.statusCode, 201);

  // Telefone que não é o do pedido: recusado.
  r = resposta();
  await clubeApi(pedido({ headers: ip, body: { acao: 'avaliar', tenant: 'loja-aval', num: 'KZ-AVAL01', tel: '999999999', estrelas: 5 } }), r);
  assert.equal(r.statusCode, 403);

  r = resposta();
  await clubeApi(pedido({ headers: ip, body: { acao: 'avaliar', tenant: 'loja-aval', num: 'KZ-AVAL01', tel: '923777888', estrelas: 4, texto: 'Boa' } }), r);
  assert.equal(r.statusCode, 201);

  // Não se avalia duas vezes.
  r = resposta();
  await clubeApi(pedido({ headers: ip, body: { acao: 'avaliar', tenant: 'loja-aval', num: 'KZ-AVAL01', tel: '923777888', estrelas: 5 } }), r);
  assert.equal(r.statusCode, 409);

  // Ainda não aprovada: não aparece ao público.
  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-aval', avaliacoes: '1', publico: '1' } }, r);
  assert.equal(r.body.total, 0);

  // Só o admin vê a lista completa e aprova.
  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-aval', avaliacoes: '1' } }, r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await clubeApi(pedido({ method: 'PATCH', headers: auth(), body: { acao: 'moderar-avaliacao', tenant: 'loja-aval', num: 'KZ-AVAL01', moderar: 'aprovar' } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await clubeApi({ method: 'GET', headers: {}, query: { tenant: 'loja-aval', avaliacoes: '1', publico: '1' } }, r);
  assert.equal(r.body.media, 4);
  assert.equal(r.body.total, 1);
  assert.equal(r.body.avaliacoes[0].texto, 'Boa');
});

test('erros do frontend: registar (público) e ler/limpar (admin)', async () => {
  const ip = { 'x-forwarded-for': '192.0.2.70' };
  let r = resposta();
  await errosApi(pedido({ headers: ip, body: { mensagem: 'Falhou', pilha: 'stack', url: 'https://loja.test/x', loja: 'kuzola' } }), r);
  assert.equal(r.statusCode, 201);

  r = resposta();
  await errosApi({ method: 'GET', headers: {}, query: {} }, r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await errosApi({ method: 'GET', headers: auth(), query: {} }, r);
  assert.equal(r.statusCode, 200);
  const erro = r.body.erros[0];
  assert.equal(erro.mensagem, 'Falhou');

  // Só se apagam chaves de erros.
  r = resposta();
  await errosApi({ method: 'DELETE', headers: auth(), query: { chave: 'tenants/kuzola/menu' } }, r);
  assert.equal(r.statusCode, 400);

  r = resposta();
  await errosApi({ method: 'DELETE', headers: auth(), query: { chave: erro.chave } }, r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await errosApi({ method: 'GET', headers: auth(), query: {} }, r);
  assert.equal(r.body.erros.length, 0);
});

test('push: chave pública e subscrição só com admin', async () => {
  let r = resposta();
  await pushApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.chavePublica, 'chave-publica-teste');

  const sub = { endpoint: 'https://example.com/push/abc', keys: { p256dh: 'x', auth: 'y' } };
  r = resposta();
  await pushApi(pedido({ body: { tenant: 'kuzola', subscription: sub } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await pushApi(pedido({ headers: auth(), body: { tenant: 'kuzola', subscription: sub } }), r);
  assert.equal(r.statusCode, 200);

  // Sem chave privada VAPID não tenta enviar nada.
  assert.deepEqual(await enviarPush('kuzola', { titulo: 'x' }), { enviados: 0 });

  r = resposta();
  await pushApi({ method: 'DELETE', headers: auth(), query: { tenant: 'kuzola', endpoint: sub.endpoint } }, r);
  assert.equal(r.statusCode, 200);
});

test('stock: desconta no pedido e repõe ao apagar', async () => {
  let r = resposta();
  await menuApi(pedido({ method: 'PUT', headers: auth(), body: { tenant: 'kuzola', menu: [{ id: 'st1', nome: 'Burger', cat: 'Burgers', preco: 4500, stock: 3 }] } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await pedidosApi(pedido({ body: { tenant: 'kuzola', pedido: { num: 'KZ-STOCK1', nome: 'Ana', tel: '923111222', itens: [{ id: 'st1', nome: 'Burger', qtd: 2, total: 9000 }], total: 9000 } } }), r);
  assert.equal(r.statusCode, 201);

  r = resposta();
  await menuApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.equal(r.body.menu[0].stock, 1);

  r = resposta();
  await pedidosApi({ method: 'DELETE', headers: auth(), query: { tenant: 'kuzola', num: 'KZ-STOCK1' } }, r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await menuApi({ method: 'GET', headers: {}, query: { tenant: 'kuzola' } }, r);
  assert.equal(r.body.menu[0].stock, 3);
});

test('donos da plataforma entram por telefone e por email', async () => {
  const ip = { 'x-forwarded-for': '192.0.2.10' };
  let r = resposta();
  await login(pedido({ headers: ip, body: { email: '921346544', senha: 'Luba2026', tenant: 'kuzola' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.papel, 'master');
  assert.equal(r.body.plataforma, true);
  assert.ok(r.body.token);

  // O telefone entra com espaços/+244 e a senha errada não passa.
  r = resposta();
  await login(pedido({ headers: ip, body: { email: '+244 921 346 544', senha: 'errada', tenant: 'kuzola' } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await login(pedido({ headers: ip, body: { email: 'lubatechnology@gmail.com', senha: 'Luba2026', tenant: 'kuzola' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.plataforma, true);
});

test('recuperação: código de uso único repõe a senha', async () => {
  const ip = { 'x-forwarded-for': '192.0.2.20' };
  let r = resposta();
  await login(pedido({ headers: ip, body: { email: '921346544', senha: 'Luba2026' } }), r);
  assert.equal(r.statusCode, 200);
  const tk = r.body.token;

  r = resposta();
  await contaApi({ method: 'GET', headers: { authorization: 'Bearer ' + tk } }, r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.conta.tipo, 'dono');
  assert.ok(r.body.donos.length >= 2);

  r = resposta();
  await contaApi(pedido({ headers: { authorization: 'Bearer ' + tk }, body: { acao: 'gerar-recuperacao' } }), r);
  assert.equal(r.statusCode, 200);
  const codigo = r.body.codigo;
  assert.match(codigo, /^REC-/);

  // Código errado não passa.
  r = resposta();
  await contaApi(pedido({ headers: ip, body: { acao: 'recuperar', login: '921346544', codigo: 'REC-ERRADO', novaSenha: 'NovaSenha1' } }), r);
  assert.equal(r.statusCode, 401);

  r = resposta();
  await contaApi(pedido({ headers: ip, body: { acao: 'recuperar', login: '921346544', codigo, novaSenha: 'NovaSenha1' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.tipo, 'dono');

  // O código é de uso único.
  r = resposta();
  await contaApi(pedido({ headers: ip, body: { acao: 'recuperar', login: '921346544', codigo, novaSenha: 'Outra123' } }), r);
  assert.equal(r.statusCode, 401);

  // A senha antiga já não entra; a nova sim.
  r = resposta();
  await login(pedido({ headers: ip, body: { email: '921346544', senha: 'Luba2026' } }), r);
  assert.equal(r.statusCode, 401);
  r = resposta();
  await login(pedido({ headers: ip, body: { email: '921346544', senha: 'NovaSenha1' } }), r);
  assert.equal(r.statusCode, 200);

  // Membro da equipa também recupera (mesmo endpoint).
  r = resposta();
  await login(pedido({ headers: ip, body: { tenant: 'loja-nova', email: 'gestor@loja.ao', senha: 'nova1234' } }), r);
  assert.equal(r.statusCode, 200);
  const tkG = r.body.token;
  r = resposta();
  await contaApi(pedido({ headers: { authorization: 'Bearer ' + tkG }, body: { acao: 'gerar-recuperacao' } }), r);
  const codG = r.body.codigo;
  r = resposta();
  await contaApi(pedido({ headers: ip, body: { acao: 'recuperar', tenant: 'loja-nova', login: 'gestor@loja.ao', codigo: codG, novaSenha: 'gestor999' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.tipo, 'equipa');
});

test('um dono repõe a senha do outro dono', async () => {
  const ip = { 'x-forwarded-for': '192.0.2.30' };
  let r = resposta();
  await login(pedido({ headers: ip, body: { email: '921346544', senha: 'NovaSenha1' } }), r);
  assert.equal(r.statusCode, 200);
  const tk = r.body.token;

  r = resposta();
  await contaApi(pedido({ headers: { authorization: 'Bearer ' + tk }, body: { acao: 'repor-senha', login: 'lubatechnology@gmail.com', novaSenha: 'Luba2026b' } }), r);
  assert.equal(r.statusCode, 200);

  r = resposta();
  await login(pedido({ headers: ip, body: { email: 'lubatechnology@gmail.com', senha: 'Luba2026b' } }), r);
  assert.equal(r.statusCode, 200);
  assert.equal(r.body.plataforma, true);
});

