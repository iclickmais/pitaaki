// Armazenamento de dados do PITAAKI, com fornecedor configurável:
//
// 1) Qualquer armazenamento compatível com S3 (Backblaze B2, Cloudflare R2, …)
//    S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY
//    (S3_PUBLIC_URL opcional, para servir as fotos do menu por URL público)
//    Alias antigo do R2: R2_ACCOUNT_ID/R2_ACCESS_KEY_ID/R2_SECRET_ACCESS_KEY/R2_BUCKET
//    - documentos JSON cifrados com AES-256-GCM (APP_SECRET) antes de sair do servidor;
//    - API S3 (@aws-sdk/client-s3).
//
// 2) Vercel Blob (BLOB_READ_WRITE_TOKEN) - mantido para compatibilidade.
//
// 3) Ficheiros locais (.dados/ e uploads/) quando nenhum está configurado (dev/testes).
//
// Um documento lógico é identificado por uma chave, ex.: "tenants/kuzola/menu".
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');

function s3cfg() {
  const e = process.env;
  return {
    endpoint: e.S3_ENDPOINT || (e.R2_ACCOUNT_ID ? 'https://' + e.R2_ACCOUNT_ID + '.r2.cloudflarestorage.com' : ''),
    region: e.S3_REGION || (e.R2_ACCOUNT_ID ? 'auto' : 'us-east-005'),
    bucket: e.S3_BUCKET || e.R2_BUCKET || '',
    accessKeyId: e.S3_ACCESS_KEY_ID || e.R2_ACCESS_KEY_ID || '',
    secretAccessKey: e.S3_SECRET_ACCESS_KEY || e.R2_SECRET_ACCESS_KEY || '',
    publicUrl: e.S3_PUBLIC_URL || e.R2_PUBLIC_URL || '',
  };
}
const emS3 = () => { const c = s3cfg(); return !!(c.endpoint && c.bucket && c.accessKeyId && c.secretAccessKey); };
const emBlob = () => !emS3() && !!process.env.BLOB_READ_WRITE_TOKEN;
const fornecedor = () => emS3() ? 's3' : emBlob() ? 'vercel-blob' : 'local';
const dirLocal = () => process.env.DADOS_DIR || path.join(process.cwd(), '.dados');
const dirUploads = () => process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads');
const acessoBlob = () => process.env.BLOB_ACCESS || 'public';

function chaveCifra() {
  if (!process.env.APP_SECRET) throw new Error('APP_SECRET não configurado');
  return crypto.scryptSync(process.env.APP_SECRET, 'pitaaki-blob-v1', 32);
}
function cifrar(texto) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', chaveCifra(), iv);
  const dados = Buffer.concat([c.update(texto, 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), dados]).toString('base64');
}
function decifrar(b64) {
  const b = Buffer.from(b64, 'base64');
  const iv = b.subarray(0, 12), tag = b.subarray(12, 28), dados = b.subarray(28);
  const d = crypto.createDecipheriv('aes-256-gcm', chaveCifra(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(dados), d.final()]).toString('utf8');
}

function caminhoLocal(chave) {
  const base = path.resolve(dirLocal());
  const p = path.resolve(base, chave + '.json');
  if (p !== base && !p.startsWith(base + path.sep)) throw new Error('Chave inválida');
  return p;
}
function validarChave(chave) {
  if (typeof chave !== 'string' || !/^[a-z0-9][a-z0-9/_-]{0,180}$/i.test(chave)) throw new Error('Chave inválida');
}

/* ---------- Armazenamento S3 (Backblaze B2, Cloudflare R2, …) ---------- */
let _s3 = null;
function s3() {
  if (_s3) return _s3;
  const c = s3cfg();
  const { S3Client } = require('@aws-sdk/client-s3');
  _s3 = new S3Client({
    region: c.region,
    endpoint: c.endpoint,
    forcePathStyle: true,
    credentials: { accessKeyId: c.accessKeyId, secretAccessKey: c.secretAccessKey },
  });
  return _s3;
}
async function s3cmd(nome, entrada) {
  const m = require('@aws-sdk/client-s3');
  const r = await s3().send(new m[nome]({ Bucket: s3cfg().bucket, ...entrada }));
  return r;
}
async function lerConteudoS3(nome) {
  try {
    const r = await s3cmd('GetObjectCommand', { Key: nome });
    const partes = [];
    for await (const c of r.Body) partes.push(c);
    return Buffer.concat(partes).toString('utf8');
  } catch (e) {
    if (e && (e.name === 'NoSuchKey' || (e.$metadata && e.$metadata.httpStatusCode === 404))) return null;
    throw e;
  }
}

