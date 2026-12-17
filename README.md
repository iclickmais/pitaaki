# CompraAqui · plataforma para restaurantes e lojas

PWA de menu digital, encomendas e painel de gestão para hamburguerias angolanas.
Frontend estático (um `index.html`) + funções serverless na Vercel. **Sem Supabase**:
os dados vivem no **Vercel Blob**, dentro do próprio projeto.

**Produção:** <https://pitaaki.vercel.app>

```bash
npm install
cp .env.example .env      # preenche APP_SECRET e ADMIN_PASSWORD
npm run dev              # http://localhost:8080
npm test                 # testes da API + fumo do frontend (jsdom)
```

---

## O que a app faz

- **Cliente**: menu com categorias e busca, ficha do produto (ponto da carne,
  extras, remover ingredientes, nota), carrinho, código promocional, checkout
  com entrega/recolha, pagamentos em Kz, pedido por WhatsApp, confirmação com
  recibo e estado em tempo real. Depois do primeiro pedido, nome e número ficam
  guardados e o cliente entra já preenchido.
- **Clube**: pontos, selos, níveis Bronze/Prata/Ouro, recompensas e histórico.
  O cartão fica guardado no servidor pelo número de telefone e os pontos só
  entram quando o restaurante confirma o pagamento.
- **Painel**: estatísticas, pedidos (confirmar pagamento, avançar estado,
  apagar), menu (preços, promo, disponibilidade, stock, fotos por upload/busca/geração
  IA), importação de menus por IA (texto, PDF, DOCX, PPTX ou foto), equipa com
  contas e papéis (master/admin/cozinha), clube e definições (logo + tema
  automático a partir da cor do logo).
- **Pagamento confirmado pelo restaurante**: o pedido fica registado logo, mas
  só entra na receita, nas estatísticas e nos pontos do clube quando o dono
  confirma o pagamento no painel. O cliente nunca consegue marcar sozinho um
  pedido como pago.
- **Notificações push** de novos pedidos no painel, mesmo com a app fechada
  (service worker + Web Push). **Stock** por item: desconta ao encomendar, repõe
  ao apagar e mostra "Esgotado" quando chega a zero.
- **Plataforma multi-loja**: o master cria restaurantes em `/<identificador>` e
  a conta do dono, e vê o estado de todos no separador **Lojas** (pode também
  ativar planos diretamente, sem esperar um pedido). O painel do dono mostra só
  **Menu, Pedidos, Marketing e Equipa**; o master vê todos os separadores.
- **Marketing da loja**: plano trimestral de 15.000 Kz (90 dias, com 4 dias de
  link patrocinado), dia extra a 2.000 Kz, estimativa de alcance e pedido de
  pagamento. O master confirma o pagamento em **Lojas** e o patrocínio é
  creditado. Os valores/estimativa ficam em `MARKETING` no `index.html`.
- **Convites por WhatsApp**: ao criar a loja (ou um gestor) gera-se a mensagem
  com o link da loja, email e senha temporária; sem links mágicos de auto-login.
- **Fidelidade configurável**: o dono escolhe entre cartão de pontos (selos e
  recompensas) ou **cashback** de 5/10/15/20% numa carteira do cliente que só
  serve na própria loja — aplica-se no checkout e nunca é levantável.
- **Foto de capa** da loja carregável no painel (cada restaurante pode ter a sua,
  em vez da imagem de hambúrguer padrão).
- **Agente de WhatsApp** na área de Marketing: 25.000 Kz/mês (promo de Dezembro
  −50%), com atendimento 24/7, menu, pedidos e confirmação de pagamentos. O
  pedido é confirmado pelo master em **Lojas** e ativa o agente por 30 dias.
- **Multi-loja**: cada hamburgueria vive num caminho (`/kuzola`, `/sabor-do-norte`).

## Onde ficam os dados (Backblaze B2 · Cloudflare R2 · ou Vercel Blob)

Fornecedor por variáveis de ambiente, sem mudar código (camada `api/_lib/blobstore.js`):

- **Qualquer armazenamento compatível com S3** (recomendado: Backblaze B2, 10 GB grátis, sem cartão):
  `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
  (opcional `S3_PUBLIC_URL` para servir as fotos do menu).
  Exemplo B2: endpoint `https://s3.us-east-005.backblazeb2.com`, região `us-east-005`.
  Alias antigo do R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.
- **Vercel Blob**: `BLOB_READ_WRITE_TOKEN`.
- Sem nada: ficheiros locais em `.dados/` e `uploads/` (desenvolvimento e testes).

```
tenants/<loja>/menu.enc               menu
tenants/<loja>/tenant.enc             marca, contactos, logo, tema
tenants/<loja>/equipa.enc             equipa e convites
tenants/<loja>/pedidos/<KZ-...>.enc   um ficheiro por encomenda
tenants/<loja>/avaliacoes/<KZ-...>.enc avaliações dos clientes
tenants/<loja>/fotos/<hash>.jpg       fotos do menu
plataforma/equipa.enc                donos da plataforma
plataforma/erros/<...>.enc           erros do frontend
```

- Os documentos JSON são **cifrados com AES-256-GCM** (`APP_SECRET`) antes de irem
  para o armazenamento: quem tiver acesso ao bucket não lê os pedidos nem os clientes.
