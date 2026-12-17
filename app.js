/* =========================================================
   KUZOLA Burger House · demo webapp
   Dados de demonstração. Para personalizar: CONFIG + MENU.
   ========================================================= */
/* ---------- Multi-tenant: cada hamburgueria vive num caminho (/nome-da-empresa) ---------- */
const TENANTES = {
  'kuzola': {
    id:'kuzola', tipo:'restaurante', marca:'KUZOLA', sub:'Burger House', nome:'KUZOLA Burger House',
    whatsapp:'244921346544', endereco:'Via S8, Talatona', cidade:'Luanda · Angola',
  },
  'sabor-do-norte': {
    id:'sabor-do-norte', tipo:'restaurante', marca:'SABOR DO NORTE', sub:'Cozinha & Grill', nome:'Sabor do Norte',
    whatsapp:'244923000111', endereco:'Rua 1, Morro Bento', cidade:'Luanda · Angola',
  },
  'compraaqui': {
    id:'compraaqui', tipo:'loja', marca:'COMPRAAQUI', sub:'Loja de diversos', nome:'CompraAqui',
    whatsapp:'244921346544', endereco:'Talatona, Luanda', cidade:'Luanda · Angola',
  },
};
const TENANTE = (() => {
  const host = (location.hostname || '').toLowerCase();
  if (location.protocol === 'file:') return { ...TENANTES['kuzola'] };
  const seg = location.pathname.split('/').filter(Boolean)[0];
  /* O domínio das lojas abre a face de loja; o resto abre restaurante. */
  if (!seg) return { ...(TENANTES[/(compraaqui|compra-aqui|compraki)/.test(host) ? 'compraaqui' : 'kuzola']) };
  /* Qualquer caminho é uma loja: /nome-da-loja. A configuração vem do servidor. */
  return TENANTES[seg] || {
    id: seg, tipo:'restaurante', marca: seg.replace(/-/g, ' ').toUpperCase(), sub: 'Restaurante',
    nome: seg, whatsapp: '', endereco: '', cidade: 'Angola',
  };
})();
const K = k => TENANTE.id + '_' + k;
try { Object.assign(TENANTE, JSON.parse(localStorage.getItem(TENANTE.id + '_cfg') || '{}')); } catch(e){}
/* Duas faces da mesma plataforma: restaurante e loja (CompraAqui). */
const ehLoja = () => TENANTE.tipo === 'loja';

const CONFIG = {
  nome: TENANTE.nome,
  whatsapp: TENANTE.whatsapp,        // número do restaurante (demo) — substituir
  taxaEntrega: 1000,
  entregaGratisAcima: 15000,
  moeda: 'Kz',
  promo: 'KUZOLA10',               // código de 10%
  descontoPromo: 0.10,
};
const ESTADOS = [
  { chave:'recebido',  rotulo:'Pedido recebido',   detalhe:'Confirmámos a tua encomenda', seg:0 },
  { chave:'preparacao',rotulo:'Em preparação',     detalhe:'A tua burger está na grelha',  seg:45 },
  { chave:'caminho',   rotulo:'A caminho',         detalhe:'O estafeta vai a caminho',     seg:120 },
  { chave:'entregue',  rotulo:'Entregue',          detalhe:'Bom apetite!',                 seg:240 },
];
const MENU = [
  { id:'kuzola-classico', cat:'Burgers', nome:'Cheeseburger', desc:'Vitela 160g, queijo cheddar, alface, tomate e molho da casa no pão brioche.', preco:4500, tag:'Mais pedido', extras:['Queijo extra','Bacon','Ovo estrelado'] },
  { id:'kalulu-duplo',    cat:'Burgers', nome:'Hambúrguer Duplo com Bacon',    desc:'Dupla de vitela, cheddar duplo, bacon fumado e cebola caramelizada.',        preco:6200, tag:'Duplo', extras:['Queijo extra','Bacon','Ovo estrelado','Molho picante'] },
  { id:'mutamba-bbq',     cat:'Burgers', nome:'Hambúrguer de Frango',     desc:'Frango grelhado marinado, molho barbecue fumado e coleslaw fresco.',        preco:5500, extras:['Queijo extra','Bacon','Molho picante'] },
  { id:'kissama-spicy',   cat:'Burgers', nome:'Hambúrguer Picante', desc:'Vitela 160g, piri-piri da casa, queijo e cebola roxa crocante.',          preco:5300, tag:'Picante', extras:['Queijo extra','Molho picante','Ovo estrelado'] },
  { id:'tundavala-veggie',cat:'Burgers', nome:'Hambúrguer Vegetariano',desc:'Grão-de-bico e legumes, abacate, tomate e maionese vegetal.',              preco:4900, tag:'Vegetariano', extras:['Queijo extra','Abacate','Ovo estrelado'] },
  { id:'batata-frita',    cat:'Acompanhamentos', nome:'Batata Frita', desc:'Batata crocante com sal fino e orégãos.', preco:1500 },
  { id:'batata-rustica',  cat:'Acompanhamentos', nome:'Batata Rústica', desc:'Com alho confitado e maionese da casa.', preco:1800 },
  { id:'onion-rings',     cat:'Acompanhamentos', nome:'Anéis de Cebola', desc:'Anéis de cebola panados com molho barbecue.', preco:1700 },
  { id:'mandioca-frita',  cat:'Acompanhamentos', nome:'Mandioca Frita', desc:'Mandioca fina e crocante com molho de piri-piri.', preco:1400 },
  { id:'refri',           cat:'Bebidas', nome:'Refrigerante', desc:'Cola, laranja ou limão gelado (330 ml).', preco:700 },
  { id:'sumo-mucua',      cat:'Bebidas', nome:'Sumo de Fruta', desc:'Fruta fresca batida, levemente adoçada.', preco:1200 },
  { id:'agua',            cat:'Bebidas', nome:'Água Mineral', desc:'500 ml, sem gás.', preco:400 },
  { id:'cuca',            cat:'Bebidas', nome:'Cerveja', desc:'Gelada, 33 cl.', preco:900 },
  { id:'mousse-maracuja', cat:'Sobremesas', nome:'Mousse de Maracujá', desc:'Maracujá fresco com chantilly.', preco:1300 },
];
const PONTOS = ['Mal passado','Médio','Bem passado'];
/* Catálogo de demonstração da face de loja (Compraki). */
const MENU_LOJA = [
  { id:'loja-panelas', cat:'Casa', nome:'Jogo de panelas', desc:'3 peças antiaderentes, para todos os fogões.', preco:18500, tag:'Mais vendido' },
  { id:'loja-lampada', cat:'Casa', nome:'Lâmpada LED', desc:'9W, luz quente, poupança de energia.', preco:1500 },
  { id:'loja-toalha', cat:'Casa', nome:'Toalha de banho', desc:'Algodão macio, 70×140 cm.', preco:4500 },
  { id:'loja-carregador', cat:'Tecnologia', nome:'Carregador USB-C', desc:'Rápido, 20W, cabo incluído.', preco:6500, tag:'Novo' },
  { id:'loja-auscultadores', cat:'Tecnologia', nome:'Auscultadores Bluetooth', desc:'Sem fios, 8h de bateria.', preco:12000 },
  { id:'loja-powerbank', cat:'Tecnologia', nome:'Power bank', desc:'10.000 mAh, duas saídas.', preco:9000 },
  { id:'loja-tshirt', cat:'Moda', nome:'T-shirt básica', desc:'Algodão 100%, corte normal.', preco:5500, variacoes:[{ nome:'Tamanho', opcoes:['P','M','G','GG'] }, { nome:'Cor', opcoes:['Preto','Branco','Bege'] }] },
  { id:'loja-bone', cat:'Moda', nome:'Boné', desc:'Ajustável, com proteção solar.', preco:3500 },
  { id:'loja-creme', cat:'Beleza', nome:'Creme hidratante', desc:'200 ml, com karité.', preco:3800 },
  { id:'loja-sabonete', cat:'Beleza', nome:'Sabonete artesanal', desc:'Feito à mão, aroma de coco.', preco:1200 },
  { id:'loja-agua', cat:'Bebidas', nome:'Água mineral', desc:'500 ml, sem gás.', preco:400 },
  { id:'loja-sumo', cat:'Bebidas', nome:'Sumo natural', desc:'Fruta fresca, 250 ml.', preco:900 },
];
const REMOVER = ['Cebola','Tomate','Alface','Pickles'];
/* Fotografia: quando houver imagens, preencher aqui, ex.:
   FOTOS = { hero:'img/hero.jpg', 'kuzola-classico':'img/burger-classico.jpg' } */
let FOTOS = {
  hero:'img/hero.jpg',
  'kuzola-classico':'img/burger-classico.jpg',
  'kalulu-duplo':'img/burger-duplo.jpg',
  'mutamba-bbq':'img/burger-frango.jpg',
  'kissama-spicy':'img/burger-picante.jpg',
  'tundavala-veggie':'img/burger-veggie.jpg',
  'batata-frita':'img/batata-frita.jpg',
  'batata-rustica':'img/batata-rustica.jpg',
  'onion-rings':'img/onion-rings.jpg',
  'mandioca-frita':'img/mandioca.jpg',
  refri:'img/refri.jpg',
  'sumo-mucua':'img/sumo.jpg',
  agua:'img/agua.jpg',
  cuca:'img/cuca.jpg',
  'mousse-maracuja':'img/mousse.jpg',
};
const HORARIO_PADRAO = { 0:[[12,21]], 1:[[11.5,22]], 2:[[11.5,22]], 3:[[11.5,22]], 4:[[11.5,22]], 5:[[11.5,23.5]], 6:[[11.5,23.5]] };
/* Horário da loja configurável (Definições): { abre:'HH:MM', fecha:'HH:MM', dias:[0..6] }. */
function horarioLoja(){
  const h = TENANTE.horario;
  if (!h || !h.abre || !h.fecha) return HORARIO_PADRAO;
  const min = v => { const [a, b] = String(v).split(':').map(Number); return a + (b || 0) / 60; };
  const mapa = {};
  (Array.isArray(h.dias) ? h.dias : [0,1,2,3,4,5,6]).forEach(d => { mapa[d] = [[min(h.abre), min(h.fecha)]]; });
  return Object.keys(mapa).length ? mapa : HORARIO_PADRAO;
}
const hojeISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
const feriadoHoje = () => (TENANTE.feriados || []).includes(hojeISO());
const lojaAbertaAgora = () => { if (feriadoHoje()) return false; const a = new Date(); const h = a.getHours() + a.getMinutes()/60; return (horarioLoja()[a.getDay()] || []).some(([i, f]) => h >= i && h < f); };
function atualizarInfoLoja(){
  const ul = document.getElementById('infoEntregas');
  if (!ul) return;
  const horario = TENANTE.horario ? `${TENANTE.horario.abre}–${TENANTE.horario.fecha}` : '11:30–22:00';
  ul.innerHTML = `
    <li>${fazEntregas() ? 'Entrega <b>' + kz(taxaEntregaLoja()) + '</b>' : 'Entrega <b>Só recolha na loja</b>'}</li>
    <li>Entrega grátis <b>acima de ${kz(CONFIG.entregaGratisAcima)}</b></li>
    <li>Pagamento <b>Dinheiro · Multicaixa Express · Transferência</b></li>
    <li>Recolha na loja <b>grátis</b></li>
    <li>Horário <b>${esc(horario)}</b></li>`;
}
function estadoLoja(){
  const el = document.getElementById('estadoLoja');
  if (!el) return;
  if (feriadoHoje()){ el.classList.add('fechado'); el.innerHTML = '<i></i>Fechado hoje (feriado)'; return; }
  const agora = new Date();
  const h = agora.getHours() + agora.getMinutes()/60;
  const horario = horarioLoja();
  const janelas = horario[agora.getDay()] || [];
  const fmt = n => String(Math.floor(n)).padStart(2,'0') + 'h' + (n % 1 ? '30' : '00');
  const dentro = janelas.find(([a,b]) => h >= a && h < b);
  if (dentro){ el.classList.remove('fechado'); el.innerHTML = '<i></i>Aberto agora · até ' + fmt(dentro[1]); }
  else {
    el.classList.add('fechado');
    const proxima = janelas.find(([a]) => h < a);
    if (proxima) el.innerHTML = '<i></i>Fechado · abre às ' + fmt(proxima[0]);
    else {
      let texto = 'Fechado';
      for (let d = 1; d <= 7; d++){
        const j = horario[(agora.getDay() + d) % 7];
        if (j && j.length){ texto = 'Fechado · abre ' + (d === 1 ? 'amanhã' : 'em breve') + ' às ' + fmt(j[0][0]); break; }
      }
      el.innerHTML = '<i></i>' + texto;
    }
  }
}
function visual(item){
  const foto = (item.fotos && item.fotos.length) ? item.fotos[0] : FOTOS[item.id];
  const segura = resolverFoto(foto);
  return segura ? `<img src="${esc(segura)}" alt="${esc(item.nome)}" loading="lazy">` : arte(item.cat);
}

/* ---------- estado ---------- */
let carrinho = JSON.parse(localStorage.getItem(K('cart')) || '[]');
let pedidos = JSON.parse(localStorage.getItem(K('orders')) || '[]');
let promoAplicada = localStorage.getItem(K('promo')) === CONFIG.promo;
let categoriaAtiva = 'Tudo';
let produtoAtual = null;
let opcoes = { ponto:'Médio', extras:[], acomp:[], remover:[], variacoes:{}, qtd:1, nota:'' };
let modoEntrega = 'entrega';
let pagamento = 'Dinheiro';
let usarCashback = localStorage.getItem(K('cashback_pref')) === 'usar';
/* Percentagem de cashback: a loja escolhe (0–50%), o padrão para todas é 5%. */
const pctCashbackValido = v => {
  if (v === null || v === undefined || v === '') return 5;
  const n = Math.round(+v);
  return Number.isFinite(n) ? Math.max(0, Math.min(50, n)) : 5;
};
const fidCfg = () => ({
  cashback: pctCashbackValido((TENANTE.fidelidade || {}).cashback),
  desafio: !TENANTE.fidelidade || TENANTE.fidelidade.desafio !== false,
});
let formCheckout = { nome:'', tel:'', morada:'', notas:'', mcx:'' };
/* Mesa: vem do QR (?mesa=4) e ativa o modo "comer na mesa". */
let mesaAtual = (new URLSearchParams(location.search).get('mesa') || '').trim().slice(0, 6);
if (mesaAtual) modoEntrega = 'mesa';
/* Moradas favoritas do cliente (guardadas neste dispositivo). */
let moradasFav = JSON.parse(localStorage.getItem(K('moradas')) || '[]');
/* Favoritos da loja (coração). */
let favoritos = JSON.parse(localStorage.getItem(K('favoritos')) || '[]');
/* Ordenação do catálogo da loja: novidade (ordem do menu), preço crescente/decrescente. */
let ordemLoja = 'novidade';
/* Identidade do cliente: depois do primeiro pedido, nome e número ficam guardados. */
let identidade = JSON.parse(localStorage.getItem(K('identidade')) || 'null') || { nome:'', tel:'' };