/* ---------- Vercel Blob ---------- */
async function sdkBlob() {
  return require('@vercel/blob');
}
async function lerConteudoBlob(nome) {
  const { get } = await sdkBlob();
  const r = await get(nome, { access: acessoBlob(), token: process.env.BLOB_READ_WRITE_TOKEN, useCache: false });
  if (!r) return null;
  const partes = [];
  for await (const c of r.stream) partes.push(c);
  return Buffer.concat(partes).toString('utf8');
}

/* ---------- API comum ---------- */
async function lerJSON(chave) {
  validarChave(chave);
  if (emS3()) {
    const texto = await lerConteudoS3(chave + '.enc');
    return texto == null ? null : JSON.parse(decifrar(texto));
  }
  if (!emBlob()) {
    try {
      return JSON.parse(await fsp.readFile(caminhoLocal(chave), 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
  }
  const texto = await lerConteudoBlob(chave + '.enc');
  return texto == null ? null : JSON.parse(decifrar(texto));
}

async function escreverJSON(chave, valor) {
  validarChave(chave);
  const texto = JSON.stringify(valor);
  if (emS3()) {
    await s3cmd('PutObjectCommand', { Key: chave + '.enc', Body: cifrar(texto), ContentType: 'application/octet-stream' });
    return;
  }
  if (!emBlob()) {
    const p = caminhoLocal(chave);
    await fsp.mkdir(path.dirname(p), { recursive: true });
    await fsp.writeFile(p, texto, 'utf8');
    return;
  }
  const { put } = await sdkBlob();
  await put(chave + '.enc', cifrar(texto), {
    access: acessoBlob(),
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/octet-stream',
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
}

async function listar(prefixo) {
  validarChave(prefixo.replace(/\/$/, '') + '/');
  const pre = prefixo.endsWith('/') ? prefixo : prefixo + '/';
  if (emS3()) {
    const nomes = [];
    let ContinuationToken;
    do {
      const r = await s3cmd('ListObjectsV2Command', { Prefix: pre, ContinuationToken });
      (r.Contents || []).forEach(o => nomes.push(o.Key.replace(/\.enc$/, '')));
      ContinuationToken = r.IsTruncated ? r.NextContinuationToken : undefined;
    } while (ContinuationToken);
    return nomes.sort();
  }
  if (!emBlob()) {
    const base = path.resolve(dirLocal());
    const dir = path.resolve(base, pre);
    const nomes = [];
    async function andar(d) {
      let entradas;
      try { entradas = await fsp.readdir(d, { withFileTypes: true }); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
      for (const e of entradas) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) await andar(p);
        else if (e.name.endsWith('.json')) {
          nomes.push(path.relative(base, p).replace(/\.json$/, '').split(path.sep).join('/'));
        }
      }
    }
    await andar(dir);
    return nomes.sort();
  }
  const { list } = await sdkBlob();
  const nomes = [];
  let cursor;
  do {
    const r = await list({ prefix: pre, token: process.env.BLOB_READ_WRITE_TOKEN, cursor });
    r.blobs.forEach(b => nomes.push(b.pathname.replace(/\.enc$/, '')));
    cursor = r.cursor;
  } while (cursor);
  return nomes.sort();
}

async function apagar(chave) {
  validarChave(chave);
  if (emS3()) {
    for (const k of [chave + '.enc', chave + '.jpg', chave + '.png', chave + '.webp', chave + '.bin']) {
      await s3cmd('DeleteObjectCommand', { Key: k }).catch(() => {});
    }
    return;
  }
  if (!emBlob()) {
    try { await fsp.unlink(caminhoLocal(chave)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    return;
  }
  const { del } = await sdkBlob();
  await del(chave + '.enc', { token: process.env.BLOB_READ_WRITE_TOKEN });
}

// Lê os últimos `limite` documentos de uma coleção (ex.: pedidos de um tenant).
async function lerColecao(prefixo, limite = 60) {
  const pre = prefixo.endsWith('/') ? prefixo : prefixo + '/';
  validarChave(pre);
  if (!emBlob() && !emS3()) {
    const nomes = await listar(pre);
    const docs = [];
    for (const n of nomes.slice(-500)) {
      const d = await lerJSON(n);
      if (d) docs.push(d);
    }
    return docs;
  }
  if (emS3()) {
    const nomes = await listar(pre);
    const docs = [];
    for (const n of nomes.slice(-limite)) {
      try { const d = await lerJSON(n); if (d) docs.push(d); } catch (e) {}
    }
    return docs;
  }
  const { list } = await sdkBlob();
  const blobs = [];
  let cursor;
  do {
    const r = await list({ prefix: pre, token: process.env.BLOB_READ_WRITE_TOKEN, cursor });
    r.blobs.forEach(b => blobs.push(b));
    cursor = r.cursor;
  } while (cursor);
  blobs.sort((a, b) => new Date(a.uploadedAt || 0) - new Date(b.uploadedAt || 0));
  const alvo = blobs.slice(-limite);
  const docs = [];
  for (let i = 0; i < alvo.length; i += 10) {
    const lote = await Promise.all(alvo.slice(i, i + 10).map(async b => {
      try {
        const texto = await lerConteudoBlob(b.pathname);
        return texto == null ? null : JSON.parse(decifrar(texto));
      } catch { return null; }
    }));
    lote.forEach(d => { if (d) docs.push(d); });
  }
  return docs;
}

/* Lê um ficheiro guardado (fotos), para servir por proxy quando o bucket é privado. */
async function lerFicheiro(nome) {
  const MIMES = { jpg:'image/jpeg', jpeg:'image/jpeg', png:'image/png', webp:'image/webp' };
  const mm = String(nome).match(/\.([a-z0-9]+)$/i);
  const ext = mm ? mm[1].toLowerCase() : '';
  if (emS3()) {
    try {
      const r = await s3cmd('GetObjectCommand', { Key: nome });
      const partes = [];
      for await (const c of r.Body) partes.push(c);
      return { buffer: Buffer.concat(partes), contentType: r.ContentType || MIMES[ext] || 'application/octet-stream' };
    } catch (e) {
      if (e && (e.name === 'NoSuchKey' || (e.$metadata && e.$metadata.httpStatusCode === 404))) return null;
      throw e;
    }
  }
  const base = path.resolve(dirUploads());
  const p = path.resolve(base, nome);
  if (!p.startsWith(base + path.sep)) return null;
  try {
    return { buffer: await fsp.readFile(p), contentType: MIMES[ext] || 'application/octet-stream' };
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
}

async function guardarFicheiro(chave, buffer, contentType) {  validarChave(chave);
  const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' })[contentType] || 'bin';
  const nome = chave + '.' + ext;
  if (emS3()) {
    await s3cmd('PutObjectCommand', { Key: nome, Body: buffer, ContentType: contentType });
    const base = String(s3cfg().publicUrl || '').replace(/\/$/, '');
    /* Sem URL público, as fotos são servidas pelo endpoint /api/upload (bucket privado). */
    return base ? base + '/' + nome : '/api/upload?foto=' + encodeURIComponent(nome);
  }
  if (!emBlob()) {
    const base = path.resolve(dirUploads());
    const p = path.resolve(base, nome);
    if (!p.startsWith(base + path.sep)) throw new Error('Chave inválida');
    await fsp.mkdir(path.dirname(p), { recursive: true });
    await fsp.writeFile(p, buffer);
    return '/uploads/' + nome.split(path.sep).join('/');
  }
  const { put } = await sdkBlob();
  const r = await put(nome, buffer, {
    access: acessoBlob(),
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return r.url;
}

module.exports = { lerJSON, escreverJSON, lerColecao, listar, apagar, guardarFicheiro, lerFicheiro, emBlob, fornecedor };