- Um ficheiro por pedido evita conflitos de escrita; cada pedido tem número único.
- Para mudar de fornecedor basta trocar as variáveis de ambiente: a camada é
  `api/_lib/blobstore.js`.

> O Blob é armazenamento de objetos, não uma base de dados transacional. Para
> esta escala (pedidos de um restaurante) chega bem; se um dia precisares de
> consultas, relatórios históricos ou múltiplas escritas concorrentes no mesmo
> documento, podes trocar só a camada `api/_lib/blobstore.js`.

## Contas de dono da plataforma

Os donos da plataforma entram no painel com telefone ou email (ex.: `921346544`
ou `lubatechnology@gmail.com`) e veem o separador **Lojas** e **A minha conta**.
As contas são criadas automaticamente na primeira utilização e ficam em
`plataforma/equipa` (cifradas com `APP_SECRET`). A senha inicial está em
`api/_lib/plataforma.js` (`SENHA_INICIAL`) e **deve ser mudada no painel**
(A minha conta → Mudar a minha senha).

Recuperar a conta:

- **Código de recuperação** (REC-…): gerado em *A minha conta*, usado no ecrã de
  entrada em "Esqueci-me da senha". É de uso único.
- **Repor senha**: um dono da plataforma repõe a senha do outro em *A minha conta*;
  o dono da loja repõe a senha de um membro em *Equipa → repor senha*.
- **Emergência**: a `ADMIN_PASSWORD` continua a entrar como acesso de administração.

## Deploy na Vercel

1. `vercel` (ou importa a pasta no dashboard).
2. Cria um **Blob store** no projeto: *Storage → Blob* (injeta
   `BLOB_READ_WRITE_TOKEN` automaticamente).
3. Define as variáveis em *Settings → Environment Variables*:
   `APP_SECRET`, `ADMIN_PASSWORD`, `GROQ_API_KEY`, `GEMINI_API_KEY`.
4. `vercel --prod`.

Na app, abre **Info → Abrir painel**, cria a conta master e, em **Servidor**,
introduz a `ADMIN_PASSWORD` para ligar a sincronização. A partir daí o menu, os
pedidos e a equipa são partilhados entre todos os dispositivos.

## API

| Rota | Métodos | Acesso |
|------|---------|--------|
| `/api/login` | POST | pública (chave de admin) |
| `/api/menu?tenant=` | GET / PUT | leitura pública · escrita admin |
| `/api/pedidos?tenant=` | GET, POST, PATCH, DELETE | POST público · resto admin |
| `/api/tenant?tenant=` | GET / PUT / POST | configuração, backup, lojas e subscrição |
| `/api/equipa?tenant=` | GET / PUT | admin |
| `/api/upload` | POST | admin |
| `/api/clube?tenant=&tel=` | GET / POST | pública (cartão por telefone) |
| `/api/push?tenant=` | GET, POST, DELETE | chave pública · subscrição admin |
| `/api/catalogar`, `/api/importar`, `/api/ler-menu`, `/api/gerar-imagem`, `/api/buscar-imagem` | POST | admin (IA do menu) |

Autenticação do painel: `POST /api/login { senha }` devolve um token HMAC
(`Authorization: Bearer <token>`). `PATCH /api/pedidos` aceita `estadoAdmin`
(0–3) e `pago` (booleano) — o `pago` só é aceite com token de admin.

## Segurança

- Todo o texto vindo de clientes, IA ou do painel é escapado antes de entrar no
  HTML (`esc`) e os atributos JS usam `JSON.stringify` (`jsAttr`) contra XSS.
- Sessões assinadas com HMAC; comparação de chaves em tempo constante.
- Documentos cifrados no Blob; chaves só em variáveis de ambiente.
- A entrada no painel por conta de equipa usa senhas com `scrypt`; a chave de
  administração partilhada continua a funcionar como acesso de emergência.
  Os papéis são verificados no servidor (só master gere a equipa).
- O resgate de recompensas do clube pode ser protegido por PIN (4 dígitos).
  Ver o saldo continua a bastar o número de telefone: numa versão de produção
  deve ser pedido um OTP ao telefone.
- As funções que gastam chaves de IA exigem sessão de admin; `/api/login`,
  `/api/pedidos` (POST) e `/api/clube` têm limite de pedidos por IP. O limite é
  por instância da função (best-effort): em produção ativa também o Vercel
  Firewall / rate limit do dashboard.
- O talão do pedido pode ser impresso do painel (`window.print`).

## Limitações conhecidas

- Pagamentos (Multicaixa Express, transferência, TPA) são registados, não cobrados
  automaticamente; falta ligar a um gateway (EMIS/AppyPay). O pagamento só é
  confirmado manualmente pelo restaurante no painel.
- O clube de fidelidade é guardado no browser desta demo; para um clube real por
  cliente, falta persistir os cartões no servidor (ex.: por número de telefone).
- Sem notificações push nem impressão de talões.
- O `sw.js` guarda a interface; a API vai sempre à rede.
- O stock é best-effort (o Blob não é transacional): dois pedidos simultâneos do
  último item podem esgotar antes do tempo, mas o stock nunca fica negativo.
- As notificações push precisam de permissão do utilizador e de HTTPS; no iPhone
  só funcionam com a PWA instalada (iOS 16.4+).