const kz = n => n.toLocaleString('pt-AO').replace(/\u00A0/g,' ') + ' ' + CONFIG.moeda;
const $ = id => document.getElementById(id);
const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const jsAttr = v => esc(JSON.stringify(v));
const fotoSegura = f => (typeof f === 'string' && (/^https?:\/\//i.test(f) || /^data:image\//i.test(f) || /^img\//i.test(f) || /^\/uploads\//i.test(f))) ? f : '';
/* Caminhos "img/..." são relativos ao projeto, não à loja em /nome. */
const resolverFoto = f => { const s = fotoSegura(f); if (!s) return ''; return /^img\//.test(s) && /^https?:$/.test(location.protocol) ? '/' + s : s; };
/* Cabeçalho de sessão para as funções de IA do servidor. */
const apiAuth = () => { const t = localStorage.getItem(K('api_token')); return t ? { Authorization: 'Bearer ' + t } : {}; };
const guardar = () => {
  localStorage.setItem(K('cart'), JSON.stringify(carrinho));
  localStorage.setItem(K('orders'), JSON.stringify(pedidos));
  localStorage.setItem(K('promo'), promoAplicada ? CONFIG.promo : '');
};

function toast(msg){
  const t = $('toast'); t.textContent = msg; t.classList.add('ativo');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('ativo'), 1900);
}

let menu = JSON.parse(localStorage.getItem(K('menu')) || 'null') || (TENANTES[TENANTE.id] ? (ehLoja() ? MENU_LOJA : MENU) : []);
const guardarMenu = () => { localStorage.setItem(K('menu'), JSON.stringify(menu)); if (window.SYNC) SYNC.menuGuardado(menu); };
const precoEfetivo = m => (m.precoPromo ?? m.preco);

/* ---------- arte SVG ---------- */
function arte(cat, cor, cor2){
  const c1 = cor || '#D4A63F', c2 = cor2 || '#8A5A2B';
  if (cat === 'Casa') return `<svg viewBox="0 0 120 120" fill="none"><path d="M24 56 60 26l36 30v38a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" fill="${c1}" opacity=".28"/><path d="M30 58 60 34l30 24v36H30z" fill="${c1}"/><rect x="52" y="74" width="16" height="20" rx="2" fill="${c2}"/><rect x="38" y="62" width="12" height="10" rx="2" fill="rgba(255,255,255,.35)"/></svg>`;
  if (cat === 'Tecnologia') return `<svg viewBox="0 0 120 120" fill="none"><rect x="36" y="18" width="48" height="84" rx="10" fill="${c1}" opacity=".3"/><rect x="41" y="24" width="38" height="72" rx="7" fill="${c1}"/><rect x="46" y="32" width="28" height="46" rx="3" fill="${c2}" opacity=".6"/><circle cx="60" cy="88" r="3.5" fill="${c2}"/></svg>`;
  if (cat === 'Moda') return `<svg viewBox="0 0 120 120" fill="none"><path d="M44 26 30 36l-8 22 16 8v28h44V66l16-8-8-22-14-10-6 6h-16z" fill="${c1}" opacity=".3"/><path d="M44 30 34 38l-6 18 12 6v26h40V62l12-6-6-18-10-8-6 7H50z" fill="${c1}"/><path d="M50 23h20" stroke="${c2}" stroke-width="4" stroke-linecap="round"/></svg>`;
  if (cat === 'Beleza') return `<svg viewBox="0 0 120 120" fill="none"><rect x="46" y="38" width="28" height="56" rx="8" fill="${c1}" opacity=".3"/><rect x="50" y="44" width="20" height="46" rx="6" fill="${c1}"/><rect x="54" y="20" width="12" height="18" rx="4" fill="${c2}"/><path d="M54 24h12" stroke="rgba(255,255,255,.4)" stroke-width="2"/><ellipse cx="60" cy="100" rx="18" ry="4" fill="${c2}" opacity=".4"/></svg>`;
  if (cat === 'Bebidas') return `<svg viewBox="0 0 120 120" fill="none"><path d="M38 30h44l-6 58H44z" fill="${c1}" opacity=".25"/><path d="M38 30h44l-4 40H42z" fill="${c1}"/><rect x="58" y="12" width="5" height="30" rx="2.5" fill="${c2}"/><rect x="42" y="36" width="36" height="6" rx="3" fill="rgba(255,255,255,.25)"/><ellipse cx="60" cy="92" rx="22" ry="5" fill="${c2}" opacity=".5"/></svg>`;
  if (cat === 'Sobremesas') return `<svg viewBox="0 0 120 120" fill="none"><path d="M34 46h52l-8 46H42z" fill="${c1}" opacity=".25"/><path d="M38 52h44l-5 34H43z" fill="${c1}"/><circle cx="60" cy="42" r="14" fill="${c2}"/><circle cx="54" cy="36" r="4" fill="rgba(255,255,255,.35)"/><ellipse cx="60" cy="99" rx="24" ry="5" fill="${c2}" opacity=".5"/></svg>`;
  if (cat === 'Acompanhamentos') return `<svg viewBox="0 0 120 120" fill="none"><path d="M34 44h52l-6 52H40z" fill="${c1}"/><path d="M40 54h40l-4 34H44z" fill="${c2}" opacity=".55"/><g fill="${c1}"><rect x="44" y="18" width="7" height="34" rx="3" transform="rotate(-8 44 18)"/><rect x="56" y="12" width="7" height="40" rx="3"/><rect x="68" y="16" width="7" height="36" rx="3" transform="rotate(7 68 16)"/></g></svg>`;
  /* burger */
  return `<svg viewBox="0 0 120 120" fill="none">
    <path d="M18 52q0-26 42-26t42 26v5q-42 9-84 0z" fill="${c1}"/>
    <g fill="#FFF3D6" opacity=".85"><ellipse cx="42" cy="40" rx="3" ry="1.8"/><ellipse cx="60" cy="34" rx="3" ry="1.8"/><ellipse cx="78" cy="41" rx="3" ry="1.8"/><ellipse cx="52" cy="47" rx="2.6" ry="1.6"/><ellipse cx="70" cy="49" rx="2.6" ry="1.6"/></g>
    <path d="M16 64q22 9 44 2t44-2l-2 6q-21 8-42 1T18 70z" fill="#7BA05B"/>
    <path d="M20 72h80l-5 7H25z" fill="#F2C14E"/>
    <path d="M22 80h76q2 0 2 2v5H20v-5q0-2 2-2z" fill="${c2}"/>
    <path d="M22 89h76l-1 5H23z" fill="#B84A39"/>
    <path d="M24 96h72q0 12-36 12t-36-12z" fill="${c1}"/>
  </svg>`;
}

/* ---------- menu ---------- */
function renderCategorias(){
  /* "Acompanhamentos" não é uma categoria à parte: aparece como extra na ficha do produto. */
  const cats = ['Tudo', ...(ehLoja() ? ['Favoritos'] : []), ...[...new Set(menu.map(m => m.cat).filter(Boolean))].filter(c => c !== 'Acompanhamentos')];
  let html = cats.map(c =>
    `<button class="chip ${c===categoriaAtiva?'ativo':''}" onclick="categoriaAtiva=${jsAttr(c)};renderCategorias();renderMenu()">${esc(c)}</button>`).join('');
  if (ehLoja()){
    html += `<span class="chip-sep" aria-hidden="true"></span>` + [['novidade','Novidades'],['preco-asc','Preço ↑'],['preco-desc','Preço ↓']].map(([id, rot]) =>
      `<button class="chip ordem ${ordemLoja===id?'ativo':''}" onclick="ordemLoja='${id}';renderCategorias();renderMenu()">${rot}</button>`).join('');
  }
  $('categorias').innerHTML = html;
}
function renderMenu(){
  const q = ($('busca').value || '').toLowerCase().trim();
  const lista = menu.filter(m => m.disponivel !== false && (categoriaAtiva==='Tudo' || (categoriaAtiva==='Favoritos' ? favoritos.includes(m.id) : m.cat===categoriaAtiva)) && (!q || (m.nome+' '+m.desc).toLowerCase().includes(q)));
  if (ehLoja() && ordemLoja !== 'novidade'){
    lista.sort((a, b) => ordemLoja === 'preco-asc' ? precoEfetivo(a) - precoEfetivo(b) : precoEfetivo(b) - precoEfetivo(a));
  }
  $('contagemMenu').textContent = lista.length + (ehLoja() ? ' produtos' : ' pratos');
  /* Enquanto a loja sincroniza e ainda não há menu, mostra esqueletos em vez de vazio. */
  if (window.__sincronizando && !menu.length){
    $('grelha').innerHTML = Array.from({ length: 6 }, () => '<div class="prato skel"><div class="arte skel-arte"></div><div class="skel-linha"></div><div class="skel-linha curta"></div></div>').join('');
    return;
  }
  $('grelha').innerHTML = lista.map((m,i) => {
    const esgotado = m.stock === 0;
    return `
    <button class="prato ${esgotado ? 'esgotado' : ''}" style="animation-delay:${i*35}ms" onclick="abrirProduto(${jsAttr(m.id)})">
      ${esgotado ? `<span class="tag">Esgotado</span>` : (m.tag ? `<span class="tag">${esc(m.tag)}</span>` : '')}
      ${m.precoPromo?`<span class="tag promo">Promo</span>`:''}
      <div class="arte" style="background:radial-gradient(120% 120% at 50% 0%, rgba(212,166,63,.14), transparent 60%)">${visual(m)}</div>
      <div class="corpo">
        <h3>${esc(m.nome)}</h3>
        <p>${esc(m.desc)}</p>
        <div class="linha"><span class="preco">${m.precoPromo?`<s>${kz(m.preco)}</s> `:''}${kz(precoEfetivo(m))}</span><span class="mais">+</span></div>
      </div>
    </button>`;
  }).join('') || `<div class="vazio" style="grid-column:1/-1">Nada encontrado. Tenta outra pesquisa.</div>`;
}

/* ---------- produto ---------- */
function abrirProduto(id){
  produtoAtual = menu.find(m => m.id === id);
  if (!produtoAtual) return;
  if (produtoAtual.stock === 0){ toast('Esgotado por agora'); return; }
  opcoes = { ponto:'Médio', extras:[], acomp:[], remover:[], variacoes:{}, qtd:1, nota:'' };
  $('produtoNome').textContent = produtoAtual.nome;
  const extras = produtoAtual.extras || [];
  const galeria = [...(produtoAtual.fotos || []), ...(FOTOS[produtoAtual.id] ? [FOTOS[produtoAtual.id]] : [])];
  $('produtoCorpo').innerHTML = `
    <div class="produto-arte" id="produtoFoto" style="background:radial-gradient(120% 120% at 50% 0%, rgba(212,166,63,.18), transparent 62%)">${visual(produtoAtual)}</div>
    ${galeria.length > 1 ? `<div class="thumbs">${galeria.map(f => `<img src="${esc(resolverFoto(f))}" onclick="trocarFotoProduto(this.src)" alt="">`).join('')}</div>` : ''}
    <p class="prod-desc">${esc(produtoAtual.desc)}</p>
    <div style="font-size:18px;font-weight:700;color:var(--ouro-2)">${kz(produtoAtual.preco)}</div>
    ${ehLoja() ? `<button type="button" class="mini-link btn-fav" style="margin:6px 0 2px" onclick="alternarFavorito(${jsAttr(produtoAtual.id)}, this)">${ehFavorito(produtoAtual.id) ? '♥ Remover dos favoritos' : '♡ Guardar nos favoritos'}</button>` : ''}
    ${(() => {
      /* Acompanhamentos entram como extra no topo da ficha (não como categoria). */
      const acomp = menu.filter(m => m.cat === 'Acompanhamentos' && m.disponivel !== false && m.id !== produtoAtual.id);
      return acomp.length ? `<div class="opcao-grupo"><h4>Acompanhamentos <em>opcional</em></h4>
        ${acomp.map(a => `<label class="opcao esc"><input type="checkbox" onchange="toggleAcomp(${jsAttr(a.id)}, this.checked)"><span>${esc(a.nome)}</span><span class="pr">${kz(precoEfetivo(a))}</span></label>`).join('')}
      </div>` : '';
    })()}
    ${(produtoAtual.variacoes || []).length ? `<div class="opcao-grupo"><h4>Escolhe o modelo</h4>
      ${produtoAtual.variacoes.map(v => `<div style="margin-bottom:8px">
        <div class="dica" style="margin-bottom:4px">${esc(v.nome)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${(v.opcoes || []).map(o => `<button type="button" class="chip" data-grupo="${esc(v.nome)}" data-valor="${esc(o)}" onclick="escolherVariacao(this)">${esc(o)}</button>`).join('')}</div>
      </div>`).join('')}
    </div>` : ''}
    ${!ehLoja() && produtoAtual.cat==='Burgers' ? `
    <div class="opcao-grupo"><h4>Ponto da carne <em>obrigatório</em></h4>
      ${PONTOS.map(p=>`<label class="opcao"><input type="radio" name="ponto" value="${esc(p)}" ${p==='Médio'?'checked':''} onchange="opcoes.ponto=${jsAttr(p)};atualizarTotal()"><span>${esc(p)}</span></label>`).join('')}
    </div>` : ''}
    ${extras.length ? `
    <div class="opcao-grupo"><h4>Extras <em>opcional</em></h4>
      ${extras.map(e=>`<label class="opcao esc"><input type="checkbox" value="${esc(e)}" onchange="toggleExtra(${jsAttr(e)},this.checked)"><span>${esc(e)}</span><span class="pr">+500 Kz</span></label>`).join('')}
    </div>` : ''}
    ${!ehLoja() && produtoAtual.cat==='Burgers' ? `
    <div class="opcao-grupo"><h4>Remover <em>toca no que não queres</em></h4>
      <div class="remover-chips">${REMOVER.map(r=>`<button type="button" onclick="toggleRemover('${r}',this)">${r}</button>`).join('')}</div>
    </div>` : ''}
    <div class="opcao-grupo"><h4>${ehLoja() ? 'Nota para a loja' : 'Nota para a cozinha'}</h4>
      <input style="width:100%;background:var(--cartao);border:1px solid var(--linha);border-radius:12px;padding:11px 13px;font-size:13px;outline:0" placeholder="Ex.: sem picante, bem tostado…" oninput="opcoes.nota=this.value">
    </div>
  `;
  atualizarTotal();
  const fotoGrande = document.querySelector('#produtoFoto img');
  if (fotoGrande) fotoGrande.onclick = () => abrirFoto(fotoGrande.src);
  abrirFolha('folhaProduto');
}
function toggleExtra(e, on){ opcoes.extras = on ? [...opcoes.extras, e] : opcoes.extras.filter(x => x !== e); atualizarTotal(); }
function toggleAcomp(id, on){
  const it = menu.find(m => m.id === id);
  if (!it) return;
  const entrada = { id, nome: it.nome, preco: precoEfetivo(it) };
  opcoes.acomp = on ? [...opcoes.acomp, entrada] : opcoes.acomp.filter(x => x.id !== id);
  atualizarTotal();
}
function toggleRemover(r, el){ el.classList.toggle('on'); opcoes.remover = el.classList.contains('on') ? [...opcoes.remover, r] : opcoes.remover.filter(x => x !== r); }
function escolherVariacao(el){
  const grupo = el.dataset.grupo, valor = el.dataset.valor;
  [...el.parentElement.querySelectorAll('.chip')].forEach(b => b.classList.remove('ativo'));
  el.classList.add('ativo');
  opcoes.variacoes[grupo] = valor;
}
const ehFavorito = id => favoritos.includes(id);
function alternarFavorito(id, btn){
  favoritos = ehFavorito(id) ? favoritos.filter(x => x !== id) : [...favoritos, id];
  localStorage.setItem(K('favoritos'), JSON.stringify(favoritos));
  if (btn) btn.textContent = ehFavorito(id) ? '♥ Remover dos favoritos' : '♡ Guardar nos favoritos';
  renderCategorias(); renderMenu();
}
function precoProduto(){
  let p = produtoAtual.preco + opcoes.extras.length * 500 + opcoes.acomp.reduce((s, a) => s + a.preco, 0);
  return p * opcoes.qtd;
}
function atualizarTotal(){ $('produtoTotal').textContent = kz(precoProduto()); }

$('produtoAdicionar').addEventListener('click', () => {
  const varsel = Object.entries(opcoes.variacoes || {}).map(([g, v]) => g + ': ' + v);
  const chave = JSON.stringify({ id:produtoAtual.id, ponto:opcoes.ponto, extras:opcoes.extras, acomp:opcoes.acomp.map(a => a.id), remover:opcoes.remover, nota:opcoes.nota, variacoes:opcoes.variacoes });
  const detalhes = [...(ehLoja() ? [] : [opcoes.ponto]), ...varsel, ...opcoes.extras, ...opcoes.acomp.map(a => a.nome), ...(opcoes.remover.length?['sem '+opcoes.remover.join(', ')]:[])].filter(Boolean).join(' · ');
  const valorExtras = opcoes.extras.length * 500 + opcoes.acomp.reduce((s, a) => s + a.preco, 0);
  const existente = carrinho.find(i => i.chave === chave);
  if (existente) existente.qtd += opcoes.qtd;
  else carrinho.push({ chave, id:produtoAtual.id, nome:produtoAtual.nome, cat:produtoAtual.cat, base:precoEfetivo(produtoAtual), extras:valorExtras, qtd:opcoes.qtd, detalhes, nota:opcoes.nota });
  guardar(); atualizarBadge(); fecharTudo(); toast(produtoAtual.nome + ' adicionado ao carrinho');
});

/* ---------- carrinho ---------- */
const subtotal = () => carrinho.reduce((s,i) => s + (i.base + i.extras) * i.qtd, 0);
function desconto(){ return promoAplicada ? Math.round(subtotal() * CONFIG.descontoPromo) : 0; }
const taxaEntregaLoja = () => {
  const n = Math.round(+(TENANTE.taxaEntrega));
  return Number.isFinite(n) ? Math.max(0, n) : CONFIG.taxaEntrega;
};
const fazEntregas = () => TENANTE.entregas !== false;
const rotEnvio = () => ehLoja() ? 'Envio' : 'Entrega';
let zonaAtual = '';
const zonasLoja = () => Array.isArray(TENANTE.zonas) ? TENANTE.zonas : [];
function taxaEntrega(){ if(modoEntrega!=='entrega' || !fazEntregas()) return 0; const s = subtotal(); if (s >= CONFIG.entregaGratisAcima) return 0; const z = zonasLoja().find(x => x.nome === zonaAtual); return z ? z.valor : taxaEntregaLoja(); }
const cashbackDisponivel = () => Math.max(0, Math.round(clube.carteira || 0));
const cashbackUsado = () => usarCashback ? Math.max(0, Math.min(cashbackDisponivel(), subtotal() - desconto() + taxaEntrega())) : 0;
function alternarCashback(on, onde){
  usarCashback = on;
  try { localStorage.setItem(K('cashback_pref'), on ? 'usar' : 'acumular'); } catch (e) {}
  if (onde === 'carrinho') renderCarrinho(); else renderCheckout();
}
function totalCarrinho(){ return Math.max(0, subtotal() - desconto() + taxaEntrega() - cashbackUsado()); }
function atualizarBadge(){
  const n = carrinho.reduce((s,i) => s + i.qtd, 0);
  const b = $('badgeCarrinho'); b.textContent = n; b.hidden = n === 0;
  b.classList.remove('pulso'); void b.offsetWidth; b.classList.add('pulso');
  const bf = $('badgeFlutuante'), tf = $('totalFlutuante');
  if (bf) bf.textContent = n;
  if (tf) tf.textContent = kz(Math.max(0, subtotal() - desconto()));
  posicionarCarrinhoFlutuante();
}
function renderCarrinho(){
  if (!carrinho.length){
    $('carrinhoCorpo').innerHTML = `<div class="vazio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M3 4h2l2.4 10.8a1.6 1.6 0 0 0 1.6 1.2h7.8a1.6 1.6 0 0 0 1.6-1.2L20 8H6"/></svg><br>O carrinho está vazio.<br>Escolhe algo saboroso no menu.</div>`;
    $('carrinhoPe').hidden = true; return;
  }
  $('carrinhoPe').hidden = false;
  $('carrinhoCorpo').innerHTML = carrinho.map((i,ix) => `
    <div class="item-carrinho">
      <div class="arte-mini" style="background:radial-gradient(120% 120% at 50% 0%, rgba(212,166,63,.16), transparent 60%)">${visual(i)}</div>
      <div class="dados">
        <h4>${esc(i.nome)}</h4>
        <small>${i.detalhes ? esc(i.detalhes) : '&nbsp;'}</small>
        <div class="linha">
          <div class="qtd-mini"><button onclick="mudarQtd(${ix},-1)">-</button><span>${i.qtd}</span><button onclick="mudarQtd(${ix},1)">+</button></div>
          <span class="preco">${kz((i.base+i.extras)*i.qtd)}</span>
        </div>
      </div>
    </div>`).join('') + `
    <div class="promo">
      <input id="promoInput" placeholder="Código promocional" value="${promoAplicada?CONFIG.promo:''}">
      <button onclick="aplicarPromo()">${promoAplicada?'Remover':'Aplicar'}</button>
    </div>
    <div class="totais">
      <div class="linha"><span>Subtotal</span><span>${kz(subtotal())}</span></div>
      ${desconto()?`<div class="linha"><span>Desconto (${CONFIG.promo})</span><span>- ${kz(desconto())}</span></div>`:''}
      <div class="linha"><span>${modoEntrega==='recolha'?'Recolha na loja':rotEnvio()}</span><span>${taxaEntrega()?kz(taxaEntrega()):'Grátis'}</span></div>
      <div class="linha"><span>Carteira cashback</span><span>${kz(cashbackDisponivel())}</span></div>
      ${cashbackDisponivel() ? `<div class="linha"><span>Usar cashback</span><span style="display:flex;gap:6px">
        <button class="chip ${usarCashback ? 'ativo' : ''}" style="padding:4px 10px;font-size:11px" onclick="alternarCashback(true,'carrinho')">Usar</button>
        <button class="chip ${!usarCashback ? 'ativo' : ''}" style="padding:4px 10px;font-size:11px" onclick="alternarCashback(false,'carrinho')">Acumular</button>
      </span></div>` : ''}
      ${cashbackUsado() ? `<div class="linha"><span>Cashback aplicado</span><span>- ${kz(cashbackUsado())}</span></div>` : ''}
      <div class="linha total"><span>Total</span><span>${kz(totalCarrinho())}</span></div>
    </div>`;
  $('carrinhoTotal').textContent = kz(totalCarrinho());
}
function mudarQtd(ix, d){
  carrinho[ix].qtd += d;
  if (carrinho[ix].qtd <= 0) carrinho.splice(ix,1);
  guardar(); atualizarBadge(); renderCarrinho();
}
function aplicarPromo(){
  if (promoAplicada){ promoAplicada = false; toast('Código removido'); }
  else {
    const v = ($('promoInput').value || '').trim().toUpperCase();
    if (v === CONFIG.promo){ promoAplicada = true; toast('10% de desconto aplicado ??'); }
    else { toast('Código inválido'); return; }
  }
  guardar(); renderCarrinho();
}
$('btnCarrinho').addEventListener('click', () => { renderCarrinho(); abrirFolha('folhaCarrinho'); });

/* ---------- checkout ---------- */
function abrirCheckout(){
  if (!carrinho.length) return;
  /* Se o cliente já pediu antes, nome e número vêm preenchidos: fica "logado". */
  if (!formCheckout.nome && identidade.nome) formCheckout.nome = identidade.nome;
  if (!formCheckout.tel && identidade.tel) formCheckout.tel = identidade.tel;
  fecharTudo();
  setTimeout(() => { renderCheckout(); abrirFolha('folhaCheckout'); }, 180);
}
function renderCheckout(){
  if (!fazEntregas()) modoEntrega = 'recolha';
  const pagamentos = [
    { id:'Dinheiro', nome:'Dinheiro', desc: modoEntrega==='entrega' ? 'Pago na entrega' : 'Pago na loja' },
    { id:'Multicaixa Express', nome:'Multicaixa Express', desc:'Pedido de pagamento no telemóvel' },
    { id:'Transferência bancária', nome:'Transferência bancária', desc:'IBAN do Banco BAI' },
    { id:'Cartão (TPA)', nome:'Cartão / TPA', desc: modoEntrega==='entrega' ? 'Na entrega' : 'Na loja' },
  ];
  $('checkoutCorpo').innerHTML = `
    <div class="opcao-grupo" style="margin-top:6px"><h4>Como queres receber</h4>
      <div class="escolha">
        ${fazEntregas() ? `<button class="${modoEntrega==='entrega'?'on':''}" onclick="modoEntrega='entrega';renderCheckout()"><b>${rotEnvio()}</b>${taxaEntrega()?kz(taxaEntregaLoja()):'Grátis'} · ${ehLoja() ? '24–48h' : '25–35 min'}</button>` : ''}
        <button class="${modoEntrega==='recolha'?'on':''}" onclick="modoEntrega='recolha';renderCheckout()"><b>Recolha na loja</b>Grátis · 15–20 min</button>
        ${ehLoja() || TENANTE.mesa === false ? '' : `<button class="${modoEntrega==='mesa'?'on':''}" onclick="modoEntrega='mesa';renderCheckout()"><b>Comer na mesa</b>Grátis · serviço à mesa</button>`}
      </div>
      ${modoEntrega==='mesa' ? `<div class="campo" id="campoMesa" style="margin-top:8px"><label>Mesa</label><input id="cxMesa" value="${esc(mesaAtual)}" oninput="mesaAtual=this.value" placeholder="Ex.: 4" inputmode="numeric"><div class="dica">Leste o QR da mesa? O número já vem preenchido.</div></div>` : ''}
      ${!lojaAbertaAgora() ? `<div class="iban" style="margin-top:8px;border-color:rgba(224,82,82,.35)">A loja está <b>fechada</b> agora · o pedido fica registado e é tratado quando abrir.</div>` : ''}
      ${modoEntrega==='recolha'?`<div class="iban" style="margin-top:8px">Kuzola Burger House · Talatona, Luanda<br>Pronto para recolha em 15–20 min.</div>`:''}
    </div>
    <div class="campo" id="campoNome"><label>Nome</label><input id="cxNome" value="${esc(formCheckout.nome)}" oninput="formCheckout.nome=this.value" placeholder="O teu nome" autocomplete="name"></div>
    <div class="campo" id="campoTelefone"><label>WhatsApp / telefone</label><input id="cxTelefone" value="${esc(formCheckout.tel)}" oninput="formCheckout.tel=this.value" placeholder="9XX XXX XXX" inputmode="tel" autocomplete="tel"><div class="dica">Usamos só para te avisar sobre o pedido.</div></div>
    ${modoEntrega==='entrega'?`<div class="campo" id="campoMorada"><label>Morada de entrega</label>
      ${moradasFav.length ? `<div class="moradas-fav">${moradasFav.map(m => `<button type="button" onclick="formCheckout.morada=${jsAttr(m)};renderCheckout()">${esc(m.length > 34 ? m.slice(0, 34) + '…' : m)}</button>`).join('')}</div>` : ''}
      <textarea id="cxMorada" rows="2" oninput="formCheckout.morada=this.value" placeholder="Rua, casa, referência, bairro…">${esc(formCheckout.morada)}</textarea>
      <label style="display:flex;gap:6px;align-items:center;font-size:11px;color:var(--suave);margin-top:5px"><input type="checkbox" id="cxGuardarMorada"> Guardar esta morada</label></div>`:''}
    ${modoEntrega==='entrega' && zonasLoja().length ? `<div class="campo"><label>Zona de entrega</label>
      <select onchange="zonaAtual=this.value;renderCheckout()">
        <option value="">Escolhe a zona</option>
        ${zonasLoja().map(z => `<option value="${esc(z.nome)}" ${zonaAtual === z.nome ? 'selected' : ''}>${esc(z.nome)} · ${kz(z.valor)}</option>`).join('')}
      </select></div>` : ''}
    <div class="campo"><label>Pagamento</label>
      <div class="pagamentos">
        ${pagamentos.map(p=>`<label class="opcao"><input type="radio" name="pag" ${p.id===pagamento?'checked':''} onchange="pagamento='${p.id}';renderCheckout()"><span class="txt-pag"><b>${p.nome}</b><small>${p.desc}</small></span></label>`).join('')}
      </div>
      ${pagamento==='Multicaixa Express'?`
        <div class="campo" id="campoMcx" style="margin-top:8px"><label>Número Multicaixa Express</label><input id="cxMcx" value="${esc(formCheckout.mcx)}" oninput="formCheckout.mcx=this.value" placeholder="9XX XXX XXX" inputmode="tel"><div class="dica">Recebes o pedido de pagamento no telemóvel após confirmares.</div></div>`:''}
      ${pagamento==='Transferência bancária'?`<div class="iban">IBAN: <b>${PLATAFORMA.iban}</b><br>${PLATAFORMA.banco} · Titular: <b>${PLATAFORMA.titular}</b><br>Contacto: ${PLATAFORMA.contacto} · envia o comprovativo no WhatsApp.</div>`:''}
      ${pagamento==='Cartão (TPA)'?`<div class="dica" style="margin-top:6px">Levamos o terminal TPA ${modoEntrega==='entrega'?'até à tua porta':'à loja'}.</div>`:''}
    </div>
    <div class="campo"><label>Notas (opcional)</label><textarea id="cxNotas" rows="2" oninput="formCheckout.notas=this.value" placeholder="Ex.: tocar à campainha, portão azul…">${esc(formCheckout.notas)}</textarea></div>
    <div class="totais">
      <div class="linha"><span>Subtotal</span><span>${kz(subtotal())}</span></div>
      ${desconto()?`<div class="linha"><span>Desconto</span><span>- ${kz(desconto())}</span></div>`:''}
      <div class="linha"><span>${modoEntrega==='mesa' ? 'Mesa ' + esc(mesaAtual) : modoEntrega==='recolha'?'Recolha':rotEnvio()}</span><span>${taxaEntrega()?kz(taxaEntrega()):'Grátis'}</span></div>
      <div class="linha"><span>Carteira cashback</span><span>${kz(cashbackDisponivel())}</span></div>
      ${cashbackDisponivel() ? `<div class="linha"><span>Usar cashback</span><span style="display:flex;gap:6px">
        <button class="chip ${usarCashback ? 'ativo' : ''}" style="padding:4px 10px;font-size:11px" onclick="alternarCashback(true,'checkout')">Usar</button>
        <button class="chip ${!usarCashback ? 'ativo' : ''}" style="padding:4px 10px;font-size:11px" onclick="alternarCashback(false,'checkout')">Acumular</button>
      </span></div>` : ''}
      ${cashbackUsado() ? `<div class="linha"><span>Cashback aplicado</span><span>- ${kz(cashbackUsado())}</span></div>` : ''}
      <div class="linha total"><span>Total a pagar</span><span>${kz(totalCarrinho())}</span></div>
    </div>`;
  $('checkoutTotal').textContent = kz(totalCarrinho());
}
function dadosCheckout(){
  const nome = formCheckout.nome.trim();
  const tel = formCheckout.tel.trim();
  const morada = formCheckout.morada.trim();
  const mesa = String(mesaAtual || '').trim();
  const telv = tel.replace(/\s+/g, ' ');
  const telOk = /^(\+?244)?\s?9\d{2}[\s-]?\d{3}[\s-]?\d{3}$/.test(telv);
  const mcxOk = pagamento !== 'Multicaixa Express' || /^(\+?244)?\s?9\d{2}[\s-]?\d{3}[\s-]?\d{3}$/.test(formCheckout.mcx.replace(/\s+/g, ' '));
  const mesaOk = modoEntrega !== 'mesa' || !!mesa;
  $('campoNome')?.classList.toggle('erro', !nome);
  $('campoTelefone')?.classList.toggle('erro', !telOk);
  if (modoEntrega === 'entrega') $('campoMorada')?.classList.toggle('erro', !morada);
  if (modoEntrega === 'mesa') $('campoMesa')?.classList.toggle('erro', !mesaOk);
  $('campoMcx')?.classList.toggle('erro', !mcxOk);
  if (!nome || !telOk || (modoEntrega === 'entrega' && !morada) || !mesaOk || !mcxOk){ toast('Confirma os campos assinalados'); return null; }
  return { nome, tel, morada, mesa, notas: formCheckout.notas.trim() };
}
function resumoMensagem(d){
  return [
    `*Nova encomenda · ${CONFIG.nome}*`,
    `${d.nome} · ${d.tel}`,
    modoEntrega === 'entrega' ? `Entrega: ${d.morada}` : modoEntrega === 'mesa' ? `Mesa ${d.mesa}` : 'Recolha na loja',
    '',
    ...carrinho.map(i => `${i.qtd}× ${i.nome}${i.detalhes ? ' (' + i.detalhes + ')' : ''} — ${kz((i.base + i.extras) * i.qtd)}`),
    '',
    `Subtotal: ${kz(subtotal())}`,
    desconto() ? `Desconto: - ${kz(desconto())}` : null,
    `${modoEntrega === 'entrega' ? 'Entrega' : modoEntrega === 'mesa' ? 'Serviço de mesa' : 'Recolha'}: ${taxaEntrega() ? kz(taxaEntrega()) : 'Grátis'}`,
    `*Total: ${kz(totalCarrinho())}*`,
    `Pagamento: ${pagamento}${pagamento === 'Multicaixa Express' && formCheckout.mcx ? ' (' + formCheckout.mcx + ')' : ''}`,
    d.notas ? `Notas: ${d.notas}` : null,
  ].filter(x => x !== null).join('\n');
}
function criarPedido(destino){
  const d = dadosCheckout(); if (!d) return null;
  identidade = { nome: d.nome, tel: d.tel };
  localStorage.setItem(K('identidade'), JSON.stringify(identidade));
  const guardarMorada = $('cxGuardarMorada');
  if (modoEntrega === 'entrega' && guardarMorada && guardarMorada.checked && d.morada && !moradasFav.includes(d.morada)){
    moradasFav.unshift(d.morada); moradasFav = moradasFav.slice(0, 6);
    localStorage.setItem(K('moradas'), JSON.stringify(moradasFav));
  }
  const num = 'KZ-' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, '0');
  const pedido = {
    num, data: Date.now(), modo: modoEntrega, mesa: d.mesa, pagamento, destino,
    nome: d.nome, tel: d.tel, morada: d.morada, notas: d.notas,
    itens: carrinho.map(i => ({ id:i.id, nome:i.nome, qtd:i.qtd, total:(i.base+i.extras)*i.qtd, detalhes:i.detalhes })),
    subtotal: subtotal(), desconto: desconto(), entrega: taxaEntrega(), total: totalCarrinho(),
    cashbackUsado: cashbackUsado(),
    pago: false,
  };
  pedidos.unshift(pedido);
  if (window.SYNC) SYNC.pedidoCriado(pedido);
  /* O cartão do clube fica ligado ao número do cliente. */
  const telClube = d.tel.replace(/\D/g, '').slice(-9);
  if (clube.tel !== telClube) { clube.tel = telClube; clube.carteira = 0; clube.historico = []; clube.desafio = null; }
  clube.nome = d.nome || clube.nome;
  clube.numero = 'KZ ' + telClube;
  guardarClube();
  if (window.SYNC) SYNC.clubePuxar();
  carrinho = []; promoAplicada = false; usarCashback = false;
  formCheckout = { nome:'', tel:'', morada:'', notas:'', mcx:'' };
  guardar(); atualizarBadge();
  renderMenu();
  mostrarConfirmacao(pedido);
  return pedido;
}
function confirmarEncomenda(){
  criarPedido('app');
}
function enviarPedidoWhatsApp(){
  const d = dadosCheckout(); if (!d) return;
  const texto = resumoMensagem(d);
  const p = criarPedido('whatsapp');
  if (p) window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank');
}
function mostrarConfirmacao(p){
  fecharTudo();
  $('confirmacaoCorpo').innerHTML = `
    <div class="confirmacao">
      <div class="selo"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>
      <h2>Encomenda confirmada!</h2>
      <div class="num">${esc(p.num)}</div>
      <p>Obrigado, ${esc(p.nome.split(' ')[0])}. Já estamos a tratar do teu pedido.</p>
      <details class="acomp-extra" style="margin:0 0 12px;padding:10px 0">
        <summary>Acompanhamento do pedido <span class="pill-estado"><i></i>${esc(estadoAtual(p).estados[estadoAtual(p).atual].rotulo)}</span></summary>
        <div class="linha-tempo" id="tempoPedido" data-num="${esc(p.num)}">${linhaTempo(p)}</div>
        <p class="ao-vivo" style="margin:4px 0 0"><i></i>Estado atualizado em tempo real</p>
      </details>
      <div class="recibo">
        ${p.itens.map(i=>`<div class="linha"><span>${i.qtd}× ${esc(i.nome)}</span><b>${kz(i.total)}</b></div>`).join('')}
        <div class="linha"><span>Subtotal</span><b>${kz(p.subtotal)}</b></div>
        ${p.desconto?`<div class="linha"><span>Desconto</span><b>- ${kz(p.desconto)}</b></div>`:''}
        <div class="linha"><span>${p.modo==='mesa' ? 'Mesa ' + esc(p.mesa || '') : p.modo==='recolha'?'Recolha':rotEnvio()}</span><b>${p.entrega?kz(p.entrega):'Grátis'}</b></div>
        <div class="linha" style="font-size:14px;color:var(--creme)"><span>Total</span><b>${kz(p.total)}</b></div>
        ${p.cashbackUsado ? `<div class="linha"><span>Cashback usado</span><b>- ${kz(p.cashbackUsado)}</b></div>` : ''}
        <div class="linha"><span>Cashback</span><b>${p.pago ? 'creditado' : '+' + kz(Math.floor(p.total * fidCfg().cashback / 100)) + ' após confirmação'}</b></div>
        <div class="linha"><span>Pagamento</span><b>${esc(p.pagamento)} · ${p.pago ? 'pago' : 'pendente'}</b></div>
      </div>
      <button class="botao-cheio" style="margin-bottom:10px" onclick="enviarWhatsApp(${jsAttr(p.num)})">
        <span>Enviar comprovativo por WhatsApp</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>
      </button>
      <button class="botao-contorno" style="margin-top:9px" onclick="imprimirPedido(${jsAttr(p.num)})">Imprimir recibo</button>
      <button class="botao-contorno" onclick="fecharTudo();mudarEcra('ecraPedidos')">Acompanhar pedido</button>
    </div>`;
  abrirFolha('folhaConfirmacao');
  setTimeout(() => { const el = document.querySelector('#folhaConfirmacao .folha-corpo'); if (el) el.scrollTop = 0; }, 30);
}
function estadoAtual(p){
  const seg = (Date.now() - p.data) / 1000;
  const ajustados = ESTADOS.map((e, i) => {
    if (p.modo === 'recolha' && i === 2) return { ...e, rotulo:'Pronto para recolha', detalhe:'Já podes vir buscar' };
    if (p.modo === 'mesa' && i === 2) return { ...e, rotulo:'A servir', detalhe:'A caminho da tua mesa' };
    if (p.modo === 'mesa' && i === 3) return { ...e, rotulo:'Servido', detalhe:'Bom apetite!' };
    return e;
  });
  if (p.estadoAdmin != null) return { estados: ajustados, atual: Math.min(p.estadoAdmin, ajustados.length - 1) };
  let atual = 0;
  ajustados.forEach((e,i) => { if (seg >= e.seg) atual = i; });
  return { estados: ajustados, atual };
}
function linhaTempo(p){
  const { estados, atual } = estadoAtual(p);
  return estados.map((e,i) => `
    <div class="passo ${i<atual?'feito':''} ${i===atual?'atual':''}">
      <div class="ponto"><i></i><em></em></div>
      <div class="txt"><b>${e.rotulo}</b><span>${e.detalhe}</span></div>
    </div>`).join('');
}
function enviarWhatsApp(num){
  const p = pedidos.find(x => x.num === num);
  if (!p) return;
  const linhas = [
    `*Pedido ${p.num}* · ${CONFIG.nome}`,
    `${p.nome} · ${p.tel}`,
    p.modo==='entrega' ? `Entrega: ${p.morada}` : 'Recolha na loja',
    '',
    ...p.itens.map(i => `${i.qtd}× ${i.nome}${i.detalhes?' ('+i.detalhes+')':''} — ${kz(i.total)}`),
    '',
    `Subtotal: ${kz(p.subtotal)}`,
    p.desconto ? `Desconto: - ${kz(p.desconto)}` : null,
    `${p.modo==='entrega'?'Entrega':'Recolha'}: ${p.entrega?kz(p.entrega):'Grátis'}`,
    `*Total: ${kz(p.total)}*`,
    `Pagamento: ${p.pagamento}${p.pago ? ' (pago)' : ' (pendente de confirmação)'}`,
    p.notas ? `Notas: ${p.notas}` : null,
  ].filter(x => x !== null);
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank');
}

/* ---------- pedidos ---------- */
function renderPedidos(){
  $('contagemPedidos').textContent = pedidos.length ? pedidos.length + ' pedidos' : '';
  if (window.__sincronizando && !pedidos.length){
    $('listaPedidos').innerHTML = Array.from({ length: 3 }, () => '<div class="pedido-card skel"><div class="skel-linha"></div><div class="skel-linha curta"></div><div class="skel-linha"></div></div>').join('');
    return;
  }
  $('listaPedidos').innerHTML = pedidos.length ? pedidos.map(p => {
    const { atual, estados } = estadoAtual(p);
    const concluido = atual === estados.length - 1;
    const avaliadas = JSON.parse(localStorage.getItem(K('avaliadas')) || '{}');
    return `<div class="pedido-card">
      <div class="cab"><b>${esc(p.num)}</b><span class="estado-pill ${concluido?'concluido':'andamento'}">${estados[atual].rotulo}</span></div>
      <span style="font-size:11px;color:var(--suave)">${new Date(p.data).toLocaleString('pt-AO',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})} · ${p.modo==='mesa' ? 'Mesa ' + esc(p.mesa || '') : p.modo==='recolha'?'Recolha':'Entrega'} · ${esc(p.pagamento)}</span>
      <ul>${p.itens.map(i=>`<li>${i.qtd}× ${esc(i.nome)}</li>`).join('')}</ul>
      <div class="tot"><span>${p.pago ? '✓ Pago' : 'Pagamento pendente'} · ${esc(p.pagamento)}</span><b>${kz(p.total)}</b></div>
      ${p.pago && concluido && !avaliadas[p.num] ? `<div style="display:flex;gap:4px;margin-top:8px;align-items:center;flex-wrap:wrap">
        <span style="font-size:10.5px;color:var(--suave)">Avalia este pedido:</span>
        ${[1,2,3,4,5].map(n => `<button style="font-size:17px;color:var(--ouro-2);padding:0 2px" onclick="avaliarPedido(${jsAttr(p.num)},${n})" aria-label="${n} estrelas">★</button>`).join('')}
      </div>` : ''}
      <div class="painel-feitas" style="margin-top:8px">
        <button class="painel-acao" onclick="repetirPedido(${jsAttr(p.num)})">Pedir outra vez</button>
      </div>
    </div>`;
  }).join('') : `<div class="vazio" style="margin:0 18px">Ainda não fizeste pedidos.<br>As tuas encomendas aparecem aqui.</div>`;
}

async function avaliarPedido(num, estrelas){
  const p = pedidos.find(x => x.num === num);
  if (!p) return;
  let comentario = '';
  try { comentario = prompt('Comentário (opcional):') || ''; } catch (e) {}
  try {
    const r = await fetch('/api/clube', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ acao: 'avaliar', tenant: TENANTE.id, num, tel: p.tel, estrelas, texto: comentario }) });
    if (!r.ok){ const j = await r.json().catch(() => ({})); throw new Error(j.error || ('HTTP ' + r.status)); }
    const av = JSON.parse(localStorage.getItem(K('avaliadas')) || '{}');
    av[num] = estrelas;
    localStorage.setItem(K('avaliadas'), JSON.stringify(av));
    renderPedidos();
    toast('Obrigado pela avaliação!');
  } catch (e){ toast('Não enviou: ' + e.message); }
}
async function carregarAvaliacoesPublicas(){
  if (location.protocol === 'file:') return;
  try {
    const r = await fetch('/api/clube?tenant=' + encodeURIComponent(TENANTE.id) + '&avaliacoes=1&publico=1');
    if (!r.ok) return;
    const j = await r.json();
    const bloco = document.getElementById('infoAvaliacoesBloco');
    if (!j.total || !bloco) return;
    bloco.hidden = false;
    /* Hero: mostra a avaliação real em vez do valor de demonstração. */
    const hb = document.getElementById('heroAvaliacao'), hn = document.getElementById('heroAvaliacaoNota');
    if (hb) hb.textContent = j.media + ' ★';
    if (hn) hn.textContent = j.total + ' avaliação(ões)';
    document.getElementById('infoAvaliacoesMedia').textContent = '★ ' + j.media + ' · ' + j.total + ' avaliação(ões)';
    document.getElementById('infoAvaliacoesLista').innerHTML = (j.avaliacoes || []).map(a => `<li>${'★'.repeat(a.estrelas)} <b>${esc(a.texto || 'Sem comentário')}</b></li>`).join('');
  } catch (e) {}
}

/* ---------- clube de fidelidade ---------- */
function repetirPedido(num){
  const p = pedidos.find(x => x.num === num);
  if (!p || !p.itens) return;
  p.itens.forEach(it => {
    const existente = carrinho.find(c => c.id === it.id && !c.detalhes);
    if (existente) existente.qtd += it.qtd;
    else carrinho.push({ chave:'rep-' + it.id + '-' + Math.random().toString(36).slice(2), id: it.id, nome: it.nome, cat:'', base: Math.round((it.total || 0) / Math.max(1, it.qtd)), extras:0, qtd: it.qtd, detalhes: it.detalhes || '', nota:'' });
  });
  guardar(); atualizarBadge();
  renderCarrinho(); abrirFolha('folhaCarrinho');
  toast('Itens do pedido no carrinho');
}
let clube = JSON.parse(localStorage.getItem(K('clube')) || 'null');
if (!clube) clube = { nome:'Cliente ' + TENANTE.marca, numero:'KZ 0042 1987', carteira:0, historico:[] };
const guardarClube = () => localStorage.setItem(K('clube'), JSON.stringify(clube));
function renderClube(){
  const fid = fidCfg();
  const des = clube.desafio || { contagem: 0, premios: 0, inicio: 0 };
  const contagemDesafio = Math.min(10, +des.contagem || 0);
  const premiosClub = +des.premios || 0;
  const diasDesafio = des.inicio ? Math.max(0, 15 - Math.floor((Date.now() - des.inicio) / 86400000)) : 15;
  $('contagemSelos').textContent = kz(clube.carteira || 0);
  $('clubeCorpo').innerHTML = `
    <div class="cc">
      <div class="cc-topo">
        <div class="cc-marca">${esc(TENANTE.marca)}<em>Club · ${esc(TENANTE.sub)}</em></div>
        <span class="cc-tipo">CASHBACK</span>
      </div>
      <div>
        <div class="cc-chip"></div>
        <div class="cc-saldo">
          <small>Saldo cashback · AOA</small>
          <b>${kz(clube.carteira || 0)}</b>
        </div>
      </div>
      <div class="cc-fundo">
        <div><small>Titular</small><b>${esc(clube.nome)}</b></div>
        <div style="text-align:right"><small>Cartão</small><b class="cc-num">${esc(clube.numero)}</b></div>
      </div>
    </div>
    <div class="bloco-clube">
      <h3>Carteira de cashback <span>${fid.cashback}% em cada compra</span></h3>
      <p style="font-size:12px;color:var(--suave)">O cashback entra quando o restaurante confirma o pagamento e <b>não expira</b>. Só pode ser usado nesta loja (${esc(TENANTE.nome)}) e nunca levantado.</p>
      <div class="progresso"><i style="width:100%"></i></div>
    </div>
    ${fid.desafio ? `<div class="bloco-clube">
      <h3>Desafio 10 em 15 dias <span>${premiosClub ? premiosClub + ' prémio(s) grátis' : 'faltam ' + (10 - contagemDesafio)}</span></h3>
      <div class="progresso"><i style="width:${Math.min(100, contagemDesafio * 10)}%"></i></div>
      <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--suave);margin-top:6px">
        <span>${contagemDesafio}/10 pedidos</span><span>${diasDesafio} dias restantes</span>
      </div>
      ${premiosClub ? `<p style="font-size:11px;color:var(--ouro-2);margin-top:6px">Tens ${premiosClub} prémio(s) grátis para mostrar na loja.</p>` : ''}
    </div>` : ''}
    <div class="bloco-clube">
      <h3>Histórico</h3>
      <ul class="hist">
        ${clube.historico.slice(0, 8).map(h => `<li><span>${esc(h.txt)}</span><time>${new Date(h.d).toLocaleDateString('pt-AO', { day:'2-digit', month:'short' })}</time><b>${h.cashback ? (h.pts > 0 ? '+' : '') + h.pts + ' Kz' : (h.pts > 0 ? '+' + h.pts : h.pts)}</b></li>`).join('')}
      </ul>
    </div>`;
}
/* ---------- painel do restaurante ---------- */
function lojaHTML(){
  if (modoCozinha) return kdsHTML();
  const pagos = pedidos.filter(p => p.pago);
  const pendentes = pedidos.length - pagos.length;
  const hoje = pagos.filter(p => new Date(p.data).toDateString() === new Date().toDateString());
  const receita = hoje.reduce((s, p) => s + p.total, 0);
  const comEstado = pedidos.map((p, ix) => { const e = estadoAtual(p); return { p, ix, atual: e.atual, total: e.estados.length - 1 }; });
  const concluidos = comEstado.filter(x => x.atual === x.total).length;
  const contagem = { todos: pedidos.length, receber: pendentes, curso: pagos.length - concluidos, concluido: concluidos };
  const filtros = [['todos','Todos'],['receber','A receber'],['curso','Em curso'],['concluido','Concluídos']];
  const filtrados = comEstado.filter(x => filtroPedidos === 'todos' ? true
    : filtroPedidos === 'receber' ? !x.p.pago
    : filtroPedidos === 'curso' ? x.p.pago && x.atual !== x.total
    : x.atual === x.total);
  return `
    <div class="adm-grelha">
      <div class="stat"><b>${hoje.length}</b><span>Pedidos pagos hoje</span><small>${kz(receita)} recebidos</small></div>
      <div class="stat"><b>${kz(receita)}</b><span>Receita hoje</span><small>Confirmada pelo restaurante</small></div>
      <div class="stat"><b>${pendentes}</b><span>Por confirmar</span><small>A receber pagamento</small></div>
      <div class="stat"><b>${kz(clube.carteira || 0)}</b><span>Carteira do Clube</span><small>Membro atual</small></div>
    </div>
  <div class="adm-filtros">${filtros.map(([id, rot]) => `<button class="${filtroPedidos === id ? 'on' : ''}" onclick="filtroPedidos='${id}';renderAdmin()">${rot}${contagem[id] ? ' · ' + contagem[id] : ''}</button>`).join('')}${ehLoja() ? '' : '<button onclick="modoCozinha=true;renderAdmin()">Modo cozinha</button>'}</div>
    ${filtrados.length ? filtrados.map(({ p, ix, atual, total }) => {
      const { estados } = estadoAtual(p);
      const concluido = atual === total;
      const quando = new Date(p.data).toLocaleString('pt-AO', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
      return `<div class="pedido-card">
        <div class="cab"><b>${esc(p.num)}</b><span class="estado-pill ${concluido?'concluido':'andamento'}">${estados[atual].rotulo}</span></div>
        <span style="font-size:11px;color:var(--suave)">${esc(p.nome)} · ${esc(p.tel)} · ${p.modo==='mesa' ? 'Mesa ' + esc(p.mesa || '') : p.modo==='recolha'?'Recolha':'Entrega'}${p.destino==='whatsapp'?' · via WhatsApp':''} · ${quando}</span>
        <ul>${p.itens.map(i => `<li>${i.qtd}× ${esc(i.nome)}</li>`).join('')}</ul>
        <div class="tot"><span>${p.pago ? '✓ Pago' : 'A receber'} · ${esc(p.pagamento)}${p.cashbackUsado ? ' · cashback ' + kz(p.cashbackUsado) : ''}</span><b>${kz(p.total)}</b></div>
        <div class="painel-feitas">
          <button class="painel-acao" onclick="imprimirPedido(${jsAttr(p.num)})">Talão</button>
          <button class="painel-acao" onclick="imprimirTermico(${jsAttr(p.num)})">Termal</button>
          ${p.pago ? '' : `<button class="painel-acao" onclick="confirmarPagamento(${jsAttr(p.num)})">Confirmar pagamento</button>`}
          ${concluido ? '' : `<button class="painel-acao" onclick="avancarPedido(${ix})">Avançar estado</button>`}
          <button class="painel-acao apagar" onclick="apagarPedido(${ix})">Apagar</button>
        </div>
      </div>`;
    }).join('') : `<div class="vazio-prof">${pedidos.length ? 'Nenhum pedido neste filtro.' : 'Sem pedidos ainda.<br>Faz uma encomenda pelo menu para aparecer aqui.'}</div>`}`;
}
function confirmarPagamento(num){
  const p = pedidos.find(x => x.num === num);
  if (!p || p.pago) return;
  p.pago = true;
  p.pagoEm = Date.now();
  if (!window.SYNC || !SYNC.ligado()) {
    /* Sem servidor (demo local): credita a carteira neste browser. */
    const fid = fidCfg();
    const ganho = Math.floor(p.total * fid.cashback / 100);
    const usado = Math.max(0, Math.min(p.cashbackUsado || 0, clube.carteira || 0));
    clube.carteira = Math.max(0, (clube.carteira || 0) - usado + ganho);
    clube.historico.unshift({ d: Date.now(), txt: `Cashback ${fid.cashback}% · Pedido ${p.num}`, pts: ganho - usado, cashback: true });
    guardarClube();
  }
  guardar(); renderAdmin(); renderPedidos();
  if (window.SYNC) SYNC.pedidoAtualizado(p);
  toast('Pagamento confirmado');
}
function avancarPedido(ix){
  const p = pedidos[ix];
  const { atual } = estadoAtual(p);
  p.estadoAdmin = Math.min(atual + 1, ESTADOS.length - 1);
  guardar(); renderAdmin(); renderPedidos();
  if (window.SYNC) SYNC.pedidoAtualizado(p);
}
function apagarPedido(ix){
  const p = pedidos[ix];
  pedidos.splice(ix, 1);
  guardar(); renderAdmin(); renderPedidos();
  if (window.SYNC && p) SYNC.pedidoApagado(p.num);
}
function imprimirPedido(num){
  const p = pedidos.find(x => x.num === num);
  if (!p) return;
  const data = new Date(p.data).toLocaleString('pt-AO', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });
  $('reciboPrint').innerHTML = `
    <h2>${esc(CONFIG.nome)}</h2>
    <div>${esc(TENANTE.endereco || '')} · ${esc(TENANTE.cidade || '')}</div>
    <div>WhatsApp: ${esc(TENANTE.whatsapp || '')}</div>
    <hr>
    <div><b>Pedido ${esc(p.num)}</b> · ${data}</div>
    <div>${esc(p.nome)} · ${esc(p.tel)}</div>
    <div>${p.modo === 'recolha' ? 'Recolha na loja' : 'Entrega' + (p.morada ? ' · ' + esc(p.morada) : '')}</div>
    <hr>
    ${p.itens.map(i => `<div class="linha"><span>${i.qtd}× ${esc(i.nome)}</span><span>${kz(i.total)}</span></div>`).join('')}
    <hr>
    <div class="linha"><span>Subtotal</span><span>${kz(p.subtotal)}</span></div>
    ${p.desconto ? `<div class="linha"><span>Desconto</span><span>- ${kz(p.desconto)}</span></div>` : ''}
    <div class="linha"><span>${p.modo === 'recolha' ? 'Recolha' : 'Entrega'}</span><span>${p.entrega ? kz(p.entrega) : 'Grátis'}</span></div>
    <div class="linha total"><span>Total</span><span>${kz(p.total)}</span></div>
    ${p.cashbackUsado ? `<div class="linha"><span>Cashback usado</span><span>- ${kz(p.cashbackUsado)}</span></div>` : ''}
    <div class="linha"><span>Pagamento</span><span>${esc(p.pagamento)} · ${p.pago ? 'Pago' : 'Pendente'}</span></div>
    <hr>
    <p class="centro">Obrigado e bom apetite!</p>`;
  window.print();
}

/* ---------- admin ---------- */
let sessao = JSON.parse(localStorage.getItem(K('sessao')) || 'null');
let sessaoPendente = null;
let equipa = JSON.parse(localStorage.getItem(K('equipa')) || '[]');
equipa = equipa.map(e => ({ ...e, convite: e.convite || ('KZ-' + Math.floor(1000 + Math.random() * 9000)) }));
let abaAdmin = localStorage.getItem(K('aba_admin')) || 'stats';
let verComoDono = false;
let modoPlataforma = localStorage.getItem(K('modo_plataforma')) !== '0';
function alternarModo(){
  modoPlataforma = !modoPlataforma;
  try { localStorage.setItem(K('modo_plataforma'), modoPlataforma ? '1' : '0'); } catch (e) {}
  renderAdmin();
}
function entrarNaLoja(id){
  modoPlataforma = false;
  try { localStorage.setItem(K('modo_plataforma'), '0'); } catch (e) {}
  location.href = '/' + id;
}
let mostrarCriacaoConta = false;
let modoRecuperacao = false;
let lojasCache = null;
let resumoLojas = null;
let subscricaoCache = null;
let convitePendente = null;
let atividade = [];
let mostrarAtividade = false;
let filtroPedidos = 'todos';
let periodoStats = 'semana';
let modoCozinha = false;
let portaSerial = null;
let atividadeVista = +localStorage.getItem(K('atividade_vista')) || 0;
const naoLidas = () => atividade.filter(e => (e.d || 0) > atividadeVista).length;
function marcarAtividadeVista(){
  atividadeVista = Date.now();
  try { localStorage.setItem(K('atividade_vista'), String(atividadeVista)); } catch (e) {}
}
function alternarAtividade(){
  mostrarAtividade = !mostrarAtividade;
  if (mostrarAtividade){
    marcarAtividadeVista();
    if (window.SYNC && SYNC.ligado()) SYNC.carregarAtividade();
  }
  renderAdmin();
}
const MARKETING = { plano: 15000, diasPlano: 90, patrocinioIncluido: 4, diaExtra: 2000, alcancePorDia: 1200, whatsapp: 25000, whatsappPromo: 0.5 };
const PLATAFORMA = {
  whatsapp: '244921346544',
  contacto: '921 346 544',
  iban: '0040 0000 4040 6279 1012 5',
  banco: 'Banco BAI',
  titular: 'Fausto Silva',
};
const TABS_ADMIN = [['stats','Estatísticas'],['pedidos','Pedidos'],['menu','Menu'],['stock','Stock'],['equipa','Equipa'],['marketing','Marketing'],['clube','Clube'],['lojas','Lojas'],['config','Definições'],['conta','A minha conta']];
const TABS_POR_PAPEL = { admin: ['stats','pedidos','menu','stock','marketing','equipa','clube','config','conta'], cozinha: ['pedidos'] };
const rotuloPapel = s => !s ? '' : s.plataforma ? 'Dono da plataforma' : s.papel === 'master' ? 'Master' : s.papel === 'admin' ? 'Dono da loja' : s.papel === 'cozinha' ? 'Cozinha' : (s.papel || 'Equipa');
const guardarSessao = () => { localStorage.setItem(K('sessao'), JSON.stringify(sessao)); if (typeof renderNav === 'function') renderNav(); };
const guardarEquipa = () => {
  localStorage.setItem(K('equipa'), JSON.stringify(equipa));
  if (window.SYNC) SYNC.equipaGuardada(equipa.map(e => ({ nome: e.nome, email: e.email, papel: e.papel, convite: e.convite, senha: e.senha })));
  equipa.forEach(e => { delete e.senha; });
  localStorage.setItem(K('equipa'), JSON.stringify(equipa));
};

function criarMaster(){
  const nome = ($('masterNome')?.value || '').trim();
  const email = ($('masterEmail')?.value || '').trim().toLowerCase();
  const senha = ($('masterSenha')?.value || '');
  if (!nome || !email){ toast('Preenche o nome e o email'); return; }
  if (window.SYNC && location.protocol !== 'file:'){
    if (!SYNC.ligado()){ toast('Liga primeiro o servidor com a chave de administração'); return; }
    if (senha.length < 6){ toast('Senha com pelo menos 6 caracteres'); return; }
    SYNC.criarMasterConta(nome, email, senha)
      .then(s => { sessao = s; guardarSessao(); renderAdmin(); toast('Conta master criada'); })
      .catch(e => {
        if (/existe equipa/i.test(e.message)) { mostrarCriacaoConta = false; renderAdmin(); }
        toast('Não criou: ' + e.message);
      });
    return;
  }
  const convite = 'KZ-' + String(Math.floor(1000 + Math.random() * 9000));
  equipa.push({ email, nome, papel:'master', convite });
  sessao = { email, nome, papel:'master' };
  guardarEquipa(); guardarSessao(); renderAdmin();
  toast('Conta master criada · código ' + convite);
}
async function entrarConta(){
  const email = ($('loginEmail')?.value || '').trim().toLowerCase();
  const senha = ($('loginSenha')?.value || '');
  if (!email || !senha){ toast('Preenche o email e a senha'); return; }
  if (window.SYNC && location.protocol !== 'file:'){
    try {
      const s = await SYNC.entrarConta(email, senha);
      if (s.deveMudarSenha) {
        sessaoPendente = { ...s, senhaAtual: senha };
        renderAdmin();
        toast('Cria uma nova senha para continuar');
        return;
      }
      sessao = s; guardarSessao(); renderAdmin();
      ativarNotificacoesAuto();
      toast('Bem-vindo, ' + s.nome);
    } catch (e){ toast('Não entrou: ' + e.message); }
    return;
  }
  const m = equipa.find(e => e.email === email);
  if (!m){ toast('Conta não encontrada'); return; }
  sessao = { email: m.email, nome: m.nome, papel: m.papel };
  guardarSessao(); renderAdmin();
  toast('Bem-vindo, ' + m.nome);
}
/* Notificações ligadas por omissão: após o login pede a permissão e subscreve
   o push deste dispositivo (o navegador só mostra o pedido uma vez). */
let notifAutoPedida = false;
function ativarNotificacoesAuto(){
  if (notifAutoPedida || !sessao) return;
  notifAutoPedida = true;
  try {
    if (typeof Notification === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (!window.SYNC || !SYNC.ligado()) return;
    if (Notification.permission === 'denied') return;
    SYNC.ativarPush().catch(() => {});
  } catch (e) {}
}
async function enviarRecuperacao(){
  const login = ($('recLogin')?.value || '').trim();
  const codigo = ($('recCodigo')?.value || '').trim();
  const nova = ($('recNova')?.value || '');
  const conf = ($('recNova2')?.value || '');
  if (!login || !codigo){ toast('Preenche o email/telefone e o código'); return; }
  if (nova.length < 6){ toast('A senha precisa de 6 caracteres'); return; }
  if (nova !== conf){ toast('As senhas não coincidem'); return; }
  if (!window.SYNC || location.protocol === 'file:'){ toast('A recuperação precisa do servidor ligado'); return; }
  try {
    await SYNC.recuperarConta(login, codigo, nova);
    modoRecuperacao = false; renderAdmin();
    toast('Conta recuperada. Entra com a nova senha.');
  } catch (e){ toast('Não recuperou: ' + e.message); }
}
async function definirNovaSenha(){  const nova = ($('novaSenhaObrig').value || '');
  const conf = ($('novaSenhaObrig2').value || '');
  if (nova.length < 6){ toast('A senha precisa de 6 caracteres'); return; }
  if (nova !== conf){ toast('As senhas não coincidem'); return; }
  try {
    await SYNC.mudarSenha(sessaoPendente.senhaAtual, nova);
    sessao = { email: sessaoPendente.email, nome: sessaoPendente.nome, papel: sessaoPendente.papel };
    sessaoPendente = null;
    guardarSessao(); renderAdmin(); toast('Senha criada. Bem-vindo!');
  } catch (e){ toast('Não mudou: ' + e.message); }
}
function entrarComConvite(){
  const codigo = (($('codigoConvite')?.value || '')).trim().toUpperCase();
  const membro = equipa.find(e => (e.convite || '').toUpperCase() === codigo);
  if (!membro){ toast('Código de convite inválido'); return; }
  sessao = { email: membro.email, nome: membro.nome || membro.email, papel: membro.papel || 'admin' };
  guardarSessao(); renderAdmin();
  toast('Bem-vindo, ' + (membro.nome || membro.email));
}
function sair(){ sessao = null; contaCache = null; codigoRecuperacao = null; guardarSessao(); renderAdmin(); }

function renderAdmin(){
  if (!sessao && sessaoPendente){
    $('adminCorpo').innerHTML = `
      <div class="adm-login">
        <h3>Nova senha</h3>
        <p>Entraste com uma senha temporária. Cria a tua nova senha para continuar.</p>
        <div class="campo"><label>Nova senha</label><input id="novaSenhaObrig" type="password" placeholder="Mínimo 6 caracteres"></div>
        <div class="campo"><label>Repetir senha</label><input id="novaSenhaObrig2" type="password" placeholder="Repete a senha"></div>
        <button class="botao-cheio" onclick="definirNovaSenha()"><span>Guardar senha</span></button>
        <button class="mini-link" style="margin-top:10px" onclick="sessaoPendente=null;renderAdmin()">Cancelar</button>
      </div>`;
    return;
  }
  if (!sessao){
    if (modoRecuperacao){
      $('adminCorpo').innerHTML = `
        <div class="adm-login">
          <span class="adm-selo">${esc((TENANTE.marca || 'P').slice(0,1))}</span>
          <h3>Recuperar conta</h3>
          <p>Usa o código de recuperação (REC-…) gerado em <b>A minha conta</b>. Se não tens, pede ao dono da loja ou da plataforma para repor a senha.</p>
          <div class="campo"><label>Email ou telefone</label><input id="recLogin" value="${esc(emailConvite)}" placeholder="nome@empresa.ao ou 9XX XXX XXX" inputmode="email"></div>
          <div class="campo"><label>Código de recuperação</label><input id="recCodigo" placeholder="REC-…" style="text-transform:uppercase"></div>
          <div class="campo"><label>Nova senha</label><input id="recNova" type="password" placeholder="Mínimo 6 caracteres"></div>
          <div class="campo"><label>Repetir senha</label><input id="recNova2" type="password" placeholder="Repete a senha"></div>
          <button class="botao-cheio" onclick="enviarRecuperacao()"><span>Recuperar conta</span></button>
          <button class="mini-link" style="margin-top:10px" onclick="modoRecuperacao=false;renderAdmin()">Voltar ao login</button>
        </div>`;
      return;
    }
    $('adminCorpo').innerHTML = `
      <div class="adm-login">
        <span class="adm-selo">${esc((TENANTE.marca || 'P').slice(0,1))}</span>
        <h3>Painel · ${esc(TENANTE.nome)}</h3>
        ${equipa.length === 0 && !mostrarCriacaoConta ? `
          <p>Entra com a tua conta de gestor.</p>
          <div class="campo"><label>Email ou telefone</label><input id="loginEmail" value="${esc(emailConvite)}" placeholder="nome@empresa.ao ou 9XX XXX XXX" inputmode="email"></div>
          <div class="campo"><label>Senha</label><input id="loginSenha" type="password" placeholder="A tua senha" onkeydown="if(event.key==='Enter')entrarConta()"></div>
          <button class="botao-cheio" onclick="entrarConta()"><span>Entrar</span></button>
          <div class="adm-rodape-login">
            <button class="mini-link" onclick="modoRecuperacao=true;renderAdmin()">Esqueci-me da senha</button>
            <button class="mini-link" onclick="mostrarCriacaoConta=true;renderAdmin()">Criar conta master</button>
          </div>
        ` : equipa.length === 0 ? `
          <p>Cria a conta master desta empresa.</p>
          <div class="campo"><label>Nome</label><input id="masterNome" placeholder="O teu nome"></div>
          <div class="campo"><label>Email ou telefone</label><input id="masterEmail" placeholder="nome@empresa.ao ou 9XX XXX XXX" inputmode="email"></div>
          <div class="campo"><label>Senha</label><input id="masterSenha" type="password" placeholder="Mínimo 6 caracteres"></div>
          <button class="botao-cheio" onclick="criarMaster()"><span>Criar conta master</span></button>
          <div class="adm-rodape-login"><button class="mini-link" onclick="mostrarCriacaoConta=false;renderAdmin()">Já tenho conta</button></div>
        ` : `
          <p>Entra com a tua conta de gestor.</p>
          <div class="campo"><label>Email ou telefone</label><input id="loginEmail" value="${esc(emailConvite)}" placeholder="nome@empresa.ao ou 9XX XXX XXX" inputmode="email"></div>
          <div class="campo"><label>Senha</label><input id="loginSenha" type="password" placeholder="A tua senha" onkeydown="if(event.key==='Enter')entrarConta()"></div>
          <button class="botao-cheio" onclick="entrarConta()"><span>Entrar</span></button>
          <div class="adm-rodape-login">
            <button class="mini-link" onclick="modoRecuperacao=true;renderAdmin()">Esqueci-me da senha</button>
          </div>
          ${location.protocol === 'file:' ? `<p style="margin-top:12px;font-size:11px;color:var(--suave)">Convite:
            <input id="codigoConvite" placeholder="KZ-4821" style="width:110px;background:var(--fundo);border:1px solid var(--linha);border-radius:8px;padding:6px 8px;text-transform:uppercase">
            <button class="mini-link" onclick="entrarComConvite()">entrar com código</button>
          </p>` : ''}
        `}
      </div>
      ${typeof SYNC !== 'undefined' ? `
      <details class="adm-bloco">
        <summary>Avançado · Servidor e notificações${SYNC.ligado() ? ' (ligado)' : ''}</summary>
        <div style="margin-top:10px">
        ${SYNC.ligado()
          ? `<p class="dica">Ligado · menu, pedidos e equipa são partilhados entre dispositivos.</p>
             <button class="botao-contorno" onclick="desligarServidor()">Desligar servidor</button>
             ${typeof Notification === 'undefined' ? '' : Notification.permission === 'granted'
               ? `<p class="dica" style="margin-top:8px">Notificações de pedidos ativas.</p>`
               : `<button class="botao-contorno" style="margin-top:8px" onclick="ativarNotificacoes()">Ativar notificações de pedidos</button>`}`
          : `<p class="dica">Introduz a chave de administração (ADMIN_PASSWORD no Vercel) para sincronizar os dados entre dispositivos.</p>
             <div class="campo"><label>Chave de administração</label><input id="chaveServidor" type="password" placeholder="A tua chave"></div>
             <button class="botao-cheio" onclick="ligarServidor()"><span>Ligar ao servidor</span></button>`}
        </div>
      </details>` : ''}`;
    return;
  }
  if (sessao.papel === 'pendente'){
    $('adminCorpo').innerHTML = `<div class="adm-login"><span class="adm-selo">${esc((TENANTE.marca || 'P').slice(0,1))}</span><h3>Acesso pendente</h3><p>O admin master ainda não aprovou <b>${esc(sessao.email)}</b>.</p><button class="botao-contorno" onclick="sair()">Sair</button></div>`;
    return;
  }
  const plataforma = sessao.papel === 'master' && modoPlataforma;
  const papelEfetivo = sessao.papel === 'master' && verComoDono && !plataforma ? 'admin' : sessao.papel;
  const tabs = (plataforma
    ? [['lojas', 'Lojas'], ['conta', 'A minha conta']]
    : papelEfetivo === 'master'
      ? TABS_ADMIN
      : (TABS_POR_PAPEL[papelEfetivo] || ['pedidos']).map(id => TABS_ADMIN.find(([t]) => t === id)).filter(Boolean))
    .map(([id, rot]) => [id, ehLoja() && id === 'menu' ? 'Produtos' : rot]);
  if (!tabs.some(([id]) => id === abaAdmin)) abaAdmin = tabs[0][0];
  /* O rodapé já dá acesso a estas abas: não repetir no topo. */
  const TABS_NO_RODAPE = ['pedidos', 'marketing', 'equipa', 'config'];
  const tabsTopo = tabs.filter(([id]) => !TABS_NO_RODAPE.includes(id));
  try { localStorage.setItem(K('aba_admin'), abaAdmin); } catch (e) {}
  $('adminCorpo').innerHTML = `
    <div class="adm-topo">
      <div class="adm-user">
        <span class="adm-avatar">${esc((sessao.nome || '?').slice(0,1).toUpperCase())}</span>
        <div>
          <b>${esc(sessao.nome)}</b>
          <small>${esc(TENANTE.nome)}</small>
          <span class="adm-chapeu ${sessao.plataforma ? '' : sessao.papel === 'admin' ? 'loja' : sessao.papel === 'master' ? '' : 'equipa'}">${rotuloPapel(sessao)}</span>
        </div>
      </div>
      <div class="acoes-topo">
        ${sessao.papel === 'master' ? `<button class="mini-link" onclick="alternarModo()">${modoPlataforma ? 'Entrar na loja' : 'Painel da plataforma'}</button>` : ''}
        ${sessao.papel === 'master' && !verComoDono && !plataforma ? `<button class="mini-link" onclick="verComoDono=true;renderAdmin()">Ver como dono</button>` : ''}
        <button class="botao-icone" onclick="alternarAtividade()" aria-label="Atividade" style="width:36px;height:36px">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
          <span class="badge" id="badgeAtividade" ${naoLidas() ? '' : 'hidden'}>${naoLidas()}</span>
        </button>
        <button class="mini-link" onclick="sair()">Sair</button>
      </div>
    </div>
    ${tabsTopo.length ? `<nav class="adm-tabs">${tabsTopo.map(([id, rot], i) => {
      const grupo = x => x === 'lojas' ? 0 : ['pedidos','menu','stock'].includes(x) ? 1 : ['marketing','equipa','clube'].includes(x) ? 2 : 3;
      const sep = i > 0 && grupo(id) !== grupo(tabsTopo[i-1][0]) ? '<span class="adm-tab-sep" aria-hidden="true"></span>' : '';
      return sep + `<button class="${abaAdmin===id?'on':''}" onclick="abaAdmin='${id}';renderAdmin()">${rot}</button>`;
    }).join('')}</nav>` : ''}
    ${plataforma ? `<div class="adm-banner">
      <span>Estás no painel da <b>plataforma</b> · todas as lojas</span>
      <button class="mini-link" onclick="alternarModo()">Entrar na loja</button>
    </div>` : ''}
    ${verComoDono && sessao.papel === 'master' ? `<div class="adm-banner">
      <span>A ver como <b>dono do restaurante</b> · Menu, Pedidos, Marketing e Equipa</span>
      <button class="mini-link" onclick="verComoDono=false;renderAdmin()">Voltar a master</button>
    </div>` : ''}
    ${mostrarAtividade ? `<div class="adm-bloco" style="margin-top:10px">
      <h3 style="display:flex;justify-content:space-between;align-items:center">Atividade recente <button class="mini-link" onclick="mostrarAtividade=false;renderAdmin()">fechar</button></h3>
      <div id="atividadeLista">${atividade.length ? atividade.map(e => `<div class="linha-top"><span>${esc(e.txt)}</span><small style="color:var(--suave);white-space:nowrap">${new Date(e.d).toLocaleString('pt-AO',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</small></div>`).join('') : '<p class="dica">Sem atividade.</p>'}</div>
    </div>` : ''}
    <div id="admConteudo">${conteudoAdmin()}</div>`;
  /* Modo cozinha: atualiza sozinho a cada 15 s (pedidos novos e estados). */
  clearInterval(window.__kdsTimer);
  if (modoCozinha) window.__kdsTimer = setInterval(() => {
    if (!modoCozinha) return;
    if (typeof SYNC !== 'undefined' && SYNC.ligado()) SYNC.puxarTudo(); else renderAdmin();
  }, 15000);
}

function conteudoAdmin(){
  switch (abaAdmin){
    case 'pedidos': return lojaHTML();
    case 'menu': return menuAdminHTML();
    case 'stock': return stockHTML();
    case 'ia': return iaAdminHTML();
    case 'equipa': return equipaHTML();
    case 'marketing': return marketingHTML();
    case 'clube': return clubeAdminHTML();
    case 'lojas': return lojasHTML();
    case 'conta': return contaHTML();
    case 'config': return configHTML();
    default: return statsHTML();
  }
}

let avaliacoesCache = null;
let errosCache = null;
function errosHTML(){
  if (errosCache === null && window.SYNC && SYNC.ligado()){
    SYNC.carregarErros()
      .then(j => { errosCache = j.erros || []; if (abaAdmin === 'lojas') renderAdmin(); })
      .catch(() => { errosCache = []; });
  }
  const lista = errosCache || [];
  if (!lista.length) return '';
  return `<div class="adm-bloco">
    <h3>Erros recentes <span class="adm-contagem">${lista.length}</span></h3>
    ${lista.slice(0, 6).map(e => `<div class="mk-pag">
      <span><b>${esc(e.mensagem || 'Erro')}</b><br><small>${e.d ? new Date(e.d).toLocaleString('pt-AO') : ''} · ${esc(e.loja || '')} · ${esc((e.url || '').slice(0, 60))}</small></span>
      <button class="adm-add-foto" onclick="limparErro(${jsAttr(e.chave)})">limpar</button>
    </div>`).join('')}
  </div>`;
}
async function limparErro(chave){
  if (!window.SYNC || !SYNC.ligado()) return;
  try { await SYNC.limparErro(chave); errosCache = null; renderAdmin(); }
  catch (e){ toast('Falhou: ' + e.message); }
}
function avaliacoesHTML(){
  if (avaliacoesCache === null && window.SYNC && SYNC.ligado()){
    SYNC.carregarAvaliacoes()
      .then(j => { avaliacoesCache = j.avaliacoes || []; if (abaAdmin === 'stats') renderAdmin(); })
      .catch(() => { avaliacoesCache = []; });
  }
  const lista = avaliacoesCache || [];
  const pendentes = lista.filter(a => !a.aprovada);
  const aprovadas = lista.filter(a => a.aprovada);
  const media = aprovadas.length ? Math.round(aprovadas.reduce((s, a) => s + a.estrelas, 0) / aprovadas.length * 10) / 10 : 0;
  return `<div class="adm-bloco">
    <h3>Avaliações ${aprovadas.length ? `<span class="adm-contagem">★ ${media} · ${aprovadas.length}</span>` : ''}</h3>
    ${pendentes.length ? `<p class="dica">À espera de aprovação:</p>${pendentes.map(a => `<div class="mk-pag">
      <span>${'★'.repeat(a.estrelas)}${'☆'.repeat(5 - a.estrelas)} <b>${esc(a.nome || 'Cliente')}</b><br><small>${esc(a.texto || 'Sem comentário')} · ${esc(a.num)}</small></span>
      <span style="display:flex;gap:6px">
        <button class="painel-acao" onclick="moderarAvaliacaoUI(${jsAttr(a.num)},'aprovar')">Aprovar</button>
        <button class="painel-acao apagar" onclick="moderarAvaliacaoUI(${jsAttr(a.num)},'remover')">Remover</button>
      </span>
    </div>`).join('')}` : ''}
    ${aprovadas.length ? aprovadas.slice(0, 6).map(a => `<div class="linha-top"><span>${'★'.repeat(a.estrelas)} ${esc(a.texto || 'Sem comentário')}</span><b>${esc(a.nome || 'Cliente')}</b></div>`).join('') : ''}
    ${!lista.length ? '<p class="dica">Ainda sem avaliações dos clientes.</p>' : ''}
  </div>`;
}
async function moderarAvaliacaoUI(num, acao){
  if (!window.SYNC || !SYNC.ligado()){ toast('Liga o servidor primeiro'); return; }
  try {
    await SYNC.moderarAvaliacao(num, acao);
    avaliacoesCache = null; renderAdmin();
    toast(acao === 'aprovar' ? 'Avaliação aprovada' : 'Avaliação removida');
  } catch (e){ toast('Falhou: ' + e.message); }
}
function onboardingHTML(){
  const passos = [
    ['Logo da loja', !!TENANTE.logo, 'config'],
    ['Primeiro item no menu', menu.length > 0, 'menu'],
    ['Equipa criada', equipa.length > 1, 'equipa'],
    ['Taxa de entrega definida', TENANTE.taxaEntrega != null, 'config'],
    ['Notificações ativas', typeof Notification !== 'undefined' && Notification.permission === 'granted', 'config'],
  ];
  const feitos = passos.filter(p => p[1]).length;
  if (feitos === passos.length) return '';
  const novo = localStorage.getItem(K('bemvindo')) !== '1';
  return `<div class="adm-bloco">
    <h3>Preparar a loja <span class="adm-contagem">${feitos}/${passos.length}</span></h3>
    ${novo ? `<p class="dica" style="margin-bottom:8px">Bem-vindo ao CompraAqui 👋 Configura a loja em poucos minutos: o progresso aparece aqui.</p>` : ''}
    <div class="mk-barra" style="margin-bottom:10px"><i style="width:${Math.round(feitos / passos.length * 100)}%"></i></div>
    ${passos.map(([rot, ok, aba]) => `<div class="linha-top"><span>${ok ? '✓' : '○'} ${esc(rot)}</span>${ok ? '' : `<button class="mini-link" onclick="abrirAdminAba('${aba}')">abrir</button>`}</div>`).join('')}
    ${novo ? `<button class="adm-add-foto" style="margin-top:10px" onclick="localStorage.setItem(K('bemvindo'),'1');renderAdmin()">Entendi</button>` : ''}
  </div>`;
}
function caixaHTML(){
  const hoje = pedidos.filter(p => p.pago && new Date(p.data).toDateString() === new Date().toDateString());
  const porMetodo = {};
  hoje.forEach(p => { const m = p.pagamento || 'Outro'; porMetodo[m] = (porMetodo[m] || 0) + p.total; });
  const total = hoje.reduce((s, p) => s + p.total, 0);
  const historico = JSON.parse(localStorage.getItem(K('caixa')) || '[]');
  return `<div class="adm-bloco">
    <h3>Caixa de hoje <span class="adm-contagem">${hoje.length}</span></h3>
    ${Object.keys(porMetodo).length ? Object.entries(porMetodo).map(([m, v]) => `<div class="linha-top"><span>${esc(m)}</span><b>${kz(v)}</b></div>`).join('') : '<p class="dica">Sem pagamentos confirmados hoje.</p>'}
    <div class="linha-top"><span><b>Total</b></span><b>${kz(total)}</b></div>
    <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="painel-acao" onclick="fecharCaixa()">Fechar caixa</button><button class="adm-add-foto" onclick="exportarPedidosCSV()">Exportar CSV</button></div>
    ${historico.length ? `<p class="dica" style="margin-top:10px">Últimos fechos:</p>${historico.slice(0, 4).map(c => `<div class="linha-top"><span>${new Date(c.d).toLocaleString('pt-AO',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})} · ${c.pedidos} pedido(s)</span><b>${kz(c.total)}</b></div>`).join('')}` : ''}
  </div>`;
}
function fecharCaixa(){
  const hoje = pedidos.filter(p => p.pago && new Date(p.data).toDateString() === new Date().toDateString());
  if (!hoje.length){ toast('Sem pagamentos confirmados hoje'); return; }
  const total = hoje.reduce((s, p) => s + p.total, 0);
  const historico = JSON.parse(localStorage.getItem(K('caixa')) || '[]');
  historico.unshift({ d: Date.now(), total, pedidos: hoje.length });
  localStorage.setItem(K('caixa'), JSON.stringify(historico.slice(0, 30)));
  const linhas = hoje.map(p => `<div class="linha"><span>${esc(p.num)} · ${esc(p.pagamento)}</span><b>${kz(p.total)}</b></div>`).join('');
  $('reciboPrint').innerHTML = `<h2>${esc(CONFIG.nome)} · Fecho de caixa</h2><div>${new Date().toLocaleString('pt-AO')}</div><hr>${linhas}<hr><div class="linha total"><span>TOTAL</span><b>${kz(total)}</b></div><div class="centro">${hoje.length} pedido(s) pagos</div>`;
  window.print();
  renderAdmin();
}
/* Exporta todos os pedidos para CSV (Excel/Sheets). */
function exportarPedidosCSV(){
  if (!pedidos.length){ toast('Sem pedidos para exportar'); return; }
  const celula = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const linhas = [['Numero','Data','Cliente','Telefone','Modo','Mesa','Pagamento','Pago','Total'].join(';')];
  pedidos.slice().reverse().forEach(p => linhas.push([
    p.num,
    new Date(p.data).toISOString().slice(0, 16).replace('T', ' '),
    p.nome, p.tel, p.modo, p.mesa || '', p.pagamento, p.pago ? 'sim' : 'nao',
    String(p.total == null ? 0 : p.total).replace('.', ','),
  ].map(celula).join(';')));
  const csv = '\uFEFF' + linhas.join('\r\n'); // BOM para o Excel abrir acentos
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'pitaaki-pedidos-' + new Date().toISOString().slice(0, 10) + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function statsHTML(){
  const ds = d => new Date(d).toDateString();
  const agora = Date.now(), dia = 86400000;
  const inicioHoje = new Date().setHours(0, 0, 0, 0);
  const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const janelas = { hoje: [inicioHoje, agora], semana: [agora - 7 * dia, agora], mes: [inicioMes, agora], tudo: [0, agora] };
  const janela = janelas[periodoStats] || janelas.semana;
  const noRange = (p, j) => (p.data || 0) >= j[0] && (p.data || 0) <= j[1];
  /* Só conta o que o restaurante já confirmou como pago. */
  const pagos = pedidos.filter(p => p.pago);
  const pagosP = pagos.filter(p => noRange(p, janela));
  const faturacao = pagosP.reduce((s, p) => s + p.total, 0);
  const dur = Math.max(janela[1] - janela[0], 1);
  const fatAnterior = pagos.filter(p => noRange(p, [janela[0] - dur, janela[0]])).reduce((s, p) => s + p.total, 0);
  const variacao = fatAnterior ? Math.round((faturacao - fatAnterior) / fatAnterior * 100) : null;
  const ticket = pagosP.length ? Math.round(faturacao / pagosP.length) : 0;
  const dias = [];
  for (let i = 6; i >= 0; i--){
    const d = new Date(Date.now() - i * dia);
    const v = pagos.filter(p => ds(p.data) === d.toDateString()).reduce((s, p) => s + p.total, 0);
    dias.push({ rot: d.toLocaleDateString('pt-AO', { weekday:'short' }).slice(0,3), v });
  }
  const max = Math.max(...dias.map(d => d.v), 1);
  const custoDe = p => (p.itens || []).reduce((s, i) => {
    const m = menu.find(x => x.id === i.id);
    return s + (m && typeof m.precoCompra === 'number' ? m.precoCompra * i.qtd : 0);
  }, 0);
  const lucro = pagosP.reduce((s, p) => s + p.total - custoDe(p), 0);
  const itens = {};
  pagosP.forEach(p => p.itens.forEach(i => { itens[i.nome] = (itens[i.nome] || 0) + i.qtd; }));
  const top = Object.entries(itens).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const rotuloPeriodo = { hoje:'Hoje', semana:'7 dias', mes:'Este mês', tudo:'Desde sempre' }[periodoStats] || '7 dias';
  const baixos = menu.filter(m => m.stock != null && m.stock <= 5);
  return `
    ${onboardingHTML()}
    <div class="adm-filtros">${[['hoje','Hoje'],['semana','7 dias'],['mes','Este mês'],['tudo','Tudo']].map(([id, rot]) => `<button class="${periodoStats === id ? 'on' : ''}" onclick="periodoStats='${id}';renderAdmin()">${rot}</button>`).join('')}</div>
    <div class="adm-grelha">
      <div class="stat"><b>${kz(faturacao)}</b><span>Faturação paga</span><small>${rotuloPeriodo}${variacao != null ? ' · ' + (variacao >= 0 ? '+' : '') + variacao + '% vs anterior' : ''}</small></div>
      <div class="stat"><b>${pagosP.length}/${pedidos.length}</b><span>Pedidos pagos</span><small>${pedidos.length - pagos.length} por confirmar</small></div>
      <div class="stat"><b>${kz(lucro)}</b><span>Lucro estimado</span><small>Preço - custo dos itens</small></div>
      <div class="stat"><b>${kz(ticket)}</b><span>Ticket médio pago</span><small>Por pedido</small></div>
    </div>
    <p class="dica" style="margin:0 18px 12px">Só entram nas contas os pedidos com pagamento confirmado pelo restaurante.</p>
    ${baixos.length ? `<div class="adm-bloco">
      <h3>Stock baixo <span class="adm-contagem">${baixos.length}</span></h3>
      ${baixos.slice(0, 6).map(m => `<div class="linha-top"><span>${esc(m.nome)}</span><b>${m.stock === 0 ? 'esgotado' : m.stock + ' restantes'}</b></div>`).join('')}
      <button class="adm-add-foto" style="margin-top:8px" onclick="abrirAdminAba('stock')">Gerir stock</button>
    </div>` : ''}
    <div class="adm-bloco">
      <h3>Últimos 7 dias</h3>
      <div class="chart">${dias.map(d => `<div class="barra-col" title="${kz(d.v)}"><i style="height:${Math.max(6, d.v / max * 100)}%"></i><span>${d.rot}</span></div>`).join('')}</div>
    </div>
    ${caixaHTML()}
    <div class="adm-bloco">
      <h3>Mais vendidos</h3>
      ${top.length ? top.map(([n, q]) => `<div class="linha-top"><span>${esc(n)}</span><b>${q}×</b></div>`).join('') : '<p class="dica">Sem dados ainda - faz uma encomenda no menu.</p>'}
    </div>
    <div class="adm-bloco">
      <h3>Clube de fidelidade</h3>
      <div class="linha-top"><span>Cashback em carteira (membro demo)</span><b>${kz(clube.carteira || 0)}</b></div>
      <div class="linha-top"><span>Desafio 10 em 15 dias</span><b>${(clube.desafio && clube.desafio.contagem) || 0}/10</b></div>
    </div>
    ${avaliacoesHTML()}`;
}

function menuAdminHTML(){
  const cats = [...new Set(menu.map(m => m.cat))];
  return `
  ${iaAdminHTML()}
  <div class="adm-bloco">
    <h3>Novo item</h3>
    <div class="adm-form">
      <input id="novoNome" placeholder="Nome do item">
      <select id="novaCat">${['Burgers','Acompanhamentos','Bebidas','Sobremesas','Outros'].map(c => `<option>${c}</option>`).join('')}</select>
      <input id="novoPreco" type="number" placeholder="Preço (Kz)" inputmode="numeric">
      <input id="novaDesc" placeholder="Descrição curta">
      <button class="painel-acao" onclick="novoItem()">Adicionar</button>
    </div>
  </div>
  ${cats.map(cat => `
    <div class="adm-bloco">
      <h3>${cat}</h3>
      ${menu.filter(m => m.cat === cat).map(m => `
        <div class="adm-item">
          <div class="adm-foto">${visual(m)}</div>
          <div class="adm-info">
            <input class="adm-nome" value="${esc(m.nome)}" onchange="editarItem(${jsAttr(m.id)},'nome',this.value)">
            <div class="adm-precos">
              <label>Preço <input type="number" value="${esc(m.preco)}" onchange="editarItem(${jsAttr(m.id)},'preco',+this.value)"></label>
              <label>Promo <input type="number" value="${esc(m.precoPromo ?? '')}" placeholder="-" onchange="editarItem(${jsAttr(m.id)},'precoPromo',this.value === '' ? null : +this.value)"></label>
              <label class="adm-disp"><input type="checkbox" ${m.disponivel !== false ? 'checked' : ''} onchange="editarItem(${jsAttr(m.id)},'disponivel',this.checked)"> disponível</label>
              <label>Stock <input type="number" min="0" value="${m.stock ?? ''}" placeholder="8" onchange="editarItem(${jsAttr(m.id)},'stock', this.value === '' ? null : +this.value)"></label>
            </div>
            <div class="adm-fotos">
              ${(m.fotos || []).map((f, ix) => `<span class="adm-thumb"><img src="${esc(resolverFoto(f))}"><button onclick="removerFoto(${jsAttr(m.id)}, ${ix})">×</button></span>`).join('')}
              <label class="adm-add-foto">+ Upload<input type="file" accept="image/*" multiple hidden onchange="adicionarFotos(${jsAttr(m.id)}, this)"></label>
              <button class="adm-add-foto" onclick="buscarFotos(${jsAttr(m.id)})">🔎 Buscar</button>
              <button class="adm-add-foto" onclick="gerarFoto(${jsAttr(m.id)})">✨ Gerar</button>
            </div>
            <div class="escolha-fotos" id="escolha-${esc(m.id)}"></div>
          </div>
          <button class="painel-acao apagar" onclick="apagarItem(${jsAttr(m.id)})">Apagar</button>
        </div>`).join('')}
    </div>`).join('')}`;
}

/* ---------- modo cozinha (KDS) ---------- */
function kdsHTML(){
  const emCurso = pedidos.map((p, ix) => ({ p, ix, e: estadoAtual(p) }))
    .filter(x => x.e.atual < x.e.estados.length - 1)
    .sort((a, b) => a.p.data - b.p.data);
  return `<div class="kds-topo">
    <b>Modo cozinha</b>
    <span style="display:flex;gap:8px;align-items:center"><span class="pill-estado"><i></i>${emCurso.length} em preparo</span><button class="mini-link" onclick="modoCozinha=false;renderAdmin()">Sair</button></span>
  </div>
  <div class="kds-grelha">
    ${emCurso.length ? emCurso.map(({ p, ix, e }) => `<div class="kds-card">
      <div class="kds-cab"><span class="kds-num">${esc(p.num)}</span><span class="estado-pill andamento">${e.estados[e.atual].rotulo}</span></div>
      <div class="kds-modo">${p.modo === 'mesa' ? 'Mesa ' + esc(p.mesa || '') : p.modo === 'recolha' ? 'Recolha' : 'Entrega'} · ${p.pago ? 'Pago' : 'A receber'}</div>
      <ul>${p.itens.map(i => `<li><b>${i.qtd}×</b> ${esc(i.nome)}${i.detalhes ? `<small>${esc(i.detalhes)}</small>` : ''}</li>`).join('')}</ul>
      <div class="kds-acoes">
        ${p.pago ? '' : `<button class="painel-acao" onclick="confirmarPagamento(${jsAttr(p.num)})">Pago</button>`}
        <button class="painel-acao" onclick="avancarPedido(${ix})">Pronto →</button>
      </div>
    </div>`).join('') : `<div class="vazio-prof">Sem pedidos em preparo.</div>`}
  </div>`;
}

/* ---------- impressão térmica ESC/POS (Web Serial) ---------- */
const semAcentos = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x00-\x7F]/g, '');
async function imprimirTermico(num){
  const p = pedidos.find(x => x.num === num);
  if (!p) return;
  if (!('serial' in navigator)){ toast('Este navegador não suporta impressão direta. Usa o Talão e Imprimir.'); return; }
  try {
    if (!portaSerial) portaSerial = await navigator.serial.requestPort();
    if (!portaSerial.writable){ await portaSerial.open({ baudRate: 9600 }); }
    const lin = [
      '\x1B@', '\x1Ba\x01',
      semAcentos(CONFIG.nome || 'CompraAqui') + '\n',
      'Pedido ' + p.num + '\n',
      semAcentos(p.modo === 'mesa' ? 'Mesa ' + (p.mesa || '') : p.modo === 'recolha' ? 'Recolha na loja' : 'Entrega') + '\n',
      '\x1Ba\x00',
      new Date(p.data).toLocaleString('pt-AO') + '\n',
      '-'.repeat(32) + '\n',
      ...p.itens.map(i => (i.qtd + 'x ' + semAcentos(i.nome)).slice(0, 32) + '\n'),
      '-'.repeat(32) + '\n',
      'TOTAL'.padEnd(20) + kz(p.total) + '\n',
      semAcentos(p.pagamento + (p.pago ? ' (pago)' : ' (pendente)')) + '\n',
      semAcentos(p.nome || '') + '\n',
      '\n\n\n', '\x1DVA\x00',
    ];
    const writer = portaSerial.writable.getWriter();
    await writer.write(new TextEncoder().encode(lin.join('')));
    writer.releaseLock();
    toast('Talão enviado para a impressora');
  } catch (e){ toast('Impressora: ' + (e.message || e)); }
}
function reporStock(id, n){  const m = menu.find(x => x.id === id);
  if (!m) return;
  m.stock = Math.max(0, (+m.stock || 0) + n);
  guardarMenu(); renderAdmin(); renderMenu();
  toast(m.nome + ': ' + m.stock + ' em stock');
}
function stockHTML(){
  const baixos = menu.filter(m => m.stock != null && m.stock <= 5);
  return `
  ${baixos.length ? `<div class="adm-bloco">
    <h3>Repor stock <span class="adm-contagem">${baixos.length}</span></h3>
    ${baixos.map(m => `<div class="linha-top">
      <span>${esc(m.nome)} · <b>${m.stock === 0 ? 'esgotado' : m.stock + ' restantes'}</b></span>
      <span style="display:flex;gap:6px">
        <button class="adm-add-foto" onclick="reporStock(${jsAttr(m.id)}, 10)">+10</button>
        <button class="adm-add-foto" onclick="reporStock(${jsAttr(m.id)}, 25)">+25</button>
      </span>
    </div>`).join('')}
  </div>` : ''}
  <div class="adm-bloco">
    <h3>Lista de compras com IA</h3>
    <p class="dica">Foto da fatura/lista de compras, PDF ou texto: a IA identifica os produtos, quantidades e preços de compra e atualiza o stock.</p>
    <button class="painel-acao" onclick="document.getElementById('compraFicheiro').click()">Catalogar com IA</button>
    <input type="file" id="compraFicheiro" accept=".txt,.md,.csv,.json,.pdf,.docx,.doc,.pptx,image/*" hidden onchange="importarComprasIA(this)">
    <p class="dica" id="stockEstado" style="margin-top:8px"></p>
  </div>
  <div class="adm-bloco">
    <h3>Stock e preços</h3>
    <p class="dica">Quantidade (vazio = sem limite), preço de compra e preço de venda. As Estatísticas usam estes valores para calcular o lucro.</p>
    ${menu.map(m => {
      const margem = typeof m.precoCompra === 'number' ? m.preco - m.precoCompra : null;
      return `<div class="adm-item" style="flex-wrap:wrap">
        <div class="adm-info" style="min-width:100%">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
            <b style="font-size:13px">${esc(m.nome)}</b>
            <span style="display:flex;gap:4px">
              <button class="adm-add-foto" onclick="ajustarStock(${jsAttr(m.id)}, -1)">-</button>
              <button class="adm-add-foto" onclick="ajustarStock(${jsAttr(m.id)}, 1)">+</button>
            </span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
            <label class="rot-stock">Qtd
              <input class="campo-stock" type="number" min="0" value="${m.stock ?? ''}" placeholder="8" onchange="editarItem(${jsAttr(m.id)},'stock', this.value === '' ? null : +this.value)">
            </label>
            <label class="rot-stock">Preço de compra
              <input class="campo-stock" type="number" min="0" value="${m.precoCompra ?? ''}" placeholder="-" onchange="editarItem(${jsAttr(m.id)},'precoCompra', this.value === '' ? null : +this.value)">
            </label>
            <label class="rot-stock">Preço de venda
              <input class="campo-stock" type="number" min="0" value="${m.preco}" onchange="editarItem(${jsAttr(m.id)},'preco', +this.value)">
            </label>
          </div>
          ${margem !== null ? `<div style="font-size:10.5px;color:${margem >= 0 ? 'var(--verde)' : 'var(--erro)'};margin-top:6px">Margem por unidade: ${kz(margem)}</div>` : ''}
        </div>
      </div>`;
    }).join('') || '<p class="dica">Sem itens no menu.</p>'}
  </div>`;
}
function ajustarStock(id, delta){
  const m = menu.find(x => x.id === id);
  if (!m) return;
  const atual = typeof m.stock === 'number' ? m.stock : 0;
  m.stock = Math.max(0, atual + delta);
  guardarMenu(); renderAdmin(); renderMenu();
}
function estadoStock(msg){ const el = $('stockEstado'); if (el) el.textContent = msg || ''; }
function parserComprasLocal(texto){
  const itens = [];
  String(texto).split(/\n+/).forEach(l => {
    const m = l.match(/^\s*(?:\d+[.)-]?\s*)?(.+?)[\s\-–:;]+(\d+(?:[.,]\d+)?)\s*(?:x|un|kg|unid)?\s*(?:[-–:]\s*)?(\d[\d\s.,]*)?\s*(?:kz|aoa)?\s*$/i);
    if (!m) return;
    const nome = m[1].trim();
    if (!nome || nome.length > 60) return;
    itens.push({ nome, qtd: Math.max(1, Math.round(+String(m[2]).replace(',', '.')) || 1), precoCompra: m[3] ? parseInt(m[3].replace(/\D/g, ''), 10) : 0 });
  });
  return itens;
}
async function importarComprasIA(input){
  const f = input.files[0]; if (!f) return;
  input.value = '';
  try {
    estadoStock('A ler o documento…');
    const texto = await extrairTextoFicheiro(f);
    if (!String(texto).trim()) throw new Error('Sem texto no documento');
    estadoStock('A catalogar a lista de compras…');
    let itens;
    try { itens = await catalogarAPI(texto, 'compras'); }
    catch (e) { itens = parserComprasLocal(texto); }
    if (!itens.length) throw new Error('Não encontrei produtos');
    let mudou = 0;
    itens.forEach(it => {
      const nome = String(it.nome || '').toLowerCase().trim();
      if (!nome) return;
      const m = menu.find(x => x.nome.toLowerCase() === nome)
        || menu.find(x => x.nome.toLowerCase().includes(nome) || nome.includes(x.nome.toLowerCase()));
      if (!m) return;
      const qtd = Math.max(1, Math.round(+it.qtd || 1));
      m.stock = Math.max(0, (typeof m.stock === 'number' ? m.stock : 0) + qtd);
      if (+it.precoCompra > 0) m.precoCompra = Math.round(+it.precoCompra);
      mudou++;
    });
    guardarMenu(); renderAdmin(); renderMenu();
    estadoStock(mudou + ' produto(s) atualizados');
    if (!mudou) toast('Nenhum produto correspondeu ao menu');
  } catch (e){
    estadoStock('');
    toast('Não consegui catalogar: ' + e.message);
  }
}

function editarItem(id, campo, valor){  const m = menu.find(x => x.id === id); if (!m) return;
  m[campo] = valor;
  guardarMenu(); renderMenu();
}
function apagarItem(id){
  menu = menu.filter(m => m.id !== id);
  guardarMenu(); renderAdmin(); renderMenu();
}
function novoItem(){
  const nome = ($('novoNome').value || '').trim();
  const preco = +($('novoPreco').value || 0);
  if (!nome || !preco){ toast('Nome e preço são obrigatórios'); return; }
  menu.push({ id:'novo-' + Date.now(), cat: $('novaCat').value, nome, desc: ($('novaDesc').value || '').trim(), preco, tag:'' });
  guardarMenu(); renderAdmin(); renderMenu(); toast('Item adicionado');
}

function lerImagem(file, max, cb){
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const escala = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * escala); c.height = Math.round(img.height * escala);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    cb(c.toDataURL('image/jpeg', .72));
  };
  img.src = url;
}
function lerFoto(file, cb){ lerImagem(file, 640, cb); }
function lerCapa(file){
  if (!file) return;
  lerImagem(file, 1100, async data => {
    let src = data;
    if (window.SYNC && SYNC.ligado()) { try { src = (await SYNC.enviarFoto(data)) || data; } catch (e) {} }
    TENANTE.capa = src;
    guardarTenant(); aplicarMarca(); renderAdmin();
    toast('Foto de capa atualizada');
  });
}
function removerCapa(){
  delete TENANTE.capa;
  guardarTenant(); aplicarMarca(); renderAdmin();
  toast('Foto de capa removida');
}
function adicionarFotos(id, input){
  const m = menu.find(x => x.id === id); if (!m) return;
  m.fotos = m.fotos || [];
  [...input.files].forEach(f => lerFoto(f, async data => {
    let src = await comprimirImagem(data);
    if (window.SYNC && SYNC.ligado()) { try { src = (await SYNC.enviarFoto(src)) || src; } catch(e){} }
    m.fotos.push(src);
    guardarMenu(); renderAdmin(); renderMenu();
  }));
}
/* Reduz a foto antes de enviar (largura máx. 1100px, JPEG): rápido em 3G e leve no Blob. */
function comprimirImagem(dataUrl, max = 1100, qualidade = .82){
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const esc = Math.min(1, max / Math.max(img.width, img.height));
      if (esc === 1 && dataUrl.length < 400000) return res(dataUrl);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * esc);
      c.height = Math.round(img.height * esc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      try { res(c.toDataURL('image/jpeg', qualidade)); } catch (e){ res(dataUrl); }
    };
    img.onerror = () => res(dataUrl);
    img.src = dataUrl;
  });
}
function removerFoto(id, ix){
  const m = menu.find(x => x.id === id); if (!m) return;
  m.fotos.splice(ix, 1);
  guardarMenu(); renderAdmin(); renderMenu();
}
function trocarFotoProduto(src){
  const el = document.getElementById('produtoFoto');
  if (el){
    el.innerHTML = `<img src="${src}" alt="">`;
    const img = el.querySelector('img');
    if (img) img.onclick = () => abrirFoto(img.src);
  }
}
/* Foto em grande (lightbox) ao tocar na imagem do produto. */
function abrirFoto(src){
  if (!src) return;
  const d = document.createElement('div');
  d.className = 'lightbox';
  d.innerHTML = `<img src="${esc(src)}" alt=""><button aria-label="Fechar">✕</button>`;
  const fechar = () => d.remove();
  d.addEventListener('click', fechar);
  document.addEventListener('keydown', function onKey(ev){ if (ev.key === 'Escape'){ fechar(); document.removeEventListener('keydown', onKey); } });
  document.body.appendChild(d);
}
const lerBase64 = f => new Promise((ok, erro) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = erro; l.readAsDataURL(f); });
const lerTextoFicheiro = f => new Promise((ok, erro) => { const l = new FileReader(); l.onload = () => ok(l.result); l.onerror = erro; l.readAsText(f); });
function estadoIA(msg){ const el = $('iaEstado'); if (el) el.textContent = msg || ''; }

// Um único botão: abre o seletor e processa texto, PDF/DOCX/PPTX ou foto.
async function extrairTextoFicheiro(f){
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  const ehImagem = (f.type || '').startsWith('image/');
  if (ehImagem){
    if (location.protocol === 'file:') throw new Error('A leitura de fotos funciona no site publicado');
    const base64 = String(await lerBase64(f)).split(',')[1];
    const r = await fetch('/api/ia-menu?acao=ler-menu', { method:'POST', headers:{ 'Content-Type':'application/json', ...apiAuth() }, body: JSON.stringify({ base64, mime: f.type || 'image/jpeg' }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.status);
    return j.texto || '';
  }
  if (['pdf','docx','doc','pptx'].includes(ext)){
    if (location.protocol === 'file:') throw new Error('A extração de ' + ext.toUpperCase() + ' funciona no site publicado');
    const base64 = String(await lerBase64(f)).split(',')[1];
    const r = await fetch('/api/ia-menu?acao=importar', { method:'POST', headers:{ 'Content-Type':'application/json', ...apiAuth() }, body: JSON.stringify({ base64, tipo: ext === 'doc' ? 'docx' : ext }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.status);
    return j.texto || '';
  }
  return lerTextoFicheiro(f);
}

async function importarIA(input){
  const f = input.files[0]; if (!f) return;
  input.value = '';
  try {
    estadoIA('A ler o ficheiro…');
    await catalogarTexto(await extrairTextoFicheiro(f));
  } catch (e){
    estadoIA('');
    toast('Não consegui ler o ficheiro: ' + e.message);
  }
}

async function catalogarTexto(texto){
  texto = String(texto || '').trim();
  if (!texto){ estadoIA(''); toast('Não encontrei texto no ficheiro'); return; }
  estadoIA('A catalogar com IA…');
  let itens;
  try {
    if (location.protocol === 'file:'){
      const chave = (localStorage.getItem(K('groq')) || '').trim();
      itens = chave ? await catalogarGroq(texto, chave) : parserLocal(texto);
    } else {
      itens = await catalogarAPI(texto);
    }
  } catch (e){
    toast('IA indisponível (' + e.message + ') - usei o modo local');
    itens = parserLocal(texto);
  }
  if (!itens.length){ estadoIA(''); toast('Não encontrei itens no texto'); return; }
  const POOL_FOTO = { Burgers:'img/burger-classico.jpg', Acompanhamentos:'img/batata-frita.jpg', Bebidas:'img/refri.jpg', Sobremesas:'img/mousse.jpg' };
  itens.forEach((it, ix) => {
    const cat = it.cat || 'Outros';
    menu.push({ id:'ia-' + Date.now() + '-' + ix, cat, nome: it.nome, desc: it.desc || '', preco: it.preco || 0, tag: it.tag || '', fotos: POOL_FOTO[cat] ? [POOL_FOTO[cat]] : [] });
  });
  guardarMenu(); renderAdmin(); renderMenu();
  estadoIA(itens.length + ' itens catalogados');
  toast(itens.length + ' itens catalogados');
}
async function buscarFotos(id){
  const m = menu.find(x => x.id === id); if (!m) return;
  if (location.protocol === 'file:'){ toast('Funciona no site publicado'); return; }
  toast('A procurar fotos de ' + m.nome + '…');
  try {
    const r = await fetch('/api/imagem', { method:'POST', headers:{ 'Content-Type':'application/json', ...apiAuth() }, body: JSON.stringify({ acao:'buscar', q: m.nome }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.status);
    const cont = document.getElementById('escolha-' + id);
    if (cont) cont.innerHTML = (j.urls || []).map(u => `<img src="${u}" onclick="escolherFoto('${id}', this.src)" alt="">`).join('') || '<span class="dica">Sem resultados</span>';
  } catch (e){ toast('Falhou: ' + e.message); }
}
function escolherFoto(id, src){
  const m = menu.find(x => x.id === id); if (!m) return;
  m.fotos = m.fotos || [];
  m.fotos.push(src);
  guardarMenu(); renderAdmin(); renderMenu(); toast('Foto adicionada');
}
async function gerarFoto(id){
  const m = menu.find(x => x.id === id); if (!m) return;
  if (location.protocol === 'file:'){ toast('Funciona no site publicado'); return; }
  toast('A gerar imagem… pode levar uns segundos');
  try {
    const r = await fetch('/api/imagem', { method:'POST', headers:{ 'Content-Type':'application/json', ...apiAuth() }, body: JSON.stringify({ acao:'gerar', prompt: m.nome + (m.desc ? ' - ' + m.desc : '') }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.status);
    m.fotos = m.fotos || [];
    let src = 'data:' + (j.mime || 'image/png') + ';base64,' + j.base64;
    if (window.SYNC && SYNC.ligado()) { try { src = (await SYNC.enviarFoto(src)) || src; } catch(e){} }
    m.fotos.push(src);
    guardarMenu(); renderAdmin(); renderMenu(); toast('Imagem gerada');
  } catch (e){ toast('Falhou: ' + e.message); }
}

function iaAdminHTML(){
  return `
  <div class="adm-bloco">
    <h3>Importar com IA</h3>
    <p class="dica">Pode ser foto do catálogo, PDF, DOCX, PPTX ou texto: a IA separa os itens, categorias, descrições e preços.</p>
    <button class="painel-acao" onclick="document.getElementById('iaFicheiro').click()">Catalogar com IA</button>
    <input type="file" id="iaFicheiro" accept=".txt,.md,.csv,.json,.pdf,.docx,.doc,.pptx,image/*" hidden onchange="importarIA(this)">
    <p class="dica" id="iaEstado" style="margin-top:8px"></p>
  </div>`;
}
async function catalogarAPI(texto, tipo){
  const r = await fetch('/api/ia-menu?acao=catalogar', {
    method:'POST', headers:{ 'Content-Type':'application/json', ...apiAuth() },
    body: JSON.stringify({ texto, tipo: tipo || 'menu', modelo: localStorage.getItem(K('groq_modelo')) || '' }),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  return j.itens || [];
}
async function catalogarGroq(texto, chave){
  const modelo = localStorage.getItem(K('groq_modelo')) || 'openai/gpt-oss-120b';
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + chave },
    body: JSON.stringify({
      model: modelo, temperature: 0.2, response_format: { type:'json_object' },
      messages: [
        { role:'system', content:'Catalogas menus de restaurantes. Responde APENAS JSON: {"itens":[{"nome":"","cat":"Burgers|Acompanhamentos|Bebidas|Sobremesas|Outros","desc":"","preco":0,"tag":""}]}. Preços em kwanzas como inteiro. Categoriza em português.' },
        { role:'user', content: texto },
      ],
    }),
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  const dados = JSON.parse(j.choices[0].message.content);
  return dados.itens || [];
}
function parserLocal(texto){
  const cats = [
    [/burger|hamb|cheese|bacon|frango/i, 'Burgers'],
    [/batata|frita|rústica|cebola|mandioca|acompanh/i, 'Acompanhamentos'],
    [/refri|cola|sumo|água|agua|cerveja|bebida|suco/i, 'Bebidas'],
    [/mousse|cocada|sobremesa|doce|gelado/i, 'Sobremesas'],
  ];
  const itens = [];
  texto.split(/\n+/).forEach(l => {
    const m = l.match(/^\s*\d*[.)-]?\s*(.+?)[\s\-–:;]+(\d[\d\s.,]*)\s*(?:kz|aoa)?\s*$/i);
    if (!m) return;
    const nome = m[1].trim().replace(/^[•\-*]\s*/, '');
    const preco = parseInt(m[2].replace(/[^\d]/g, ''), 10);
    if (!nome || !preco) return;
    const cat = (cats.find(([re]) => re.test(nome)) || [null, 'Outros'])[1];
    itens.push({ nome, cat, preco, desc:'' });
  });
  return itens;
}

function equipaHTML(){
  const link = (c, em) => location.origin + location.pathname + '?convite=' + c + (em ? '&email=' + encodeURIComponent(em) : '');
  return `
  ${conviteHTML()}
  <div class="adm-bloco">
    <h3>Equipa</h3>
    ${equipa.map(e => `
      <div class="linha-top" style="flex-wrap:wrap">
        <span>${esc(e.nome || e.email)} ${e.papel === 'master' ? '👑' : ''}<small style="display:block;color:var(--suave)">${esc(e.email)}${e.temSenha === false ? ' · sem senha' : ''}</small></span>
        <b>${esc(e.papel)}</b>
      </div>
      <div style="display:flex;gap:6px;margin:4px 0 10px;align-items:center">
        <input readonly value="${esc(link(e.convite, e.email))}" onclick="this.select()" style="flex:1;background:var(--fundo);border:1px solid var(--linha);border-radius:8px;padding:6px 8px;font-size:10.5px;color:var(--suave);outline:0">
        <button class="mini-link" onclick="navigator.clipboard && navigator.clipboard.writeText(${jsAttr(link(e.convite, e.email))}).then(() => toast('Link copiado'))">copiar</button>
        ${e.email !== sessao.email && (sessao.papel === 'master' || e.papel !== 'master') ? `<button class="mini-link" onclick="reporSenhaMembro(${jsAttr(e.email)})">repor senha</button> <button class="mini-link" onclick="removerMembro(${jsAttr(e.email)})">remover</button>` : ''}
      </div>
    `).join('') || '<p class="dica">Sem membros.</p>'}
  </div>
  <div class="adm-bloco">
    <h3>Convidar membro</h3>
    <div class="adm-form">
      <input id="membroNome" placeholder="Nome">
      <input id="membroEmail" placeholder="email@restaurante.ao" inputmode="email">
      <input id="membroSenha" type="password" placeholder="Senha inicial">
      <button class="painel-acao" onclick="criarGestor()">Criar convite</button>
    </div>
    <p class="dica">Crias a conta e envias as credenciais por WhatsApp. No primeiro acesso, o membro é obrigado a criar uma nova senha.</p>
  </div>`;
}
function criarGestor(){
  const nome = ($('membroNome').value || '').trim();
  const em = ($('membroEmail').value || '').trim().toLowerCase();
  const senha = ($('membroSenha')?.value || '');
  if (!nome || !em){ toast('Preenche nome e email'); return; }
  if (senha && senha.length < 6){ toast('Senha com pelo menos 6 caracteres'); return; }
  if (equipa.some(e => e.email === em)){ toast('Já é membro'); return; }
  const convite = 'KZ-' + String(Math.floor(1000 + Math.random() * 9000));
  equipa.push({ email: em, nome, papel:'admin', convite, ...(senha ? { senha } : {}) });
  if (senha) convitePendente = { wa: '', mensagem: mensagemConvite({ nome, email: em, senha, loja: TENANTE.nome, url: location.origin + '/' + TENANTE.id }) };
  guardarEquipa(); renderAdmin(); toast('Convite criado: ' + convite);
}
function removerMembro(em){
  equipa = equipa.filter(e => e.email !== em);
  guardarEquipa(); renderAdmin();
}
function reporSenhaMembro(em){
  const nova = prompt('Nova senha temporária para ' + em + ' (mín. 6 caracteres)');
  if (!nova) return;
  if (nova.length < 6){ toast('A senha precisa de 6 caracteres'); return; }
  const m = equipa.find(e => e.email === em);
  if (!m) return;
  m.senha = nova;
  guardarEquipa();
  convitePendente = { wa:'', mensagem: mensagemConvite({ nome: m.nome, email: em, senha: nova, loja: TENANTE.nome, url: location.origin + '/' + TENANTE.id }) };
  renderAdmin(); toast('Senha temporária criada');
}

/* ---------- a minha conta ---------- */
let contaCache = null;
let codigoRecuperacao = null;
const souDono = () => !!(sessao && (sessao.plataforma || ((contaCache && contaCache.donos) || []).some(d => d.login === sessao.email || d.email === sessao.email)));
function contaHTML(){
  if (contaCache === null && window.SYNC && SYNC.ligado()){
    SYNC.contaInfo()
      .then(c => { contaCache = c; if (abaAdmin === 'conta') renderAdmin(); })
      .catch(e => { contaCache = { erro: e.message }; if (abaAdmin === 'conta') renderAdmin(); });
  }
  const c = contaCache || {};
  const conta = c.conta || {};
  const donos = c.donos || [];
  return `
  <div class="adm-bloco">
    <h3>A minha conta</h3>
    <div class="linha-top"><span>Nome</span><b>${esc(conta.nome || sessao.nome)}</b></div>
    <div class="linha-top"><span>Entrada</span><b>${esc(conta.login || sessao.email)}</b></div>
    <div class="linha-top"><span>Papel</span><b>${esc(rotuloPapel(sessao))}</b></div>
    ${conta.tel ? `<div class="linha-top"><span>Telefone</span><b>${esc(conta.tel)}</b></div>` : ''}
    ${c.erro ? `<p class="dica" style="margin-top:8px">Servidor: ${esc(c.erro)}</p>` : ''}
  </div>
  <div class="adm-bloco">
    <h3>Mudar a minha senha</h3>
    <div class="adm-form">
      <input id="senhaAtual" type="password" placeholder="Senha atual">
      <input id="senhaNova" type="password" placeholder="Nova senha (mín. 6)">
      <input id="senhaNova2" type="password" placeholder="Repetir nova senha">
      <button class="painel-acao" onclick="mudarMinhaSenha()">Mudar senha</button>
    </div>
  </div>
  <div class="adm-bloco">
    <h3>Código de recuperação</h3>
    <p class="dica">Se perderes a senha, usas este código no ecrã de entrada em "Esqueci-me da senha". O código mostra-se uma única vez e deixa de valer depois de usado.</p>
    ${codigoRecuperacao ? `<div class="mk-iban" style="margin-bottom:8px"><b>${esc(codigoRecuperacao)}</b></div>
      <button class="adm-add-foto" onclick="navigator.clipboard && navigator.clipboard.writeText(${jsAttr(codigoRecuperacao)}).then(() => toast('Código copiado'))">copiar</button>` : ''}
    <button class="painel-acao" style="margin-top:${codigoRecuperacao ? '8px' : '0'}" onclick="gerarRecuperacao()">${codigoRecuperacao ? 'Gerar outro código' : 'Gerar código de recuperação'}</button>
  </div>
  ${souDono() ? `<div class="adm-bloco">
    <h3>Donos da plataforma</h3>
    ${donos.map(d => `<div class="loja-card">
      <span class="loja-logo">${esc((d.nome || '?').slice(0,1).toUpperCase())}</span>
      <div class="loja-info"><b>${esc(d.nome)} <span class="pill-plano">Dono</span></b><small>${esc(d.login)}${d.tel ? ' · ' + esc(d.tel) : ''}${d.email ? ' · ' + esc(d.email) : ''}</small></div>
      <div class="loja-acoes"><button class="adm-add-foto" onclick="reporSenhaDono(${jsAttr(d.login)})">repor senha</button></div>
    </div>`).join('') || '<p class="dica">Sem donos registados.</p>'}
    <p class="dica" style="margin-top:8px">Se ficares sem acesso a todas as contas de dono, a chave de administração (Definições → Servidor) continua a entrar como acesso de emergência.</p>
  </div>` : `<div class="adm-bloco">
    <h3>Perdeste o acesso?</h3>
    <p class="dica">Pede ao dono da tua loja ou ao dono da plataforma para repor a senha.</p>
  </div>`}`;
}
async function mudarMinhaSenha(){
  const atual = ($('senhaAtual')?.value || '');
  const nova = ($('senhaNova')?.value || '');
  const conf = ($('senhaNova2')?.value || '');
  if (nova.length < 6){ toast('A senha precisa de 6 caracteres'); return; }
  if (nova !== conf){ toast('As senhas não coincidem'); return; }
  if (!window.SYNC || !SYNC.ligado()){
    const m = sessao && equipa.find(e => e.email === sessao.email);
    if (!m){ toast('Liga o servidor para mudar a senha'); return; }
    m.senha = nova; guardarEquipa(); toast('Senha atualizada (local)'); return;
  }
  try {
    if (souDono()) await SYNC.contaMudarSenha(atual, nova);
    else await SYNC.mudarSenha(atual, nova);
    toast('Senha mudada');
  } catch (e){ toast('Não mudou: ' + e.message); }
}
async function gerarRecuperacao(){
  if (!window.SYNC || !SYNC.ligado()){ toast('Liga o servidor primeiro'); return; }
  try {
    const j = await SYNC.contaGerarRecuperacao();
    codigoRecuperacao = j.codigo;
    contaCache = null; renderAdmin();
    toast('Código gerado. Guarda-o bem.');
  } catch (e){ toast('Não gerou: ' + e.message); }
}
/* ---------- QR das mesas ---------- */
let qrMesasHTML = '';
function gerarQRMesas(){
  if (typeof qrcode !== 'function'){ toast('QR indisponível'); return; }
  const n = Math.max(1, Math.min(40, Math.round(+($('qrMesasN').value || 8))));
  const base = location.origin + '/' + TENANTE.id + '?mesa=';
  const itens = [];
  for (let i = 1; i <= n; i++){
    const qr = qrcode(0, 'M');
    qr.addData(base + i);
    qr.make();
    itens.push(`<div class="qr-flyer">
      <div class="marca-flyer">${esc(TENANTE.marca)}</div>
      <div class="sub-flyer">${esc(TENANTE.sub || 'Restaurante')}</div>
      <div class="mesa-flyer">Mesa ${i}</div>
      <div class="qr-caixa">${qr.createSvgTag({ cellSize: 4, margin: 0 })}</div>
      <div class="dica-flyer">Escaneia para ver o menu<br>e pedir sem sair da mesa</div>
      <div class="base-flyer">CompraAqui</div>
    </div>`);
  }
  qrMesasHTML = itens.join('');
  const caixa = $('qrMesas');
  if (caixa) caixa.innerHTML = qrMesasHTML;
  toast(n + ' QR gerados');
}
function imprimirQRMesas(){
  if (!qrMesasHTML){ toast('Gera os QRs primeiro'); return; }
  $('reciboPrint').innerHTML = `<div class="qr-mesas">${qrMesasHTML}</div>`;
  document.body.classList.add('a-imprimir-qr');
  window.print();
  setTimeout(() => document.body.classList.remove('a-imprimir-qr'), 800);
}

/* ---------- partilhar o menu ---------- */
async function partilharMenu(){
  const url = location.origin + '/' + TENANTE.id;
  const texto = `Vê o menu do ${TENANTE.nome} no CompraAqui: ${url}`;
  try {
    if (navigator.share){ await navigator.share({ title: TENANTE.nome, text: texto, url }); return; }
  } catch (e){ if (e && e.name === 'AbortError') return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
}

async function reporSenhaDono(login){
  const nova = prompt('Nova senha para ' + login + ' (mín. 6 caracteres)');
  if (!nova) return;
  if (nova.length < 6){ toast('A senha precisa de 6 caracteres'); return; }
  try {
    await SYNC.contaReporSenha(login, nova);
    contaCache = null; renderAdmin();
    toast('Senha de ' + login + ' reposta');
  } catch (e){ toast('Não repôs: ' + e.message); }
}
function guardarFidelidade(){
  TENANTE.fidelidade = {
    modo: 'cashback',
    cashback: pctCashbackValido($('pctCashback').value),
    desafio: !!($('desafioAtivo') && $('desafioAtivo').checked),
  };
  guardarTenant(); renderAdmin();
  toast('Programa de fidelidade atualizado');
}

let clientesCache = null;
function clubeAdminHTML(){
  if (clientesCache === null && window.SYNC && SYNC.ligado()){
    SYNC.carregarClientes().then(c => { clientesCache = c; if (abaAdmin === 'clube') renderAdmin(); }).catch(() => {});
  }
  const clientes = clientesCache || [];
  return `
  <div class="adm-bloco">
    <h3>Cartão do membro</h3>
    <div class="linha-top"><span>${esc(clube.nome)}</span><b>${kz(clube.carteira || 0)}</b></div>
    <div class="linha-top"><span>Desafio 10 em 15 dias</span><b>${(clube.desafio && clube.desafio.contagem) || 0}/10 · ${(clube.desafio && clube.desafio.premios) || 0} prémio(s)</b></div>
    <div class="linha-top"><span>Número</span><b>${esc(clube.numero)}</b></div>
  </div>
  <div class="adm-bloco">
    <h3>Clientes que mais compraram</h3>
    ${clientes.length ? clientes.map((c, i) => `<div class="linha-top"><span>${i + 1}. ${esc(c.nome || 'Cliente')} <small style="color:var(--suave)">${esc(c.tel)}</small></span><b>${c.pedidos}× · ${kz(c.total)}</b></div>`).join('') : '<p class="dica">Sem compras pagas registadas.</p>'}
  </div>
  <div class="adm-bloco">
    <h3>Histórico do membro</h3>
    ${clube.historico.map(h => `<div class="linha-top"><span>${esc(h.txt)}</span><b>${h.cashback ? (h.pts > 0 ? '+' : '') + h.pts + ' Kz' : (h.pts > 0 ? '+' + h.pts : h.pts)}</b></div>`).join('')}
  </div>`;
}

function configHTML(){
  const campo = (id, rot, val) => `<div class="campo"><label>${rot}</label><input id="${id}" value="${esc(val)}"></div>`;
  return `
  <div class="adm-bloco">
    <h3>Logo e tema</h3>
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
      <span class="logo-preview">${TENANTE.logo ? `<img src="${esc(fotoSegura(TENANTE.logo))}" alt="">` : esc(TENANTE.marca.slice(0,1))}</span>
      <label class="adm-add-foto">Mudar logo<input type="file" accept="image/*" hidden onchange="lerLogo(this.files[0])"></label>
      ${TENANTE.cor ? `<button class="mini-link" onclick="reporTema()">Repor tema</button>` : ''}
    </div>
    <p class="dica" style="margin-top:8px">A cor do tema é retirada automaticamente do logo.</p>
    <div style="margin-top:12px">
      <p class="dica" style="margin-bottom:6px">Foto de capa</p>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <span class="adm-thumb" style="width:84px;height:54px;border-radius:10px">${TENANTE.capa ? `<img src="${esc(resolverFoto(TENANTE.capa))}" alt="">` : ''}</span>
        <label class="adm-add-foto">Carregar capa<input type="file" accept="image/*" hidden onchange="lerCapa(this.files[0])"></label>
        ${TENANTE.capa ? `<button class="adm-add-foto" onclick="removerCapa()">Remover</button>` : ''}
      </div>
      <p class="dica" style="margin-top:6px">Usa uma foto do teu restaurante ou da tua comida. Sem capa aparece a imagem padrão.</p>
    </div>
  </div>
  <div class="adm-bloco">
    <h3>Dados da empresa</h3>
    ${campo('cfgMarca', 'Marca', TENANTE.marca)}
    ${campo('cfgSub', 'Subtítulo', TENANTE.sub)}
    ${campo('cfgNome', 'Nome completo', TENANTE.nome)}
    ${campo('cfgWhats', 'WhatsApp', TENANTE.whatsapp)}
    ${campo('cfgTaxa', 'Taxa de entrega (Kz)', TENANTE.taxaEntrega ?? CONFIG.taxaEntrega)}
    <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--suave);padding:6px 0"><input type="checkbox" id="cfgEntregas" ${fazEntregas() ? 'checked' : ''}> Faz entregas (se desligado, só recolha na loja)</label>
    ${campo('cfgEndereco', 'Endereço', TENANTE.endereco)}
    ${campo('cfgCidade', 'Cidade', TENANTE.cidade)}
    <div class="adm-form" style="margin-top:4px">
      <div class="campo" style="flex:1;min-width:110px"><label>Abre às</label><input id="cfgAbre" type="time" value="${esc((TENANTE.horario && TENANTE.horario.abre) || '11:30')}"></div>
      <div class="campo" style="flex:1;min-width:110px"><label>Fecha às</label><input id="cfgFecha" type="time" value="${esc((TENANTE.horario && TENANTE.horario.fecha) || '22:00')}"></div>
    </div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin:2px 0 8px">
      ${['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((d, i) => `<label style="display:flex;align-items:center;gap:4px;font-size:11px;color:var(--suave);border:1px solid var(--linha);border-radius:99px;padding:4px 8px"><input type="checkbox" class="cfgDia" value="${i}" ${!TENANTE.horario || !TENANTE.horario.dias || TENANTE.horario.dias.includes(i) ? 'checked' : ''}> ${d}</label>`).join('')}
    </div>
    <div class="campo"><label>Feriados / dias fechados (uma data por linha, AAAA-MM-DD)</label><textarea id="cfgFeriados" rows="2" placeholder="2026-12-25">${esc((TENANTE.feriados || []).join('\n'))}</textarea></div>
    <div class="campo"><label>Tipo de negócio</label><select id="cfgTipo">
      <option value="restaurante" ${ehLoja() ? '' : 'selected'}>Restaurante</option>
      <option value="loja" ${ehLoja() ? 'selected' : ''}>Loja de diversos</option>
    </select></div>
    <div class="campo"><label>Zonas de entrega (uma por linha: Zona: valor)</label><textarea id="cfgZonas" rows="3" placeholder="Talatona: 1500">${esc(zonasLoja().map(z => z.nome + ': ' + z.valor).join('\n'))}</textarea></div>
    <button class="botao-cheio" onclick="guardarConfig()"><span>Guardar dados</span></button>
  </div>
  <div class="adm-bloco">
    <h3>Clube e cashback</h3>
    <div class="adm-form">
      <input id="pctCashback" type="number" min="0" max="50" step="1" value="${fidCfg().cashback}" style="width:90px"> <span style="font-size:12px;color:var(--suave)">% de cashback (0–50)</span>
      <label style="display:flex;align-items:center;gap:6px;font-size:12px"><input type="checkbox" id="desafioAtivo" ${fidCfg().desafio ? 'checked' : ''}> Desafio 10 pedidos em 15 dias</label>
      <button class="painel-acao" onclick="guardarFidelidade()">Guardar</button>
    </div>
    <p class="dica" style="margin-top:8px">Cada loja escolhe a percentagem de cashback (0–50%); por omissão são 5% para todas. Cashback em Kz na carteira do cliente (não expira, só vale nesta loja). O desafio dá um prémio grátis a cada 10 pedidos em 15 dias.</p>
  </div>
  ${sessao.papel === 'admin' ? `<div class="adm-bloco">
    <h3>Mais</h3>
    <div class="adm-form">
      <button class="painel-acao" onclick="abrirAdminAba('clube')">Clube dos clientes</button>
      <button class="painel-acao" onclick="abrirAdminAba('stats')">Estatísticas</button>
      <button class="painel-acao" onclick="abrirAdminAba('stock')">Stock</button>
    </div>
  </div>` : ''}
  ${ehLoja() ? '' : `<div class="adm-bloco">
    <h3>QR das mesas</h3>
    <p class="dica">Gera um QR por mesa: o cliente lê o código e o pedido já vem com o número da mesa.</p>
    <div class="adm-form">
      <input id="qrMesasN" type="number" min="1" max="40" value="8" placeholder="Nº de mesas" inputmode="numeric">
      <button class="painel-acao" onclick="gerarQRMesas()">Gerar QRs</button>
      <button class="adm-add-foto" onclick="imprimirQRMesas()">Imprimir</button>
    </div>
    <div id="qrMesas" class="qr-mesas">${qrMesasHTML}</div>
  </div>`}
  <div class="adm-bloco">
    <h3>A minha conta</h3>
    <p class="dica">Sessão: ${esc(sessao ? sessao.email : '—')}</p>
    <div class="adm-form">
      <input id="novaMinhaSenha" type="password" placeholder="Nova senha (mín. 6)">
      <button class="painel-acao" onclick="alterarSenha()">Mudar senha</button>
    </div>
  </div>
  <div class="adm-bloco">
    <h3>Servidor e notificações</h3>
    ${typeof SYNC === 'undefined' ? '<p class="dica">Sincronização indisponível.</p>' : SYNC.ligado()
      ? `<p class="dica">Ligado · menu, pedidos e equipa partilhados entre dispositivos.</p>
         <button class="botao-contorno" onclick="SYNC.puxarTudo()">Atualizar dados</button>
         <button class="botao-contorno" style="margin-top:8px" onclick="SYNC.descarregarBackup().then(() => toast('Backup descarregado')).catch(e => toast(e.message))">Descarregar backup</button>
         <button class="botao-contorno" style="margin-top:8px" onclick="desligarServidor()">Desligar servidor</button>
         ${typeof Notification === 'undefined' ? '' : Notification.permission === 'granted'
           ? '<p class="dica" style="margin-top:8px">Notificações de pedidos ativas.</p>'
           : '<button class="botao-contorno" style="margin-top:8px" onclick="ativarNotificacoes()">Ativar notificações de pedidos</button>'}`
      : `<p class="dica">Liga o painel ao servidor para partilhar os dados.</p>
         <div class="campo"><label>Chave de administração</label><input id="chaveServidor" type="password" placeholder="ADMIN_PASSWORD"></div>
         <button class="botao-cheio" onclick="ligarServidor()"><span>Ligar ao servidor</span></button>`}
  </div>`;
}
function guardarConfig(){
  TENANTE.marca = ($('cfgMarca').value || '').trim() || TENANTE.marca;  TENANTE.sub = ($('cfgSub').value || '').trim() || TENANTE.sub;
  TENANTE.nome = ($('cfgNome').value || '').trim() || TENANTE.nome;
  let wa = ($('cfgWhats').value || '').replace(/\D/g, '');
  if (wa && !/^244/.test(wa)) wa = '244' + wa;
  TENANTE.whatsapp = wa || TENANTE.whatsapp;
  TENANTE.taxaEntrega = Math.max(0, Math.round(+($('cfgTaxa').value || 0)));
  TENANTE.entregas = !!($('cfgEntregas') && $('cfgEntregas').checked);
  TENANTE.horario = {
    abre: $('cfgAbre').value || '11:30',
    fecha: $('cfgFecha').value || '22:00',
    dias: [...document.querySelectorAll('.cfgDia')].filter(i => i.checked).map(i => +i.value),
  };
  TENANTE.feriados = ($('cfgFeriados').value || '').split(/[\s,;]+/).map(x => x.trim()).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).slice(0, 60);
  TENANTE.tipo = ($('cfgTipo') && $('cfgTipo').value === 'loja') ? 'loja' : 'restaurante';
  TENANTE.zonas = (($('cfgZonas') && $('cfgZonas').value) || '').split('\n').map(l => {
    const m = /^(.+?):\s*([\d\s.,]+)$/.exec(l.trim());
    if (!m) return null;
    const nome = m[1].trim();
    const valor = parseInt(m[2].replace(/\D/g, ''), 10);
    return nome && Number.isFinite(valor) ? { nome, valor } : null;
  }).filter(Boolean).slice(0, 20);
  TENANTE.endereco = ($('cfgEndereco').value || '').trim() || TENANTE.endereco;
  TENANTE.cidade = ($('cfgCidade').value || '').trim() || TENANTE.cidade;
  CONFIG.nome = TENANTE.nome;
  CONFIG.whatsapp = TENANTE.whatsapp;
  guardarTenant();
  aplicarTipo(); renderCategorias(); renderMenu();
  aplicarMarca(); renderAdmin(); toast('Dados guardados');
}

function alterarSenha(){
  const s = ($('novaMinhaSenha').value || '');
  if (s.length < 6){ toast('A senha precisa de 6 caracteres'); return; }
  const m = sessao && equipa.find(e => e.email === sessao.email);
  if (!m){ toast('Entra com a tua conta para mudar a senha'); return; }
  m.senha = s;
  guardarEquipa(); renderAdmin(); toast('Senha atualizada');
}

/* ---------- marketing da loja ---------- */
const kz0 = n => Math.round(n).toLocaleString('pt-AO').replace(/\u00A0/g, ' ') + ' Kz';
const dataCurta = ts => ts ? new Date(ts).toLocaleDateString('pt-AO', { day:'2-digit', month:'short', year:'numeric' }) : '—';
const waTexto = () => '+244 ' + String(PLATAFORMA.whatsapp).slice(3).replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
const alcance = dias => Math.round(dias * MARKETING.alcancePorDia);
const emDezembro = () => new Date().getMonth() === 11;
const precoWhatsapp = () => emDezembro() ? Math.round(MARKETING.whatsapp * (1 - MARKETING.whatsappPromo)) : MARKETING.whatsapp;
const rotuloPlano = p => p.plano === 'trimestral' ? 'Plano trimestral' : p.plano === 'whatsapp' ? 'Agente WhatsApp' : (p.diasExtra || 0) + ' dia(s)';
let lojasPedidas = false;

const waNumero = t => { const d = String(t || '').replace(/\D/g, ''); if (!d) return ''; return d.startsWith('244') ? d : '244' + d.replace(/^0+/, ''); };
function mensagemConvite({ nome, email, senha, loja, url }) {
  return `Olá${nome ? ' ' + nome : ''}! A tua conta do ${loja} está pronta.\n\nEntra em: ${url}\nEmail: ${email}\nSenha temporária: ${senha}\n\nDepois de entrares podes mudar a senha em Definições. Qualquer dúvida, fala connosco.`;
}
function conviteHTML() {
  if (!convitePendente) return '';
  const c = convitePendente;
  const wa = c.wa
    ? `https://wa.me/${c.wa}?text=${encodeURIComponent(c.mensagem)}`
    : `https://wa.me/?text=${encodeURIComponent(c.mensagem)}`;
  return `<div class="adm-bloco">
    <h3>Convite pronto</h3>
    <p class="dica">Envia as credenciais por WhatsApp. A senha temporária só aparece aqui uma vez.</p>
    <div class="mk-iban" style="white-space:pre-wrap">${esc(c.mensagem)}</div>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <a class="painel-acao" style="text-decoration:none" href="${wa}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
      <button class="adm-add-foto" onclick="convitePendente=null;renderAdmin()">Fechar</button>
    </div>
  </div>`;
}

function marketingHTML(){
  if (subscricaoCache === null && window.SYNC && SYNC.ligado()){
    SYNC.carregarSubscricao()
      .then(s => { subscricaoCache = s; if (abaAdmin === 'marketing') renderAdmin(); })
      .catch(e => toast(e.message));
  }
  const s = subscricaoCache || { ativa:false, fim:0, patrocinioDias:0, agenteAtivo:false, agenteFim:0, pagamentos:[] };
  const pendentes = (s.pagamentos || []).filter(p => p.estado === 'pendente');
  const pagos = (s.pagamentos || []).filter(p => p.estado === 'pago');
  const alcancePlano = alcance(MARKETING.patrocinioIncluido);
  const linhas = [
    { rot:'1 dia', valor:kz0(MARKETING.diaExtra), pessoas:alcance(1) },
    { rot:`${MARKETING.patrocinioIncluido} dias (incluído)`, valor:'no plano', pessoas:alcancePlano },
    { rot:'8 dias', valor:kz0(8 * MARKETING.diaExtra), pessoas:alcance(8) },
    { rot:'12 dias', valor:kz0(12 * MARKETING.diaExtra), pessoas:alcance(12) },
  ];
  return `
    <div class="mk-hero">
      <span class="mk-estado ${s.ativa ? 'on' : 'off'}">${s.ativa ? 'Plano ativo' : 'Sem plano ativo'}</span>
      <h3>Marketing &amp; patrocínio</h3>
      <p>Plano trimestral de ${kz0(MARKETING.plano)} com ${MARKETING.patrocinioIncluido} dias de link patrocinado incluídos. Dias extra a ${kz0(MARKETING.diaExtra)}/dia.</p>
      <div class="mk-numeros">
        <div><b>${s.ativa ? dataCurta(s.fim) : '—'}</b><span>Válido até</span></div>
        <div><b>${s.patrocinioDias || 0}</b><span>Dias de patrocínio</span></div>
        <div><b>${pagos.length}</b><span>Pagamentos</span></div>
      </div>
      <div class="mk-barra" style="margin-top:14px"><i style="width:${s.ativa ? 100 : 8}%"></i></div>
    </div>

    <div class="mk-planos">
      <div class="mk-plano destaque">
        <span class="rot">Plano trimestral</span>
        <div class="preco">${kz0(MARKETING.plano)} <small>/ ${MARKETING.diasPlano} dias</small></div>
        <ul>
          <li>${MARKETING.patrocinioIncluido} dias de link patrocinado</li>
          <li>~${alcancePlano.toLocaleString('pt-AO')} pessoas alcançadas</li>
          <li>Flyer + marketing pago e orgânico</li>
          <li>Destaque no app durante o período</li>
        </ul>
        <button onclick="pedirPagamento('trimestral', 0)">Pedir este plano</button>
      </div>
      <div class="mk-plano">
        <span class="rot">Dia extra</span>
        <div class="preco">${kz0(MARKETING.diaExtra)} <small>/ dia</small></div>
        <ul>
          <li>+1 dia de patrocínio</li>
          <li>~${MARKETING.alcancePorDia.toLocaleString('pt-AO')} pessoas por dia</li>
          <li>Com o plano ou avulso</li>
        </ul>
        <button onclick="pedirPagamento('extra', 1)">Comprar 1 dia</button>
      </div>
      <div class="mk-plano" style="grid-column:1/-1;border-color:rgba(37,211,102,.4);background:linear-gradient(160deg,rgba(37,211,102,.10),var(--cartao) 62%)">
        <span class="rot" style="color:#7BE0A4">Agente de WhatsApp</span>
        <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
          <div class="preco">${emDezembro() ? `<s style="opacity:.45;font-size:15px">${kz0(MARKETING.whatsapp)}</s> ` : ''}${kz0(precoWhatsapp())} <small>/ mês</small></div>
          ${emDezembro() ? `<span style="font-size:9.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:99px;background:rgba(224,82,82,.14);color:#F3B4B4">Promo de Dezembro -50%</span>` : ''}
        </div>
        ${s.agenteAtivo ? `<p class="dica">Ativo até ${dataCurta(s.agenteFim)}</p>` : ''}
        <ul>
          <li>Atende e responde aos clientes 24 horas por dia</li>
          <li>Envia o menu, preços e promoções</li>
          <li>Recebe pedidos e regista-os no painel</li>
          <li>Confirma pagamentos e atualiza o estado do pedido</li>
          <li>Fala português de Angola, no tom do teu restaurante</li>
        </ul>
        <p class="mk-nota" style="margin-bottom:10px"><b style="color:var(--creme)">Vantagens:</b> nunca perdes uma mensagem, respondes na hora, vendes fora de horas e reduzes o trabalho manual no atendimento. O agente aprende o teu menu e as tuas regras.</p>
        <p class="mk-nota" style="margin-bottom:10px">Mensal, sem fidelização · podes cancelar quando quiseres.</p>
        <button onclick="pedirPagamento('whatsapp', 0)" style="background:#25D366;color:#0B1F12">Pedir Agente de WhatsApp</button>
      </div>
    </div>

    <div class="adm-bloco">
      <h3>Estimativa de alcance</h3>
      <p class="dica" style="margin-bottom:8px">Estimativa de ${MARKETING.alcancePorDia.toLocaleString('pt-AO')} pessoas por dia de patrocínio. O alcance real varia com a campanha no Facebook/Instagram.</p>
      <table class="mk-tabela">
        <tr><th>Dias</th><th>Valor</th><th>Alcance estimado</th></tr>
        ${linhas.map(l => `<tr><td><b>${l.rot}</b></td><td>${l.valor}</td><td>~${l.pessoas.toLocaleString('pt-AO')}</td></tr>`).join('')}
      </table>
    </div>

    <div class="adm-bloco">
      <h3>Como pagar</h3>
      <p class="mk-nota">Pede o plano, faz o pagamento por Multicaixa Express ou transferência e envia o comprovativo por WhatsApp. O patrocínio é ativado quando o CompraAqui confirmar o pagamento.</p>
      <div class="mk-iban">Transferência: <b>${PLATAFORMA.iban}</b> · ${PLATAFORMA.banco} · ${PLATAFORMA.titular}<br>Multicaixa Express / WhatsApp: <b>${waTexto()}</b><br>Fazemos tudo: <b>flyer, marketing pago e orgânico</b> (Facebook e Instagram do CompraAqui) + link patrocinado no app.</div>
      ${pendentes.length ? `<p class="dica" style="margin-top:10px">A aguardar confirmação:</p>${pendentes.map(p => `<div class="mk-pag"><span><b>${esc(rotuloPlano(p))}</b> · ${kz0(p.valor)}<br><small>Ref. ${esc(p.id)}</small></span><span class="pill">Pendente</span></div>`).join('')}` : ''}
    </div>

    <div class="adm-bloco">
      <h3>Pagamentos</h3>
      ${(s.pagamentos || []).length ? (s.pagamentos || []).slice().reverse().map(p => `<div class="mk-pag"><span>${new Date(p.data).toLocaleDateString('pt-AO')} · ${esc(rotuloPlano(p))} · <b>${kz0(p.valor)}</b></span><span class="pill ${p.estado === 'pago' ? 'pago' : p.estado === 'recusado' ? 'recusado' : ''}">${esc(p.estado)}</span></div>`).join('') : '<p class="dica">Sem pagamentos.</p>'}
    </div>`;
}

function pedirPagamento(plano, diasExtra){
  if (!window.SYNC || !SYNC.ligado()){ toast('Liga o servidor primeiro'); return; }
  SYNC.pedirPagamento({ plano, diasExtra })
    .then(j => { subscricaoCache = j.subscricao; renderAdmin(); toast('Pedido criado · Ref. ' + j.pagamento.id); })
    .catch(e => toast('Não criou: ' + e.message));
}

/* ---------- lojas (plataforma) ---------- */
function lojasHTML(){
  if (!lojasPedidas && lojasCache === null && window.SYNC && SYNC.ligado()){
    lojasPedidas = true;
    SYNC.carregarLojas()
      .then(j => { lojasCache = j.lojas; resumoLojas = j.resumo; lojasPedidas = false; if (abaAdmin === 'lojas') renderAdmin(); })
      .catch(e => { lojasPedidas = false; toast(e.message); });
  }
  const lojas = lojasCache || [];
  const resumo = resumoLojas || { lojas: lojas.length, ativas: 0, receitaTotal: 0, receitaMes: 0, pendentes: 0 };
  const ativas = lojas.filter(l => l.subscricao && l.subscricao.ativa).length;
  const ranking = lojas.map(l => {
    const s = l.subscricao || {};
    const valor = (s.pagamentos || []).filter(p => p.estado === 'pago').reduce((t, p) => t + (p.valor || 0), 0);
    return { id: l.id, marca: (l.dados && (l.dados.marca || l.dados.nome)) || l.id, valor, ativa: !!s.ativa };
  }).filter(x => x.valor > 0).sort((a, b) => b.valor - a.valor).slice(0, 5);
  const pendentes = lojas.flatMap(l => ((l.subscricao && l.subscricao.pagamentos) || [])
    .filter(p => p.estado === 'pendente')
    .map(p => ({ ...p, loja: l.id, marca: (l.dados && (l.dados.marca || l.dados.nome)) || l.id })));
  return `
    ${conviteHTML()}
    <div class="adm-hero">
      <span class="rot">Receita da plataforma</span>
      <div class="num">${kz0(resumo.receitaTotal)} <small>total acumulado</small></div>
      <div class="sub">
        <div><b>${kz0(resumo.receitaMes)}</b>Este mês</div>
        <div><b>${ativas}/${lojas.length}</b>Lojas com plano</div>
        <div><b>${resumo.pendentes}</b>Por confirmar</div>
      </div>
    </div>
    ${pendentes.length ? `<div class="adm-bloco">
      <h3>Pagamentos por confirmar <span class="adm-contagem">${pendentes.length}</span></h3>
      ${pendentes.map(p => `<div class="mk-pag">
        <span><b>${esc(p.marca)}</b> · ${esc(rotuloPlano(p))} · ${kz0(p.valor)}<br><small>Ref. ${esc(p.id)} · ${esc(p.loja)}</small></span>
        <span style="display:flex;gap:6px">
          <button class="painel-acao" onclick="confirmarPagamentoUI(${jsAttr(p.loja)},${jsAttr(p.id)},'pago')">Confirmar</button>
          <button class="painel-acao apagar" onclick="confirmarPagamentoUI(${jsAttr(p.loja)},${jsAttr(p.id)},'recusado')">Recusar</button>
        </span>
      </div>`).join('')}
    </div>` : ''}
    ${ranking.length ? `<div class="adm-bloco">
      <h3>Top lojas por receita</h3>
      ${ranking.map((x, i) => `<div class="linha-top"><span>${i + 1}. ${esc(x.marca)} ${x.ativa ? '<span class="pill-plano">ativo</span>' : '<span class="pill-plano off">sem plano</span>'}</span><b>${kz0(x.valor)}</b></div>`).join('')}
    </div>` : ''}
    <div class="adm-bloco">
      <h3>Lojas <span class="adm-contagem">${lojas.length}</span></h3>
      ${lojas.length ? lojas.map(l => {
        const s = l.subscricao || {};
        const marca = (l.dados && (l.dados.marca || l.dados.nome)) || l.id;
        return `<div class="loja-card">
          <span class="loja-logo">${esc(String(marca).slice(0,1).toUpperCase())}</span>
          <div class="loja-info">
            <b>${esc(marca)} <span class="pill-plano ${s.ativa ? '' : 'off'}">${s.ativa ? 'Plano ativo' : 'Sem plano'}</span>${s.agenteAtivo ? ' <span class="pill-plano wa">WhatsApp</span>' : ''} <span class="pill-plano off">${l.dados && l.dados.tipo === 'loja' ? 'Loja' : 'Restaurante'}</span></b>
            <small>/${esc(l.id)} · ${s.ativa ? 'válido até ' + dataCurta(s.fim) : 'sem plano'} · ${s.patrocinioDias || 0} dias de patrocínio${s.agenteAtivo ? ' · agente até ' + dataCurta(s.agenteFim) : ''}</small>
          </div>
          <div class="loja-acoes">
            <button class="adm-add-foto" onclick="ativarPlanoUI(${jsAttr(l.id)},'trimestral')">+ Trimestral</button>
            <button class="adm-add-foto" onclick="ativarPlanoUI(${jsAttr(l.id)},'whatsapp')">+ WhatsApp</button>
            <button class="painel-acao" onclick="entrarNaLoja(${jsAttr(l.id)})">Entrar</button>
          </div>
        </div>`;
      }).join('') : `<div class="vazio-prof">${window.SYNC && SYNC.ligado() ? 'Sem lojas ainda. Cria a primeira em baixo.' : 'Liga o servidor (Definições) para gerir lojas.'}</div>`}
    </div>
    ${errosHTML()}
    <details class="adm-bloco">
      <summary><h3 style="margin:0">+ Criar nova loja</h3></summary>
      <div style="margin-top:12px">
        <p class="adm-secao" style="margin:0 0 8px">Dados da loja</p>
        <div class="adm-form">
          <input id="novaLojaId" placeholder="identificador (ex.: burger-luanda)">
          <input id="novaLojaNome" placeholder="Nome do restaurante/loja">
          <select id="novaLojaTipo">
            <option value="restaurante">Restaurante</option>
            <option value="loja">Loja de diversos</option>
          </select>
          <input id="novaLojaMarca" placeholder="Marca (ex.: BURGER)">
          <input id="novaLojaWhats" placeholder="WhatsApp da loja (9XX XXX XXX)" inputmode="tel">
          <input id="novaLojaEndereco" placeholder="Endereço">
          <input id="novaLojaCidade" placeholder="Cidade">
          <input id="novaLojaTaxa" type="number" min="0" placeholder="Taxa de entrega (Kz)" inputmode="numeric">
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--suave);min-width:130px"><input type="checkbox" id="novaLojaEntregas" checked> Faz entregas</label>
        </div>
        <p class="adm-secao" style="margin:16px 0 8px">Conta do dono</p>
        <div class="adm-form">
          <input id="novaLojaDonoNome" placeholder="Nome do dono">
          <input id="novaLojaDonoEmail" placeholder="email do dono" inputmode="email">
          <input id="novaLojaDonoWhats" placeholder="WhatsApp do dono (opcional)" inputmode="tel">
          <input id="novaLojaDonoSenha" type="password" placeholder="Senha inicial">
          <button class="painel-acao" onclick="criarLojaUI()">Criar loja</button>
        </div>
        <p class="dica" style="margin-top:8px">A loja fica em /identificador. O dono entra com o email e a senha em ${esc(location.origin)}/identificador e é obrigado a mudar a senha.</p>
      </div>
    </details>`;
}

function criarLojaUI(){
  if (!window.SYNC || !SYNC.ligado()){ toast('Liga o servidor primeiro'); return; }
  const id = ($('novaLojaId').value || '').trim().toLowerCase();
  const nome = ($('novaLojaNome').value || '').trim();
  if (!id || !nome){ toast('Preenche o identificador e o nome'); return; }
  const dono = {
    nome: ($('novaLojaDonoNome').value || '').trim(),
    email: ($('novaLojaDonoEmail').value || '').trim().toLowerCase(),
    senha: ($('novaLojaDonoSenha').value || ''),
    whatsapp: ($('novaLojaDonoWhats').value || '').trim(),
  };
  SYNC.criarLoja({
    id,
    dados: {
      marca: ($('novaLojaMarca').value || '').trim() || nome.toUpperCase(),
      tipo: ($('novaLojaTipo') && $('novaLojaTipo').value) || 'restaurante',
      sub: (($('novaLojaTipo') && $('novaLojaTipo').value) === 'loja') ? 'Loja de diversos' : 'Restaurante',
      nome,
      whatsapp: ($('novaLojaWhats').value || '').replace(/\D/g, ''),
      endereco: ($('novaLojaEndereco').value || '').trim(),
      cidade: ($('novaLojaCidade').value || '').trim(),
      taxaEntrega: Math.max(0, Math.round(+($('novaLojaTaxa').value || 0))),
      entregas: !!($('novaLojaEntregas') && $('novaLojaEntregas').checked),
    },
    dono: { nome: dono.nome, email: dono.email, senha: dono.senha },
  })
    .then(j => {
      lojasCache = null;
      if (dono.email && dono.senha) {
        convitePendente = {
          wa: waNumero(dono.whatsapp),
          mensagem: mensagemConvite({ nome: dono.nome, email: dono.email, senha: dono.senha, loja: nome, url: location.origin + '/' + j.loja.id }),
        };
      }
      renderAdmin();
      toast('Loja criada: /' + j.loja.id);
    })
    .catch(e => toast('Não criou: ' + e.message));
}

function confirmarPagamentoUI(tenant, pagamentoId, estado){
  if (!window.SYNC || !SYNC.ligado()){ toast('Liga o servidor primeiro'); return; }
  SYNC.confirmarPagamento(tenant, pagamentoId, estado)
    .then(() => { lojasCache = null; subscricaoCache = null; renderAdmin(); toast(estado === 'pago' ? 'Pagamento confirmado' : 'Pagamento recusado'); })
    .catch(e => toast('Falhou: ' + e.message));
}
function ativarPlanoUI(tenant, tipo){
  if (!window.SYNC || !SYNC.ligado()){ toast('Liga o servidor primeiro'); return; }
  SYNC.ativarPlano(tenant, tipo)
    .then(() => { lojasCache = null; subscricaoCache = null; renderAdmin(); toast('Plano ativado'); })
    .catch(e => toast('Falhou: ' + e.message));
}

/* ---------- navegação ---------- */
/* ---------- rodapé conforme o utilizador ---------- */
const NAV_ICONES = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/></svg>',
  pedidos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l1 5H5l1-5z"/><path d="M5 8v12h14V8"/><path d="M9 12h6"/></svg>',
  clube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 8.7l5.4-.8z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>',
  marketing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M14 8a4 4 0 0 1 0 8"/><path d="M17 5a8 8 0 0 1 0 14"/></svg>',
  equipa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 5.5a3 3 0 0 1 0 5.8"/><path d="M17.5 15.2c2 .6 3.5 2.3 3.5 4.8"/></svg>',
  config: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
};
function ecraAtivo(){ const e = document.querySelector('.ecra.ativo'); return e ? e.id : 'ecraMenu'; }
function abrirAdminAba(aba){ abaAdmin = aba; mudarEcra('ecraAdmin'); }
function renderNav(){
  const nav = $('navPrincipal');
  if (!nav) return;
  let itens;
  if (sessao){
    /* Dono do restaurante: Menu, Pedidos e Marketing. */
    const nPend = (typeof pedidos !== 'undefined' ? pedidos.filter(p => !p.pago).length : 0);
    itens = [
      { rot:'Menu', icone:'menu', acao:"mudarEcra('ecraMenu')", ativo: ecraAtivo() === 'ecraMenu' },
      { rot:'Pedidos', icone:'pedidos', acao:"abrirAdminAba('pedidos')", ativo: ecraAtivo() === 'ecraAdmin' && abaAdmin === 'pedidos', badge: nPend },
      { rot:'Marketing', icone:'marketing', acao:"abrirAdminAba('marketing')", ativo: ecraAtivo() === 'ecraAdmin' && abaAdmin === 'marketing' },
      { rot:'Equipa', icone:'equipa', acao:"abrirAdminAba('equipa')", ativo: ecraAtivo() === 'ecraAdmin' && abaAdmin === 'equipa' },
      { rot:'Definições', icone:'config', acao:"abrirAdminAba('config')", ativo: ecraAtivo() === 'ecraAdmin' && abaAdmin === 'config' },
    ];
    if (sessao.papel === 'cozinha') itens = itens.slice(0, 2);
  } else {
    itens = [
      { rot: ehLoja() ? 'Catálogo' : 'Menu', icone:'menu', acao:"mudarEcra('ecraMenu')", ativo: ecraAtivo() === 'ecraMenu' },
      { rot: ehLoja() ? 'Encomendas' : 'Pedidos', icone:'pedidos', acao:"mudarEcra('ecraPedidos')", ativo: ecraAtivo() === 'ecraPedidos' },
      { rot:'Clube', icone:'clube', acao:"mudarEcra('ecraClube')", ativo: ecraAtivo() === 'ecraClube' },
      { rot:'Info', icone:'info', acao:"mudarEcra('ecraInfo')", ativo: ecraAtivo() === 'ecraInfo' },
    ];
  }
  nav.innerHTML = itens.map(it => `<button class="${it.ativo ? 'ativo' : ''}" onclick="${it.acao}">${NAV_ICONES[it.icone]}${it.rot}${it.badge ? `<span class="nbadge">${it.badge}</span>` : ''}</button>`).join('');
}

function mudarEcra(id){
  document.querySelectorAll('.ecra').forEach(e => e.classList.toggle('ativo', e.id === id));
  try { sessionStorage.setItem(K('ecra'), id); } catch (e) {}
  window.scrollTo({ top:0, behavior:'smooth' });
  if (id === 'ecraPedidos') renderPedidos();
  if (id === 'ecraClube') renderClube();
  if (id === 'ecraAdmin') { renderAdmin(); if (window.SYNC && SYNC.ligado()) SYNC.carregarAtividade(); }
  renderNav();
  posicionarCarrinhoFlutuante();
}
function abrirFolha(id){ $('veu').classList.add('ativo'); $(id).classList.add('ativa'); document.body.style.overflow = 'hidden'; setTimeout(() => { const f = $(id).querySelector('.fechar'); if (f) f.focus(); }, 80); }
function fecharTudo(){
  $('veu').classList.remove('ativo');
  document.querySelectorAll('.folha').forEach(f => f.classList.remove('ativa'));
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharTudo(); });

/* ---------- arranque ---------- */
/* Adapta a interface ao tipo de negócio: restaurante ou loja. */
function aplicarTipo(){
  document.body.classList.toggle('tipo-loja', ehLoja());
  if (!ehLoja()) return;
  const q = (sel, t) => { const el = document.querySelector(sel); if (el) el.textContent = t; };
  const cta = document.querySelector('.hero-cta');
  q('.hero-kicker', 'Loja de diversos');
  q('.hero h1', 'Tudo o que precisas, num só lugar.');
  q('.hero p', 'Casa, tecnologia, moda e beleza. Encomenda hoje e recebe em casa.');
  if (cta) cta.childNodes[0].textContent = 'Ver catálogo ';
  const p1 = document.querySelector('.hero-pontos > div:nth-child(1)');
  if (p1) p1.innerHTML = '<b>24–48h</b>Envio em Luanda';
  const h2 = document.querySelector('#menu-inicio h2');
  if (h2) h2.textContent = 'O nosso catálogo';
  const busca = document.getElementById('busca');
  if (busca) busca.placeholder = 'Procurar na loja…';
}
function aplicarMarca(){
  document.title = TENANTE.marca + ' · ' + TENANTE.sub;
  /* SEO e partilha (WhatsApp/redes): título, descrição e imagem por loja. */
  const meta = (nome, cont) => {
    const seletor = `meta[name="${nome}"], meta[property="${nome}"]`;
    let el = document.querySelector(seletor);
    if (!el){ el = document.createElement('meta'); el.setAttribute(nome.startsWith('og:') ? 'property' : 'name', nome); document.head.appendChild(el); }
    el.setAttribute('content', cont);
  };
  meta('description', `${TENANTE.nome} · menu digital, encomendas e clube de fidelidade${TENANTE.cidade ? ' em ' + TENANTE.cidade : ''}.`);
  meta('og:title', document.title);
  meta('og:description', `Pede no ${TENANTE.nome}: menu, entrega ou recolha e clube de fidelidade.`);
  meta('og:type', 'website');
  meta('og:site_name', 'CompraAqui');
  const capa = resolverFoto(TENANTE.capa);
  if (capa) meta('og:image', /^https?:/.test(capa) ? capa : location.origin + capa);
  const set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
  set('marcaNome', TENANTE.marca);
  set('marcaSub', TENANTE.sub);
  set('infoNome', TENANTE.nome);
  set('infoEndereco', TENANTE.nome + ' · ' + TENANTE.endereco);
  set('infoWhats', '+244 ' + TENANTE.whatsapp.slice(3).replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3'));
  set('infoMorada', TENANTE.endereco);
  set('infoCidade', TENANTE.cidade);
  const img = document.getElementById('marcaLojaImg');
  const ini = document.getElementById('marcaInicial');
  if (img && ini){
    const logoSeguro = resolverFoto(TENANTE.logo);
    if (logoSeguro){ img.src = logoSeguro; img.hidden = false; ini.hidden = true; }
    else { img.hidden = true; ini.hidden = false; ini.textContent = (TENANTE.marca || '?').slice(0, 1).toUpperCase(); }
  }
  const marca = document.querySelector('.logo-wrap');
  if (marca) marca.setAttribute('aria-label', TENANTE.nome || 'Logotipo');
  aplicarTema();
  aplicarCapa();
}
function aplicarCapa(){
  const el = $('heroCard');
  if (!el) return;
  const img = resolverFoto(TENANTE.capa || FOTOS.hero);
  el.style.backgroundImage = img ? `linear-gradient(160deg, rgba(36,29,21,.55), rgba(23,18,9,.82)), url(${img})` : '';
}
function aplicarTema(){
  const c = TENANTE.cor;
  const raiz = document.documentElement.style;
  if (!c){ raiz.removeProperty('--ouro'); raiz.removeProperty('--ouro-2'); raiz.removeProperty('--terra'); return; }
  const s = Math.round(Math.min(1, Math.max(.45, c.s)) * 100);
  raiz.setProperty('--ouro', `hsl(${c.h} ${s}% 62%)`);
  raiz.setProperty('--ouro-2', `hsl(${c.h} ${Math.min(100, s + 8)}% 78%)`);
  raiz.setProperty('--terra', `hsl(${(c.h + 18) % 360} ${s}% 48%)`);
}
function guardarTenant(){
  const c = {};
  ['marca','sub','nome','whatsapp','endereco','cidade','logo','capa','cor','fidelidade','taxaEntrega','entregas','horario','feriados','tipo','zonas'].forEach(k => { if (TENANTE[k] !== undefined) c[k] = TENANTE[k]; });
  localStorage.setItem(TENANTE.id + '_cfg', JSON.stringify(c));
  if (window.SYNC) SYNC.tenantGuardado(c);
}
function corDominante(dados){
  const baldes = {};
  for (let i = 0; i < dados.length; i += 4){
    const r = dados[i], g = dados[i+1], b = dados[i+2], a = dados[i+3];
    if (a < 140) continue;
    const mx = Math.max(r,g,b), mn = Math.min(r,g,b);
    const l = (mx + mn) / 510;
    const s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
    if (l < .12 || l > .93 || s < .28) continue;
    const d = mx - mn;
    let h;
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    const chave = Math.round(h / 15) % 24;
    const balde = baldes[chave] = baldes[chave] || { n:0, r:0, g:0, b:0, h };
    balde.n++; balde.r += r; balde.g += g; balde.b += b;
  }
  const melhor = Object.values(baldes).sort((a, b) => b.n - a.n)[0];
  if (!melhor) return null;
  const r = melhor.r / melhor.n, g = melhor.g / melhor.n, b = melhor.b / melhor.n;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const s = mx === mn ? .5 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
  return { h: melhor.h, s };
}
function lerLogo(file){
  if (!file) return;
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const max = 256;
    const esc = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * esc);
    c.height = Math.round(img.height * esc);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const cor = corDominante(ctx.getImageData(0, 0, c.width, c.height).data);
    TENANTE.logo = c.toDataURL('image/png');
    if (cor) TENANTE.cor = cor;
    URL.revokeObjectURL(url);
    guardarTenant(); aplicarMarca(); renderAdmin();
    toast(cor ? 'Tema atualizado a partir do logo' : 'Logo adicionado');
  };
  img.src = url;
}
function reporTema(){
  TENANTE.cor = null;
  guardarTenant(); aplicarTema(); renderAdmin();
}
aplicarTipo();
aplicarMarca();
const conviteUrl = new URLSearchParams(location.search).get('convite');
const emailConvite = new URLSearchParams(location.search).get('email') || '';
if (conviteUrl && !sessao){
  const membro = equipa.find(e => (e.convite || '').toUpperCase() === conviteUrl.toUpperCase());
  if (membro){
    sessao = { email: membro.email, nome: membro.nome || membro.email, papel: membro.papel || 'admin' };
    guardarSessao();
  }
}
(function splash(){
  const el = document.getElementById('splash');
  if (!el) return;
  let anim = null;
  try {
    if (window.lottie && typeof BURGER_ANIM !== 'undefined'){
      anim = lottie.loadAnimation({ container: document.getElementById('splashAnim'), renderer:'svg', loop:true, autoplay:true, animationData: BURGER_ANIM, rendererSettings:{ preserveAspectRatio:'xMidYMid slice' } });
      anim.setSpeed(1.15);
    }
  } catch(e){ /* o splash continua sem a animação */ }
  const sair = () => {
    el.classList.add('sai');
    setTimeout(() => { el.remove(); try { if (anim) anim.destroy(); } catch(e){} }, 700);
  };
  el.addEventListener('click', sair);
  setTimeout(sair, 3400);
})();
/* Carrinho flutuante: acompanha o scroll para finalizar sem voltar ao topo */
function posicionarCarrinhoFlutuante(){
  const el = $('carrinhoFlutuante');
  if (!el) return;
  const temItens = typeof carrinho !== 'undefined' && carrinho.length > 0;
  const noAdmin = document.getElementById('ecraAdmin')?.classList.contains('ativo');
  el.classList.toggle('ativo', window.scrollY > 90 && temItens && !noAdmin);
}
window.addEventListener('scroll', posicionarCarrinhoFlutuante, { passive: true });

renderCategorias(); renderMenu(); atualizarBadge(); estadoLoja(); atualizarInfoLoja(); carregarAvaliacoesPublicas(); renderNav(); posicionarCarrinhoFlutuante();
setInterval(estadoLoja, 60000);
/* Ao atualizar a página, volta ao ecrã onde o utilizador estava. */
try {
  const ecraGuardado = sessionStorage.getItem(K('ecra'));
  if (ecraGuardado && ecraGuardado !== 'ecraMenu' && document.getElementById(ecraGuardado)) mudarEcra(ecraGuardado);
} catch (e) {}

/* ---------- monitorização de erros (máx. 3 por sessão) ---------- */
let errosEnviados = 0;
function reportarErro(mensagem, pilha){
  if (errosEnviados >= 3 || location.protocol === 'file:') return;
  errosEnviados++;
  try {
    fetch('/api/erros', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ mensagem: String(mensagem || 'Erro'), pilha: String(pilha || ''), url: location.href, loja: TENANTE.id, agente: navigator.userAgent }),
    }).catch(() => {});
  } catch (e) {}
}
window.addEventListener('error', e => reportarErro(e.message, e.error && e.error.stack));
window.addEventListener('unhandledrejection', e => reportarErro('Promessa rejeitada: ' + (e.reason && e.reason.message || e.reason), e.reason && e.reason.stack));

/* ---------- acessibilidade: foco preso na folha aberta ---------- */
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const folha = document.querySelector('.folha.ativa');
  if (!folha) return;
  const focaveis = [...folha.querySelectorAll('button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])')]
    .filter(el => !el.disabled && el.offsetParent !== null);
  if (!focaveis.length) return;
  const primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
  if (e.shiftKey && document.activeElement === primeiro){ e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo){ e.preventDefault(); primeiro.focus(); }
  else if (!folha.contains(document.activeElement)){ e.preventDefault(); primeiro.focus(); }
});
function tempoReal(){
  const tl = document.getElementById('tempoPedido');
  if (tl && $('folhaConfirmacao').classList.contains('ativa')){
    const p = pedidos.find(x => x.num === tl.dataset.num);
    if (p) tl.innerHTML = linhaTempo(p);
  }
  if (Math.floor(Date.now() / 1000) % 5 !== 0) return;
  if ($('ecraPedidos').classList.contains('ativo')) renderPedidos();
  if (sessao && abaAdmin === 'pedidos' && $('ecraAdmin').classList.contains('ativo')) renderAdmin();
}
setInterval(tempoReal, 1000);
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

