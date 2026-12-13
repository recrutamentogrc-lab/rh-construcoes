/* RH Construções 2.0 — Departamento Pessoal da R Center Casa & Construção
   Módulos no padrão de um HCM: Pessoas, Documentos, Ausências e férias, Ponto e escalas, Medidas disciplinares, Folha.
   Servidor: o mesmo Apps Script do Quadro (ações cc*). */
(() => {
'use strict';
const CFG = window.RHC_CONFIG || {};
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
const S = { token: ls.get('rhc_token') || '', user: null, colabs: null, em: 0, arqs: {}, regs: null, emR: 0, cfg: null, mes: new Date().toLocaleDateString('sv-SE').slice(0, 7) };

/* ---------- ícones ---------- */
const IC = {
  home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.6.1 4.6 1.8 5.4 4.9"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/>', cal: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>', key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M17 6l3 3M15 8l2 2"/>', out: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', down: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', back: '<path d="M15 18 9 12l6-6"/>',
  cake: '<path d="M4 21v-8h16v8M4 17h16M12 13V9M12 6.5v.01M8 13v-2M16 13v-2"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', check: '<path d="m5 12 5 5L20 7"/>', print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>', refresh: '<path d="M20 11A8 8 0 1 0 18 17"/><path d="M20 4v7h-7"/>', import: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', shield: '<path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6z"/>',
  bad: '<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8M16 8l-8 8"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  gavel: '<path d="m14 6 4 4M9.5 10.5l4-4 4 4-4 4zM11.5 12.5 4 20M3 21h8"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>', bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', pin: '<path d="M9 3h6l-1 6 3 3H7l3-3zM12 12v9"/>', note: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 11h6M9 15h6M9 7h3"/>',
  plane: '<path d="M2 16l20-6-20-6 3 6zM5 10h7"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
};
const ic = (n, c) => `<svg class="i ${c || ''}" viewBox="0 0 24 24">${IC[n] || ''}</svg>`;

/* ---------- utilidades ---------- */
function toast(msg, err) { const t = $('#toast'), d = document.createElement('div'); d.className = err ? 'err' : ''; d.textContent = msg; t.appendChild(d); setTimeout(() => d.remove(), err ? 6000 : 3500); }
const hoje = () => new Date().toLocaleDateString('sv-SE');
const pD = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const br = s => { const d = pD(s); return d ? d.toLocaleDateString('pt-BR') : '—'; };
const addD = (s, n) => { const d = pD(s); if (!d) return ''; d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
const diasAte = s => { const d = pD(s), t = pD(hoje()); return d ? Math.round((d - t) / 864e5) : null; };
const idade = s => { const d = pD(s); if (!d) return null; const t = new Date(); let a = t.getFullYear() - d.getFullYear(); if (t.getMonth() < d.getMonth() || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate())) a--; return a; };
function tempoCasa(s) { const a = pD(s); if (!a) return ''; const t = new Date(); let m = (t.getFullYear() - a.getFullYear()) * 12 + t.getMonth() - a.getMonth() - (t.getDate() < a.getDate() ? 1 : 0); if (m < 0) return 'ainda não começou'; const y = Math.floor(m / 12); m %= 12; return (y ? y + (y > 1 ? ' anos' : ' ano') : '') + (y && m ? ' e ' : '') + (m || !y ? m + (m === 1 ? ' mês' : ' meses') : ''); }
const ini = n => String(n || '?').split(' ').filter(Boolean).filter((x, i, a) => i === 0 || i === a.length - 1).map(x => x[0]).join('').slice(0, 2);
const titulo = s => String(s || '').toLowerCase().replace(/(^|\s)(\S)/g, (a, b, c) => b + c.toUpperCase()).replace(/\s(Da|Das|De|Do|Dos|E)\s/g, x => x.toLowerCase());
const moeda = v => { const n = Number(String(v || '').replace(/\./g, '').replace(',', '.')); return v === '' || v == null || isNaN(n) ? '—' : n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
const fmtBytes = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const masks = {
  cpf: v => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
  tel: v => { const d = v.replace(/\D/g, '').slice(0, 11); return d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3') : d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/[-( )]+$/, ''); },
  cep: v => v.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'),
  cnpj: v => v.replace(/\D/g, '').slice(0, 14).replace(/(\d{2})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1/$2').replace(/(\d{4})(\d)/, '$1-$2')
};
const iso = d => d.toLocaleDateString('sv-SE');
const nDias = (a, b) => { const x = pD(a), y = pD(b); return x && y ? Math.round((y - x) / 864e5) + 1 : 0; };
const addY = (s, n) => { const d = pD(s); if (!d) return ''; d.setFullYear(d.getFullYear() + n); return iso(d); };
const sobrepoe = (a1, b1, a2, b2) => { const a = a1 > a2 ? a1 : a2, b = b1 < b2 ? b1 : b2; return a <= b ? nDias(a, b) : 0; };
const mesDias = m => { const [y, mm] = m.split('-').map(Number), n = new Date(y, mm, 0).getDate(); return Array.from({ length: n }, (_, i) => m + '-' + String(i + 1).padStart(2, '0')); };
const mesNome = m => { const [y, mm] = m.split('-'); return cap(MESES[+mm - 1]) + ' de ' + y; };
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const mesMais = (m, n) => { const [y, mm] = m.split('-').map(Number); return iso(new Date(y, mm - 1 + n, 1)).slice(0, 7); };
const dow = s => pD(s).getDay();
const DIAS_SEM = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'], DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const minHM = m => { m = Math.round(Math.abs(+m || 0)); return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
const hm2min = s => { const x = String(s || '').trim().match(/^(\d{1,3})(?::|h)?(\d{2})?$/); return x ? +x[1] * (x[2] != null ? 60 : 1) + +(x[2] || 0) : 0; };
const num = v => { const n = Number(String(v == null ? '' : v).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const R$ = n => (+n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function pascoa(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), k = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), j = c % 4, l = (32 + 2 * e + 2 * i - k - j) % 7, m = Math.floor((a + 11 * k + 22 * l) / 451); return new Date(y, Math.floor((k + l - 7 * m + 114) / 31) - 1, ((k + l - 7 * m + 114) % 31) + 1); }
const FER_CACHE = {};
function feriados(y) { // nacionais + os cadastrados em Configurações → Feriados
  y = +y; const f = {};
  [['01-01', 'Confraternização Universal'], ['04-21', 'Tiradentes'], ['05-01', 'Dia do Trabalho'], ['09-07', 'Independência do Brasil'], ['10-12', 'Nossa Senhora Aparecida'], ['11-02', 'Finados'], ['11-15', 'Proclamação da República'], ['11-20', 'Dia da Consciência Negra'], ['12-25', 'Natal']].forEach(([d, n]) => { f[y + '-' + d] = n; });
  const p = pascoa(y); p.setDate(p.getDate() - 2); f[iso(p)] = 'Sexta-feira Santa';
  ((S.cfg || {}).feriados || []).forEach(x => { if (!x.data) return; if (x.anual) f[y + x.data.slice(4)] = x.nome; else if (+x.data.slice(0, 4) === y) f[x.data] = x.nome; });
  return f;
}
const feriado = s => (FER_CACHE[s.slice(0, 4)] || (FER_CACHE[s.slice(0, 4)] = feriados(s.slice(0, 4))))[s] || '';
const cpfOk = c => { c = String(c || '').replace(/\D/g, ''); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; for (let t = 9; t < 11; t++) { let s = 0; for (let i = 0; i < t; i++) s += +c[i] * (t + 1 - i); if (((10 * s) % 11) % 10 !== +c[t]) return false; } return true; };

/* ---------- servidor ---------- */
async function api(action, payload = {}) {
  if (!CFG.API_URL) throw new Error('Sistema sem servidor configurado.');
  const body = JSON.stringify(Object.assign({ action, token: S.token, rid: Date.now().toString(36) + Math.random().toString(36).slice(2, 9) }, payload));
  for (let t = 1; ; t++) {
    let j = null;
    try { const r = await fetch(CFG.API_URL, { method: 'POST', body }); j = JSON.parse(await r.text()); } catch (e) { j = null; }
    if (j && !(j.app && j.versao && !('error' in j))) {
      if (j.auth === false && action !== 'ccLogin') { sair(true); throw new Error('Sua sessão expirou. Entre novamente.'); }
      if (!j.ok) throw new Error(j.error || 'Não foi possível concluir.');
      return j;
    }
    if (t >= 4) throw new Error('O servidor não respondeu. Tente de novo em instantes.');
    await new Promise(r => setTimeout(r, 700 * t));
  }
}
async function rodar(btn, fn) { const old = btn ? btn.innerHTML : ''; if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + (btn.dataset.busy || 'Aguarde...'); } try { return await fn(); } catch (e) { toast(e.message || String(e), true); } finally { if (btn) { btn.disabled = false; btn.innerHTML = old; } } }
/* dados: guardados no aparelho e atualizados em segundo plano (a tela abre na hora) */
let SYNC_EM = 0, SYNC_P = null;
const cacheKey = () => 'rhc_cache_' + (S.user ? String(S.user.login).toLowerCase() : '');
function cacheLer() { try { const c = JSON.parse(ls.get(cacheKey()) || 'null'); if (c && c.colabs) { S.colabs = S.colabs || c.colabs; S.regs = S.regs || c.regs || []; S.cfg = S.cfg || c.cfg || {}; S.itens = S.itens || c.itens || []; return true; } } catch (e) {} return false; }
function cacheGravar() { try { if (S.user && S.colabs) ls.set(cacheKey(), JSON.stringify({ colabs: S.colabs, regs: S.regs, cfg: S.cfg, itens: S.itens, em: Date.now() })); } catch (e) {} }
async function sincronizar() { // tudo numa ida só ao servidor
  if (SYNC_P) return SYNC_P;
  SYNC_P = (async () => {
    try {
      const session6=S.token, j = await api('ccTudo'); if (session6!==S.token || PEND) return false; // não atropela o que está sendo salvo
      const antes = JSON.stringify([S.colabs, S.regs, S.cfg, S.itens]), o = {}; (j.fotos || []).forEach(x => { o[x.id] = x.f; });
      const fm = JSON.stringify(o) !== JSON.stringify(S.fotos);
      S.colabs = j.colabs || []; S.regs = j.regs || []; S.cfg = j.cfg || {}; S.itens = j.itens || []; S.fotos = o; ls.set('rhc_fotos', JSON.stringify(o));
      Object.keys(FER_CACHE).forEach(k => delete FER_CACHE[k]); S.em = S.emR = SYNC_EM = Date.now(); cacheGravar();
      if (pode('ponto', 1) && !COL()) ['esc_', 'folha_'].forEach(k => { const c = k + S.mes.replace('-', '_'); if (!(c in DOCS)) docGet(c).catch(() => {}); }); // já deixa a escala e a folha do mês prontas
      R6.synced(); notifUI();
      return fm || antes !== JSON.stringify([S.colabs, S.regs, S.cfg, S.itens]);
    } finally { SYNC_P = null; }
  })();
  return SYNC_P;
}
function reRender() { if ($('.modal-bg') || SUJO || PEND || $('.npop') || $('.umenu') || document.querySelector('.main input:focus,.main textarea:focus,.main select:focus')) return; const y = window.scrollY, g = $('.gr'), gx = g ? g.scrollLeft : 0; route(); setTimeout(() => { window.scrollTo(0, y); const g2 = $('.gr'); if (g2 && gx) g2.scrollLeft = gx; }, 0); }
async function tudo(forcar) {
  if (!S.colabs) cacheLer();
  if (S.colabs && S.regs && S.cfg && S.itens && !forcar) {
    if (Date.now() - SYNC_EM > 15000) sincronizar().then(m => { notifUI(); if (m) reRender(); }).catch(() => {});
    notifUI(); return S.colabs;
  }
  await sincronizar(); notifUI(); return S.colabs;
}
async function carregar(forcar) { await tudo(forcar); return S.colabs; }
async function carregarRegs(forcar) { await tudo(forcar); return S.regs; }
async function carregarCfg() { if (!S.cfg) await tudo(); return S.cfg; }
const regsDe = (id, tipo) => (S.regs || []).filter(r => r.colab === id && (!tipo || r.tipo === tipo));
const cBy = id => (S.colabs || []).find(c => c.id === id) || { nome: '(cadastro excluído)', id };
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function bg(fn, nome) { PEND++; pendUI(); return fn().catch(e => { toast('Não salvou' + (nome ? ' (' + nome + ')' : '') + ': ' + e.message + '. Tente de novo.', true); SYNC_EM = 0; }).finally(() => { PEND--; pendUI(); cacheGravar(); }); }
async function salvarReg(r) { // salva na tela na hora; o servidor recebe em segundo plano
  r = Object.assign({}, r); if (!r.id) { r.id = novoId(); r.criadoEm = new Date().toISOString(); r.criadoPor = String(S.user.nome || ''); }
  const i = S.regs.findIndex(x => x.id === r.id); if (i >= 0) S.regs[i] = r; else S.regs.push(r); cacheGravar();
  bg(async () => { const j = await api('ccRegSalvar', { reg: r }); const k = S.regs.findIndex(x => x.id === j.reg.id); if (k >= 0) S.regs[k] = j.reg; }, 'lançamento');
  return r;
}
async function excluirReg(id) { S.regs = S.regs.filter(x => x.id !== id); cacheGravar(); bg(() => api('ccRegExcluir', { id }), 'exclusão'); }
const DOCS = {}, DOCP = {};
async function docGet(k) { if (k in DOCS) { if (!DOCP[k]) DOCP[k] = api('ccDoc', { chave: k }).then(j => (DOCS[k] = (j.doc && j.doc.dados) || null)).catch(() => {}).finally(() => { delete DOCP[k]; }); return DOCS[k]; } if (!DOCP[k]) DOCP[k] = api('ccDoc', { chave: k }).then(j => (DOCS[k] = (j.doc && j.doc.dados) || null)).finally(() => { delete DOCP[k]; }); return DOCP[k]; }
async function docPut(k, dados) { DOCS[k] = dados; if (k === 'config') { S.cfg = dados; cacheGravar(); } const j = await api('ccDoc', { chave: k, dados }); return j.doc && j.doc.dados; }
const FILA = {}; let PEND = 0;
function pendUI() { const el = $('#sync'); if (el) { el.className = 'sync ' + (PEND ? 'on' : ''); el.innerHTML = PEND ? '<span class="spin"></span> salvando…' : ic('check') + ' salvo'; } }
function salvarColabBg(novo) {
  const i = (S.colabs || []).findIndex(x => x.id === novo.id); if (i >= 0) S.colabs[i] = Object.assign(S.colabs[i], novo);
  const f = FILA[novo.id] || (FILA[novo.id] = { prox: null, rodando: false }); f.prox = JSON.parse(JSON.stringify(novo));
  if (f.rodando) return; f.rodando = true; PEND++; pendUI();
  (async () => {
    while (f.prox) { const c = f.prox; f.prox = null; delete c._arquivos;
      try { const j = await api('ccSalvar', { colab: c }); const k = S.colabs.findIndex(x => x.id === c.id); if (k >= 0) { const arq = S.colabs[k]._arquivos; Object.assign(S.colabs[k], j.colab, { _arquivos: arq }); } }
      catch (e) { toast('Não salvou ' + titulo(c.nome) + ': ' + e.message + '. Tente de novo.', true); } }
    f.rodando = false; PEND--; pendUI(); cacheGravar();
  })();
}
window.addEventListener('beforeunload', e => { if (PEND) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- cadastro (no padrão de um sistema de DP) ---------- */
const SIM_NAO = ['Sim', 'Não'], UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const SITUACOES = ['Em admissão', 'Ativo', 'Em experiência', 'Férias', 'Afastado', 'Aviso prévio', 'Desligado'];
const SECOES = {
  pessoal: { t: 'Dados pessoais', grupos: [
    ['Identificação', [['nomeSocial', 'Nome social'], ['nasc', 'Data de nascimento', 'date'], ['sexo', 'Sexo', ['Feminino', 'Masculino']], ['estadoCivil', 'Estado civil', ['Solteiro(a)', 'Casado(a)', 'União estável', 'Divorciado(a)', 'Separado(a)', 'Viúvo(a)']], ['racaCor', 'Raça/cor (eSocial)', ['Branca', 'Preta', 'Parda', 'Amarela', 'Indígena', 'Não informado']], ['escolaridade', 'Escolaridade', ['Fundamental incompleto', 'Fundamental completo', 'Médio incompleto', 'Médio completo', 'Técnico', 'Superior incompleto', 'Superior completo', 'Pós-graduação']], ['nacionalidade', 'Nacionalidade'], ['naturalidade', 'Naturalidade (cidade)'], ['naturalUf', 'UF de nascimento', UFS], ['pcd', 'Pessoa com deficiência', SIM_NAO], ['pcdTipo', 'Tipo de deficiência']]],
    ['Filiação', [['mae', 'Nome da mãe'], ['pai', 'Nome do pai']]]] },
  docs: { t: 'Documentos', grupos: [
    ['CPF e RG', [['cpf', 'CPF', 'cpf'], ['rg', 'RG'], ['rgOrgao', 'Órgão emissor'], ['rgUf', 'UF do RG', UFS], ['rgData', 'Emissão do RG', 'date']]],
    ['Trabalho', [['pis', 'PIS/PASEP/NIT'], ['ctps', 'CTPS (número)'], ['ctpsSerie', 'CTPS (série)'], ['ctpsUf', 'UF da CTPS', UFS], ['ctpsDigital', 'CTPS digital', SIM_NAO]]],
    ['Outros documentos', [['titulo', 'Título de eleitor'], ['tituloZona', 'Zona'], ['tituloSecao', 'Seção'], ['reservista', 'Certificado de reservista'], ['cnh', 'CNH (número)'], ['cnhCat', 'Categoria da CNH', ['A', 'B', 'AB', 'C', 'D', 'E']], ['cnhValidade', 'Validade da CNH', 'date']]]] },
  contato: { t: 'Contato e endereço', grupos: [
    ['Contato', [['celular', 'Celular / WhatsApp', 'tel'], ['telefone', 'Outro telefone', 'tel'], ['email', 'E-mail', 'email']]],
    ['Contato de emergência', [['emgNome', 'Nome'], ['emgParentesco', 'Parentesco'], ['emgTel', 'Telefone', 'tel']]],
    ['Endereço', [['cep', 'CEP', 'cep'], ['logradouro', 'Rua / avenida'], ['numero', 'Número'], ['complemento', 'Complemento'], ['bairro', 'Bairro'], ['cidade', 'Cidade'], ['uf', 'UF', UFS]]]] },
  banco: { t: 'Dados bancários', grupos: [
    ['Conta para pagamento', [['banco', 'Banco'], ['agencia', 'Agência'], ['conta', 'Conta com dígito'], ['tipoConta', 'Tipo de conta', ['Corrente', 'Salário', 'Poupança']], ['pixTipo', 'Tipo da chave PIX', ['CPF', 'Celular', 'E-mail', 'Aleatória']], ['pix', 'Chave PIX']]]] },
  contrato: { t: 'Contrato', grupos: [
    ['Vínculo', [['matricula', 'Matrícula'], ['admissao', 'Data de admissão', 'date'], ['tipo', 'Tipo de contrato', ['CLT', 'CLT - experiência', 'Estágio', 'Jovem aprendiz', 'Temporário', 'Intermitente', 'PJ']], ['experiencia', 'Contrato de experiência', ['45 + 45 dias', '30 + 60 dias', '90 dias', 'Não se aplica']], ['empresa', 'Empresa (razão social)'], ['cnpj', 'CNPJ', 'cnpj']]],
    ['Cargo e remuneração', [['cargo', 'Cargo / função'], ['setor', 'Setor'], ['cbo', 'CBO'], ['salario', 'Salário base (R$)', 'money'], ['gestor', 'Gestor imediato', 'colab']]],
    ['Jornada', [['jornada', 'Jornada semanal', ['44h', '42h', '40h', '36h', '30h', '25h', '20h']], ['escala', 'Escala', ['6x1', '5x2', '12x36', 'Segunda a sexta']], ['turno', 'Turno', ['Abertura', 'Intermediário', 'Fechamento', 'Administrativo', 'Gerência']], ['entrada', 'Entrada', 'time'], ['saida', 'Saída', 'time'], ['entradaSab', 'Entrada no sábado', 'time'], ['saidaSab', 'Saída no sábado', 'time'], ['intervalo', 'Intervalo'], ['folga', 'Folga fixa', ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo', 'Rodízio']]]],
    ['Benefícios', [['vt', 'Vale-transporte', SIM_NAO], ['va', 'Vale-alimentação', SIM_NAO], ['planoSaude', 'Plano de saúde', SIM_NAO], ['planoOdonto', 'Plano odontológico', SIM_NAO]]],
    ['Uniforme e EPI', [['camisa', 'Tamanho da camisa', ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG']], ['calca', 'Tamanho da calça'], ['calcado', 'Número do calçado']]],
    ['Desligamento', [['deslData', 'Data do desligamento', 'date'], ['deslTipo', 'Tipo de desligamento', ['Pedido de demissão', 'Sem justa causa', 'Com justa causa', 'Término de contrato', 'Acordo (art. 484-A)', 'Falecimento']], ['deslMotivo', 'Motivo / observação']]]] }
};
const OBRIG = [['pessoal', 'nasc'], ['pessoal', 'sexo'], ['pessoal', 'mae'], ['docs', 'cpf'], ['docs', 'rg'], ['docs', 'pis'], ['contato', 'celular'], ['contato', 'cep'], ['contato', 'logradouro'], ['banco', 'banco'], ['banco', 'conta'], ['contrato', 'admissao'], ['contrato', 'cargo'], ['contrato', 'salario']];
const completo = c => Math.round(OBRIG.filter(([s, k]) => c[s] && String(c[s][k] || '').trim()).length / OBRIG.length * 100);
const faltando = c => OBRIG.filter(([s, k]) => !(c[s] && String(c[s][k] || '').trim())).map(([s, k]) => (SECOES[s].grupos.flatMap(g => g[1]).find(x => x[0] === k) || [k, k])[1]);
const sitBadge = s => { const m = { 'Em admissão': 'b-acc', 'Ativo': 'b-ok', 'Em experiência': 'b-info', 'Férias': 'b-acc', 'Afastado': 'b-warn', 'Aviso prévio': 'b-warn', 'Desligado': 'b-bad' }; return `<span class="badge ${m[s] || ''}">${h(s || 'Ativo')}</span>`; };
const ct = c => c.contrato || {};
const ativos = L => L.filter(c => c.situacao !== 'Desligado');
function experiencia(c) { // vencimentos do contrato de experiência
  const a = ct(c).admissao, e = ct(c).experiencia || '45 + 45 dias'; if (!a || e === 'Não se aplica') return null;
  const [p1, p2] = e === '30 + 60 dias' ? [30, 90] : e === '90 dias' ? [90, 90] : [45, 90];
  return { v1: addD(a, p1 - 1), v2: addD(a, p2 - 1) };
}

/* ---------- regras de DP ---------- */
const TIPOS_AUS = [['Falta injustificada', 'FI', '#d1343f'], ['Falta justificada', 'FJ', '#c27a06'], ['Atestado médico', 'AT', '#2563eb'], ['Declaração de horas (consulta, exame)', 'DH', '#60a5fa'], ['Licença maternidade', 'LM', '#9333ea'], ['Licença paternidade', 'LP', '#9333ea'], ['Licença casamento (gala)', 'LC', '#9333ea'], ['Licença falecimento (nojo)', 'LN', '#9333ea'], ['Afastamento pelo INSS', 'IN', '#475569'], ['Folga compensatória', 'FC', '#14935a'], ['Outros', 'OU', '#8b97ad']];
const AUS = Object.fromEntries(TIPOS_AUS.map(([t, s, c]) => [t, { s, c }]));
const COR_FE = '#ff6a13', COR_SU = '#111827';
const MEDIDAS = ['Advertência verbal', 'Advertência escrita', 'Suspensão'];
const MOTIVOS = ['Atraso ou saída antecipada', 'Falta injustificada', 'Esquecimento de marcação do ponto', 'Descumprimento de norma interna', 'Uso indevido do celular', 'Desrespeito a colega, gestor ou cliente', 'Insubordinação', 'Negligência no trabalho', 'Uniforme ou EPI', 'Outros'];
const PONTO = { 'Atraso': -1, 'Saída antecipada': -1, 'Esquecimento de marcação': 0, 'Hora extra 50%': 1, 'Hora extra 100%': 1, 'Intervalo não cumprido': 0, 'Banco de horas: crédito': 1, 'Banco de horas: débito': -1 };
const TURNOS = ['Abertura', 'Intermediário', 'Fechamento', 'Administrativo', 'Gerência'];
const fimReg = r => r.tipo === 'ferias' ? addD(r.ini, (+r.dias || 1) - 1) : r.tipo === 'medida' ? (r.sub === 'Suspensão' && r.ini ? addD(r.ini, (+r.dias || 1) - 1) : '') : (r.fim || r.ini || r.data);
const iniReg = r => r.tipo === 'medida' ? (r.sub === 'Suspensão' ? r.ini : '') : (r.ini || r.data);
function folgaDia(c, d) { // folga pelo padrão 5x2 (vindo do Quadro) ou pela folga fixa
  const p = ct(c).padrao; if (p && p.f && p.ini) { const T = p.f.length, k = Math.round((pD(d) - pD(p.ini)) / 864e5); return p.f[((k % T) + T) % T] === '1' && dow(d) !== 0; }
  return folgaIdx(c) === dow(d);
}
function cobreDia(c, d) { // folguista: cobre o turno de quem está de folga no dia
  for (const [nome, cod] of (ct(c).cobre || [])) { const o = (S.colabs || []).find(x => norm(x.nome).replace(/\s+/g, ' ') === norm(nome).replace(/\s+/g, ' ')); if (o && o.situacao !== 'Desligado' && (folgaDia(o, d) || marcaDia(o, d))) return { nome: o.nome, cod }; }
  return null;
}
function folgaIdx(c) { const f = norm(ct(c).folga); if (!f) return -1; return DIAS_SEM.findIndex(d => f.startsWith(norm(d).slice(0, 3))); }
function marcaDia(c, d) { // o que acontece com a pessoa no dia: férias, ausência, suspensão
  for (const r of regsDe(c.id)) {
    if (r.historico) continue; const a = iniReg(r), b = fimReg(r); if (!a || !b || d < a || d > b) continue;
    if (r.tipo === 'ferias') return { s: 'FE', c: COR_FE, t: 'Férias', r };
    if (r.tipo === 'medida') return { s: 'SU', c: COR_SU, t: 'Suspensão', r };
    if (r.tipo === 'ausencia') { const x = AUS[r.sub] || AUS.Outros; return { s: x.s, c: x.c, t: r.sub, r }; }
  }
  return null;
}
const foraHoje = c => marcaDia(c, hoje());
function mesesAquis(ini, ate) { const a = pD(ini), b = pD(ate); let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); const ref = new Date(a); ref.setMonth(a.getMonth() + m); if (ref > b) { m--; ref.setMonth(ref.getMonth() - 1); } const resto = Math.round((b - ref) / 864e5) + 1; return Math.min(12, Math.max(0, m + (resto >= 15 ? 1 : 0))); }
function periodos(c) { // períodos aquisitivos (art. 130 e 134 da CLT)
  const a = ct(c).admissao; if (!a) return [];
  const hj = hoje(), ate = c.situacao === 'Desligado' && ct(c).deslData ? ct(c).deslData : hj, out = [];
  const FI = regsDe(c.id, 'ausencia').filter(r => r.sub === 'Falta injustificada'), FE = regsDe(c.id, 'ferias');
  for (let k = 0; k < 45; k++) {
    const ini = addY(a, k); if (ini > ate) break;
    const fim = addD(addY(a, k + 1), -1), limite = addY(fim, 1);
    const faltas = FI.reduce((s, r) => s + sobrepoe(r.ini, r.fim || r.ini, ini, fim), 0);
    const direito = faltas <= 5 ? 30 : faltas <= 14 ? 24 : faltas <= 23 ? 18 : faltas <= 32 ? 12 : 0;
    const fer = FE.filter(r => r.periodo === ini).sort((x, y) => x.ini.localeCompare(y.ini)), gozo = fer.reduce((s, r) => s + (+r.dias || 0) + (+r.abono || 0), 0);
    const completo = fim < ate, meses = completo ? 12 : mesesAquis(ini, ate), saldo = Math.max(0, direito - gozo);
    const st = !completo ? 'aquisicao' : saldo <= 0 ? 'quitado' : hj > addD(limite, -saldo) ? 'vencida' : 'concessivo';
    out.push({ ini, fim, limite, inicioAte: addD(limite, -saldo), faltas, direito, gozo, saldo, st, fer, meses, prop: Math.floor(direito * meses / 12) });
  }
  return out;
}
const ST_PER = { aquisicao: ['Em aquisição', 'b-info'], concessivo: ['A gozar', 'b-warn'], vencida: ['Vencida (pagar em dobro)', 'b-bad'], quitado: ['Gozada', 'b-ok'] };
function sugestaoMedida(id) {
  const M = regsDe(id, 'medida').filter(r => r.data >= addD(hoje(), -365));
  if (!M.length) return 'Advertência verbal';
  if (!M.some(r => r.sub === 'Advertência escrita' || r.sub === 'Suspensão')) return 'Advertência escrita';
  const s = M.filter(r => r.sub === 'Suspensão').map(r => +r.dias || 1);
  if (!s.length) return 'Suspensão de 1 dia'; const mx = Math.max(...s);
  return mx < 3 ? 'Suspensão de 3 dias' : mx < 5 ? 'Suspensão de 5 dias' : 'Avaliar com o jurídico (reincidência grave)';
}
function calcFolha(c, m, man) { // prévia para conferência — INSS, IRRF, FGTS e reflexos ficam com a contabilidade
  const sal = num(ct(c).salario), D = mesDias(m), i0 = D[0], f0 = D[D.length - 1];
  const adm = ct(c).admissao || i0, desl = c.situacao === 'Desligado' ? (ct(c).deslData || '') : '';
  if (adm > f0 || (desl && desl < i0) || (c.situacao === 'Desligado' && !desl)) return null;
  const a = adm > i0 ? adm : i0, b = desl && desl < f0 ? desl : f0, diasC = a === i0 && b === f0 ? 30 : Math.min(30, nDias(a, b));
  const vd = sal / 30, vh = sal / (ct(c).jornada === '44h' || !ct(c).jornada ? 220 : num(ct(c).jornada) * 5), R = regsDe(c.id);
  let fi = 0, sus = 0, fer = 0, at = 0, mAtr = 0, mHe50 = 0, mHe100 = 0; const semanas = new Set();
  R.forEach(r => {
    if (r.tipo === 'ausencia' && r.sub === 'Falta injustificada') D.forEach(d => { if (d >= r.ini && d <= (r.fim || r.ini)) { fi++; const x = pD(d); x.setDate(x.getDate() - x.getDay()); semanas.add(iso(x)); } });
    if (r.tipo === 'ausencia' && r.sub === 'Atestado médico') at += sobrepoe(r.ini, r.fim || r.ini, i0, f0);
    if (r.tipo === 'medida' && r.sub === 'Suspensão' && r.ini) sus += sobrepoe(r.ini, fimReg(r), i0, f0);
    if (r.tipo === 'ferias' && !r.historico) fer += sobrepoe(r.ini, fimReg(r), i0, f0);
    if (r.tipo === 'ponto' && r.data >= i0 && r.data <= f0) { const mn = +r.minutos || 0; if (r.sub === 'Atraso' || r.sub === 'Saída antecipada') mAtr += mn; if (r.sub === 'Hora extra 50%') mHe50 += mn; if (r.sub === 'Hora extra 100%') mHe100 += mn; }
  });
  man = man || {};
  const L = { diasC, fi, dsr: semanas.size, sus, fer, at, mAtr, mHe50, mHe100, salario: vd * diasC, he50: vh * 1.5 * mHe50 / 60, he100: vh * 2 * mHe100 / 60, outrosP: num(man.outrosP),
    dFaltas: vd * (fi + semanas.size), dAtr: vh * mAtr / 60, dSus: vd * sus, vt: ct(c).vt === 'Sim' ? 0.06 * vd * diasC : 0, adiant: num(man.adiant), outrosD: num(man.outrosD), obs: man.obs || '' };
  L.prov = L.salario + L.he50 + L.he100 + L.outrosP; L.desc = L.dFaltas + L.dAtr + L.dSus + L.vt + L.adiant + L.outrosD; L.liq = L.prov - L.desc;
  return L;
}

/* ---------- telas ---------- */
const PERFIS = { ADMIN: 'Administrador', DP: 'Departamento Pessoal', GERENCIA: 'Gerência', COLAB: 'Colaborador (portal)' };
/* base de permissões: 0 = sem acesso · 1 = ver · 2 = ver e editar (Configurações → Perfis e permissões) */
const PERM_MODS = [['tarefas','Tarefas (2 = vê todas; 1 = só as suas)'], ['salarios','Cargos e salários'], ['inicio', 'Início e notificações'], ['solicitacoes', 'Chamados (2 = atender todos; 1 = só os próprios)'], ['avisos', 'Mural de avisos (publicar)'], ['pessoas', 'Pessoas: diretório, organograma e cadastros'], ['sensiveis', 'Dados sensíveis (CPF, salário, banco, endereço)'], ['documentos', 'Documentos e pastas'], ['ausencias', 'Ausências e férias'], ['ponto', 'Ponto e escalas'], ['disciplinar', 'Medidas disciplinares'], ['folha', 'Folha de pagamento'], ['config', 'Configurações da empresa e feriados'], ['acessos', 'Usuários, acessos e convites'], ['denuncias', 'Canal de denúncias (ver e tratar)'], ['recrutamento', 'Recrutamento: vagas e candidatos (1 = ver e requisitar vagas)']];
const PERM_DEF = {
  DP: { tarefas: 2, salarios: 2, inicio: 2, solicitacoes: 2, avisos: 2, pessoas: 2, sensiveis: 2, documentos: 2, ausencias: 2, ponto: 2, disciplinar: 2, folha: 2, config: 2, acessos: 0, denuncias: 0, recrutamento: 2 },
  GERENCIA: { tarefas: 1, salarios: 0, inicio: 1, solicitacoes: 1, avisos: 0, pessoas: 1, sensiveis: 0, documentos: 0, ausencias: 1, ponto: 1, disciplinar: 0, folha: 0, config: 0, acessos: 0, denuncias: 0, recrutamento: 1 }
};
const PORTAL_DEF = { meusDados: 1, meusDocs: 1, minhasFerias: 1, minhasOcorr: 1, minhaEscala: 1, chamados: 1, denuncias: 1 };
const PORTAL_ITENS = [['meusDados', 'Ver os próprios dados cadastrais'], ['meusDocs', 'Ver e baixar os próprios documentos da pasta'], ['minhasFerias', 'Ver férias (períodos, saldo e programação)'], ['minhasOcorr', 'Ver as próprias ocorrências (faltas, atestados, ponto, medidas)'], ['minhaEscala', 'Ver a própria escala do mês'], ['chamados', 'Abrir chamados ao DP'], ['denuncias', 'Canal de denúncias']];
const COL = () => !!(S.user && S.user.perfil === 'COLAB');
const ADM = () => !!(S.user && (S.user.dono || S.user.adm || S.user.perfil === 'ADMIN'));
function pode(mod, n = 1) {
  if (!S.user) return false; if (ADM()) return true;
  if (COL()) { const pc = Object.assign({}, PORTAL_DEF, ((S.cfg || {}).portal) || {}); return mod === 'inicio' || (mod === 'solicitacoes' && n <= 1 && pc.chamados) || (mod === 'avisos' && n <= 1); }
  const v = (((S.cfg || {}).permissoes || {})[S.user.perfil] || {})[mod]; return (v != null && v !== '' ? +v : ((PERM_DEF[S.user.perfil] || {})[mod] || 0)) >= n;
}
const portal = k => COL() && !!Object.assign({}, PORTAL_DEF, ((S.cfg || {}).portal) || {})[k];
const RO = () => !!S.ro;
const SENS = () => pode('sensiveis', 1);
const GER = () => RO();
/* ---------- navegação: menu lateral com grupos e submenus ---------- */
const MODS = [
  { k: 'inicio', t: 'Início', i: 'home', pm: 'inicio', c: 1 },
  { k: 'meu', t: 'Meu espaço', i: 'users', c: 1, so: 'c', tabs: [['', 'Meus dados', 0, 0, 'meusDados'], ['documentos', 'Meus documentos', 0, 0, 'meusDocs'], ['ferias', 'Minhas férias', 0, 0, 'minhasFerias'], ['ocorrencias', 'Minhas ocorrências', 0, 0, 'minhasOcorr'], ['escala', 'Minha escala', 0, 0, 'minhaEscala']] },
  { k: 'solicitacoes', t: 'Solicitações', i: 'chat', pm: 'solicitacoes', c: 1, tabs: [['', 'Chamados ao DP e RH', 0, 0, 'chamados'], ['avisos', 'Mural de avisos', 0, 0, 1]] },
  { k:'tarefas', t:'Tarefas', i:'check', pm:'tarefas', tabs:[['','Minhas tarefas'],['quadro','Quadro'],['equipe','Todas as tarefas',2]] },
  { k:'salarios', t:'Cargos e salários', i:'money', pm:'salarios', tabs:[['','Painel salarial'],['remuneracao','Salários e remuneração'],['cargos','Cargos e níveis'],['tabela','Tabela salarial'],['reajustes','Reajustes e simulação']] },
  { k: 'recrutamento', t: 'Recrutamento', i: 'search', pm: 'recrutamento', tabs: [['', 'Vagas'], ['candidatos', 'Candidatos', 2], ['agenda', 'Agenda', 2], ['portal', 'Portal de vagas', 2]] },
  { k: 'pessoas', t: 'Pessoas', i: 'users', pm: 'pessoas', tabs: [['', 'Diretório'], ['organograma', 'Organograma'], ['relatorios', 'Relatórios'], ['administracao', 'Administração de acessos', 0, 'acessos']] },
  { k: 'documentos', t: 'Documentos', i: 'folder', pm: 'documentos', tabs: [['', 'Documentos dos colaboradores'], ['pendencias', 'Pendências']] },
  { k: 'ausencias', t: 'Ausências e férias', i: 'cal', pm: 'ausencias', tabs: [['', 'Calendário'], ['lancadas', 'Férias lançadas'], ['ferias', 'Saldos de férias'], ['lancamentos', 'Lançamentos'], ['solicitacoes', 'Solicitações']] },
  { k: 'ponto', t: 'Ponto e escalas', i: 'clock', pm: 'ponto', tabs: [['', 'Escala do mês'], ['horarios', 'Horários e folgas'], ['ocorrencias', 'Ocorrências de ponto']] },
  { k: 'disciplinar', t: 'Medidas disciplinares', i: 'gavel', pm: 'disciplinar', tabs: [['', 'Medidas'], ['historico', 'Histórico por colaborador']] },
  { k: 'folha', t: 'Folha de pagamento', i: 'money', pm: 'folha', tabs: [['', 'Prévia do mês'], ['fechamentos', 'Fechamentos']] },
  { k: 'denuncias', t: 'Canal de denúncias', i: 'shield', pm: 'denuncias', c: 1, tabs: [['', 'Denúncias recebidas', 0, 'denuncias', 0], ['nova', 'Fazer uma denúncia', 0, 'x', 'denuncias'], ['acompanhar', 'Acompanhar denúncia', 0, 'x', 'denuncias']] },
  { k: 'config', t: 'Configurações', i: 'gear', pm: 'config', tabs: [['', 'Usuários e acessos', 0, 'acessos'], ['permissoes', 'Perfis e permissões', 0, 'acessos'], ['empresa', 'Empresa'], ['feriados', 'Feriados']] }
];
// aba: [chave, título, -, permissão própria (ou 'x' = qualquer um que veja o módulo), item do portal do colaborador]
const tabPode = (M, t) => COL() ? (M.c && t[4] !== undefined && (t[4] === 1 || portal(t[4]))) : (t[3] === 'x' ? true : t[3] ? pode(t[3], t[2] || 1) : pode(M.pm, t[2] || 1));
const modPode = M => M.k==='salarios' ? pode('salarios',1)&&SENS() : COL() ? !!(M.c && (M.k === 'inicio' || abasDe(M).length)) : M.so === 'c' ? false : M.k === 'denuncias' ? true : (pode(M.pm, 1) || abasDe(M).length > 0 && (M.tabs || []).some(t => t[3] && t[3] !== 'x' && pode(t[3], 1)));
const ALIAS = { painel: 'inicio', colaboradores: 'pessoas', acessos: 'config' };
const abasDe = M => (M.tabs || []).filter(t => tabPode(M, t));
function shell(mod, sub) {
  const M = MODS.find(m => m.k === mod), tabs = abasDe(M), aberto = JSON.parse(ls.get('rhc_menu') || '{}'), tab = tabs.find(t => t[0] === (sub || ''));
  const grupo = m => { const T = abasDe(m), on = m.k === mod, open = on || aberto[m.k];
    return `<div class="grp ${on ? 'on' : ''} ${open && T.length ? 'open' : ''}" data-g="${m.k}"><a class="gh" href="#/${m.k}" data-gk="${m.k}" title="${h(m.t)}">${ic(m.i)}<span>${m.t}</span>${m.k === 'solicitacoes' ? '<em class="cnt" id="cntCh"></em>' : ''}${T.length ? `<i class="chev">${ic('right')}</i>` : ''}</a>
      ${T.length ? `<div class="gs">${T.map(([k, t]) => `<a href="#/${m.k}${k ? '/' + k : ''}" class="${on && (sub || '') === k ? 'on' : ''}">${t}</a>`).join('')}</div>` : ''}</div>`; };
  $('#app').innerHTML = `<div class="app">
    <aside class="side2" id="side"><a class="brand2" href="#/inicio"><img src="logo-r.png" alt=""><div><b>RH Construções</b><small>R Center Casa &amp; Construção</small></div></a><button class="recolhe" id="recolhe" title="Recolher / expandir menu">${ic('left')}</button>
      <nav class="nav2">${MODS.filter(modPode).map(grupo).join('')}</nav>
      <div class="me2"><button class="avbtn" id="me">${avt(S.user.nome, 'u:' + S.user.login)}<div><b>${h(titulo(S.user.nome).split(' ').slice(0, 2).join(' '))}</b><small>${S.user.dono ? 'Dono do sistema' : h(PERFIS[S.user.perfil] || '')}</small></div>${ic('right')}</button><div id="sync" class="sync"></div></div></aside>
    <div class="scrim" id="scrim"></div>
    <div class="wrap"><header class="mhead"><button class="btn ghost hamb" id="hamb">${ic('list')}</button><div class="ttl">${tab ? `<small>${M.t}</small>` : ''}<h1>${tab ? tab[1] : M.t}</h1></div>${tabs.length > 1 ? `<nav class="mtabs2">${tabs.map(([k, t]) => `<a href="#/${M.k}${k ? '/' + k : ''}" class="${(sub || '') === k ? 'on' : ''}">${t}</a>`).join('')}</nav>` : ''}${COL() || !pode('pessoas', 1) ? '' : `<div class="gsearch" id="gsw">${ic('search')}<input id="gq" placeholder="Buscar pessoa..." autocomplete="off" spellcheck="false"><kbd>Ctrl K</kbd><div class="gres" id="gres"></div></div>`}<div class="hact" id="hact"></div><button class="bell" id="bell" title="Notificações">${ic('bell')}<em id="bellN"></em></button></header>
    <main class="main" id="view"></main></div></div>`;
  pendUI(); notifUI(); R6.schedule(); buscaGlobal();
  $$('.gh').forEach(a => a.onclick = e => { if (document.body.classList.contains('mini2') && innerWidth > 900) return; const k = a.dataset.gk, g = a.closest('.grp'); if (!abasDe(MODS.find(m => m.k === k)).length) return; if (k === mod) { e.preventDefault(); g.classList.toggle('open'); } aberto[k] = g.classList.contains('open') || k !== mod; ls.set('rhc_menu', JSON.stringify(aberto)); });
  $('#recolhe').onclick = () => { const on = !document.body.classList.contains('mini2'); document.body.classList.toggle('mini2', on); ls.set('rhc_mini', on ? '1' : ''); };
  const side = $('#side'); $('#hamb').onclick = () => document.body.classList.toggle('menu-on'); $('#scrim').onclick = () => document.body.classList.remove('menu-on');
  $$('.nav2 a').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') !== '#/' + mod || !a.classList.contains('gh')) document.body.classList.remove('menu-on'); }));
  $('#bell').onclick = e => { e.stopPropagation(); abrirNotif(); };
  $('#me').onclick = e => { e.stopPropagation(); const old = $('.umenu'); if (old) return old.remove();
    const m = document.createElement('div'); m.className = 'umenu';
    m.innerHTML = `<div class="uh">${avt(S.user.nome, 'u:' + S.user.login)}<div><b>${h(titulo(S.user.nome))}</b><span>${h(S.user.login)} · ${S.user.dono ? 'Dono' : PERFIS[S.user.perfil] || 'Departamento Pessoal'}</span></div></div>
      <a href="#" data-f>${ic('camera')} Trocar minha foto</a>${S.user.adm ? `<a href="#/config">${ic('key')} Usuários e acessos</a>` : ''}${S.user.dono ? '' : `<a href="#" data-s>${ic('shield')} Trocar minha senha</a>`}<a href="#" data-o>${ic('out')} Sair</a>`;
    document.body.appendChild(m); const fecha = () => { m.remove(); document.removeEventListener('click', fecha); }; setTimeout(() => document.addEventListener('click', fecha), 0);
    $('[data-f]', m).onclick = ev => { ev.preventDefault(); fotoEscolher('u:' + S.user.login, () => route()); };
    const s = $('[data-s]', m); if (s) s.onclick = ev => { ev.preventDefault(); trocarSenha(false); }; $('[data-o]', m).onclick = ev => { ev.preventDefault(); sair(); }; };
}
/* fotos (miniaturas guardadas no servidor) */
S.fotos = (() => { try { return JSON.parse(ls.get('rhc_fotos') || '{}'); } catch (e) { return {}; } })();
let FOTOS_EM = 0;
async function carregarFotos() { return S.fotos; }
async function carregarFotos_old(forcar) { if (!forcar && Date.now() - FOTOS_EM < 300000) return S.fotos; try { const j = await api('ccFotos'); const o = {}; (j.fotos || []).forEach(x => { o[x.id] = x.f; }); S.fotos = o; FOTOS_EM = Date.now(); ls.set('rhc_fotos', JSON.stringify(o)); } catch (e) {} return S.fotos; }
const avt = (nome, id, cls) => { const f = id && S.fotos[id]; return `<div class="av ${cls || ''}${f ? ' foto' : ''}"${f ? ` style="background-image:url('${f}')"` : ''}>${f ? '' : h(ini(nome))}</div>`; };
function fotoEscolher(id, pronto) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return;
    try { const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Não consegui ler essa imagem.')); i.src = URL.createObjectURL(f); });
      const L = Math.min(img.width, img.height), cv = document.createElement('canvas'); cv.width = cv.height = 220;
      cv.getContext('2d').drawImage(img, (img.width - L) / 2, (img.height - L) / 2.6, L, L, 0, 0, 220, 220);
      const d = cv.toDataURL('image/jpeg', 0.82); S.fotos[id] = d; ls.set('rhc_fotos', JSON.stringify(S.fotos)); if (pronto) pronto();
      await api('ccFotoSalvar', { id, foto: d }); toast('Foto atualizada'); } catch (e) { toast(e.message, true); } };
  inp.click();
}
/* avisos, lembretes e chamados */
let ITENS_EM = 0;
async function carregarItens(forcar) { await tudo(forcar); return S.itens; }
let taskQueue=Promise.resolve();
async function salvarItem(x) {
  x = Object.assign({}, x); const me = String(S.user.login).toLowerCase(); if (!x.id) { x.id = novoId(); x.dono = me; x.donoNome = S.user.nome; x.criadoEm = new Date().toISOString(); }
  x.atualizadoEm = new Date().toISOString(); x.atualizadoPor = S.user.nome; S.itens = (S.itens || []).filter(y => y.id !== x.id).concat([x]); cacheGravar(); notifUI();
  if(x.k==='tarefa'){
    const prev=taskQueue, token=S.token;
    taskQueue=bg(async()=>{await prev;if(token!==S.token)return;
      const j=await api('ccItemSalvar',{item:x});
      if(token===S.token&&PEND<=1&&j.itens){S.itens=j.itens;notifUI()}
    },'tarefa');return S.itens;
  }
  bg(async () => { const j = await api('ccItemSalvar', { item: x }); if (PEND <= 1) { S.itens = j.itens || S.itens; notifUI(); } }, x.k); return S.itens;
}
async function excluirItem(id) { S.itens = (S.itens || []).filter(y => y.id !== id); cacheGravar(); notifUI(); bg(() => api('ccItemExcluir', { id }), 'exclusão'); }
const itens = k => (S.itens || []).filter(x => x.k === k);
/* notificações: calculadas do que existe no sistema; "lida" fica guardada neste aparelho */
function notificacoes() {
  const N = [], me = String(S.user.login).toLowerCase(), hj = hoje(), A = ativos(S.colabs || []);
  itens('chamado').forEach(x => { if (x.status === 'Concluído' && x.dono !== me) return; const ult = (x.msgs || []).slice(-1)[0]; if (x.atualizadoPor && norm(x.atualizadoPor) !== norm(S.user.nome)) N.push({ id: 'ch' + x.id + x.atualizadoEm, i: 'chat', t: (GER() || x.dono === me) ? `Chamado “${x.titulo}”: ${x.status || 'Aberto'}` : `Chamado de ${titulo(x.donoNome)}: ${x.titulo}`, s: ult ? titulo(ult.por) + ': ' + ult.t : x.tipo, h: '#/solicitacoes', em: x.atualizadoEm }); });
  itens('aviso').forEach(x => { if ((x.ate && x.ate < hj) || !avisoMeu(x)) return; N.push({ silent: (x.atualizadoPor ? norm(x.atualizadoPor)===norm(S.user.nome) : x.dono===me), id: 'av' + x.id + x.atualizadoEm, i: 'bell', t: 'Aviso: ' + x.titulo, s: titulo(x.donoNome), h: '#/solicitacoes/avisos', em: x.atualizadoEm }); });
  itens('lembrete').forEach(x => { if (!x.feito && x.data && x.data <= hj) N.push({ silent: (x.atualizadoPor ? norm(x.atualizadoPor)===norm(S.user.nome) : x.dono===me), id: 'lb' + x.id + x.data, i: 'clock', t: 'Lembrete: ' + x.titulo, s: x.data < hj ? 'desde ' + br(x.data) : 'hoje' + (x.hora ? ' às ' + x.hora : ''), h: '#/inicio', em: x.data + 'T00:00' }); });
  A.forEach(c => { const n = (c.pessoal || {}).nasc; if (n && n.slice(5) === hj.slice(5)) N.push({ id: 'an' + c.id + hj, i: 'cake', t: 'Aniversário hoje: ' + titulo(c.nome), s: 'faz ' + (+hj.slice(0, 4) - +n.slice(0, 4)) + ' anos', h: '#/colaborador/' + c.id, em: hj });
    const a = ct(c).admissao; if (a && a.slice(5) === hj.slice(5) && a < hj) N.push({ id: 'tc' + c.id + hj, i: 'home', t: titulo(c.nome) + ' completa ' + (+hj.slice(0, 4) - +a.slice(0, 4)) + ' ano(s) de casa', s: 'hoje', h: '#/colaborador/' + c.id, em: hj });
    const e = experiencia(c); if (e && pode('pessoas', 2)) [['1º período da experiência', e.v1], ['Fim da experiência', e.v2]].forEach(([t, d]) => { const k = diasAte(d); if (k != null && k >= 0 && k <= 5) N.push({ id: 'ex' + c.id + d, i: 'clock', t: t + ': ' + titulo(c.nome), s: k === 0 ? 'vence hoje' : 'vence em ' + k + ' dia(s) · ' + br(d), h: '#/colaborador/' + c.id, em: d }); }); });
  itens('solic').forEach(x => { if (pode('ausencias', 2) && x.status === 'Pendente') N.push({ silent: (x.atualizadoPor ? norm(x.atualizadoPor)===norm(S.user.nome) : x.dono===me), id: 'so' + x.id, i: 'plane', t: 'Solicitação de ' + (x.tipo === 'Férias' ? 'férias' : String(x.sub || 'ausência').toLowerCase()) + ': ' + titulo(cBy(x.colab).nome), s: 'pedida por ' + titulo(x.donoNome || '') + ' · ' + br(x.ini), h: '#/ausencias/solicitacoes', em: x.criadoEm }); else if (x.dono === me && x.status !== 'Pendente' && x.decisao) N.push({ silent: (x.atualizadoPor ? norm(x.atualizadoPor)===norm(S.user.nome) : x.dono===me), id: 'sd' + x.id + x.status, i: x.status === 'Aprovada' ? 'check' : 'bad', t: x.tipo + ' de ' + titulo(cBy(x.colab).nome) + ': ' + x.status.toLowerCase(), s: (x.decisao.obs || 'por ' + titulo(x.decisao.por)), h: '#/ausencias/solicitacoes', em: x.decisao.em }); });
  if (pode('recrutamento', 2)) todasEnt().forEach(e => { if (e.data === hj && ['Agendada', 'Confirmada'].includes(e.status)) N.push({ id: 'en' + e.id + e.data + e.ini, i: 'cal', t: 'Entrevista hoje às ' + e.ini + ': ' + titulo(e._c.nome), s: e.tipo + ' · ' + e.modo, h: '#/recrutamento/agenda', em: hj + 'T' + e.ini }); });
  R6.notes(N);
  const lidas = JSON.parse(ls.get('rhc_lidas_' + me) || '{}');
  return N.map(x => Object.assign(x, { nova: !lidas[x.id] })).sort((a, b) => (b.nova - a.nova) || String(b.em).localeCompare(String(a.em)));
}
function notifUI() {
  const b = $('#bellN'); if (!b || !S.colabs) return; const ns6=notificacoes(); R6.alerts(ns6); const n = ns6.filter(x => x.nova).length; b.textContent = n > 9 ? '9+' : n || ''; b.style.display = n ? '' : 'none';
  const c = $('#cntCh'); if (c) { const ab = itens('chamado').filter(x => x.status !== 'Concluído').length; c.textContent = ab || ''; c.style.display = ab ? '' : 'none'; }
}
function abrirNotif() {
  const old = $('.npop'); if (old) return old.remove();
  const N = notificacoes(), me = String(S.user.login).toLowerCase(), p = document.createElement('div'); p.className = 'npop';
  p.innerHTML = `<div class="nh"><b>Notificações</b><span class="spacer"></span>${N.some(x => x.nova) ? '<a href="#" data-l>marcar todas como lidas</a>' : ''}</div><div class="nl">${N.length ? N.slice(0, 40).map(x => `<a href="${x.h}" class="${x.nova ? 'nova' : ''}" data-id="${h(x.id)}"><span class="ni">${ic(x.i)}</span><div><b>${h(x.t)}</b><small>${h(x.s || '')}</small></div></a>`).join('') : '<div class="empty">Nada por aqui.</div>'}</div>`;
  document.body.appendChild(p);
  R6.controls(p);
  const marca = ids => { const l = JSON.parse(ls.get('rhc_lidas_' + me) || '{}'); ids.forEach(i => { l[i] = 1; }); ls.set('rhc_lidas_' + me, JSON.stringify(l)); notifUI(); };
  $$('.nl a', p).forEach(a => a.onclick = () => { marca([a.dataset.id]); p.remove(); });
  const l = $('[data-l]', p); if (l) l.onclick = e => { e.preventDefault(); marca(N.map(x => x.id)); p.remove(); };
  const fecha = e => { if (!p.contains(e.target)) { p.remove(); document.removeEventListener('click', fecha); } }; setTimeout(() => document.addEventListener('click', fecha), 0);
}
const acoes = html => { const a = $('#hact'); if (a) a.innerHTML = html || ''; };
function route() {
  if (/^#\/(denuncia|acompanhar|convite|vagas|candidatura|admissao)(\/|$)/.test(location.hash)) { rotaPublica(); return; }
  if (NA_VAGAS()) { portalVagasPublico(new URLSearchParams(location.search).get('id') || ''); return; }
  if (!S.token || !S.user) return telaLogin();
  let [r, a, b] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/').map(decodeURIComponent);
  r = ALIAS[r] || r;
  if (r === 'colaborador') { if (!pode('pessoas', 1)) { location.hash = '#/inicio'; return; } S.ro = !pode('pessoas', 2); shell('pessoas', ''); window.scrollTo(0, 0); return pgPerfil(a || ''); }
  if (r === 'recrutamento' && a === 'candidato' && b && pode('recrutamento', 2)) { S.ro = false; shell('recrutamento', 'candidatos'); window.scrollTo(0, 0); return pgFichaCand(b); }
  if (r === 'recrutamento' && a === 'vaga' && b && pode('recrutamento', 1)) { S.ro = !pode('recrutamento', 2); shell('recrutamento', ''); window.scrollTo(0, 0); return pgVagaPipeline(b); }
  if (!MODS.some(m => m.k === r)) r = 'inicio';
  { const M = MODS.find(m => m.k === r), T = abasDe(M); if (!modPode(M)) { r = 'inicio'; a = ''; } else if (M.tabs && !T.some(t => t[0] === (a || ''))) { if (!T.length) { r = 'inicio'; a = ''; } else a = T[0][0]; } }
  { const M = MODS.find(m => m.k === r), t = (M.tabs || []).find(x => x[0] === (a || '')); S.ro = COL() || !pode(t && t[3] && t[3] !== 'x' ? t[3] : M.pm, 2); }
  shell(r, a || ''); window.scrollTo(0, 0);
  const fn = PAGINAS[r + (a ? '/' + a : '')] || PAGINAS[r]; fn(b || '');
}
window.addEventListener('hashchange', () => { if (SUJO && !confirm('Há alterações não salvas. Sair sem salvar?')) return; SUJO = false; $$('.umenu,.npop').forEach(u => u.remove()); route(); });
function sk(n) { return Array.from({ length: n }, () => '<div class="sk" style="height:64px;margin-bottom:10px"></div>').join(''); }
const erroV = e => { $('#view').innerHTML = `<div class="card empty">${h(e.message || e)}</div>`; };
function mesNav(onMuda, extra) { // seletor de mês
  return { html: `<div class="mesnav"><button class="btn ghost sm" data-mp>${ic('left')}</button><b>${mesNome(S.mes)}</b><button class="btn ghost sm" data-mn>${ic('right')}</button></div>${extra || ''}`,
    ligar: el => { $('[data-mp]', el).onclick = () => { S.mes = mesMais(S.mes, -1); onMuda(); }; $('[data-mn]', el).onclick = () => { S.mes = mesMais(S.mes, 1); onMuda(); }; } };
}
const colabSel = (id, sel, todos) => `<select class="input" id="${id}">${todos ? '<option value="">Todos os colaboradores</option>' : '<option value="">Escolha o colaborador</option>'}${(todos ? S.colabs : ativos(S.colabs)).slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => `<option value="${h(c.id)}" ${sel === c.id ? 'selected' : ''}>${h(titulo(c.nome))}</option>`).join('')}</select>`;
const linkC = c => `<a href="#/colaborador/${encodeURIComponent(c.id)}" class="who" style="text-decoration:none;color:inherit">${avt(c.nome, 'c:' + c.id)}<div><b>${h(titulo(c.nome))}</b><span>${h(titulo(ct(c).cargo || ''))}</span></div></a>`;

/* login */
function telaLogin(msg) {
  $('#app').innerHTML = `<div class="login">
    <div class="login-art"><img class="login-logo" src="logo.png" alt="R Center Casa &amp; Construção">
      <div><h1>RH Construções</h1><p>O Departamento Pessoal da R Center Casa &amp; Construção em um só lugar.</p>
      <ul><li>${ic('users')} Cadastro no padrão do eSocial e pasta individual</li><li>${ic('plane')} Férias, faltas, atestados e licenças</li><li>${ic('clock')} Escala do mês e ocorrências de ponto</li><li>${ic('gavel')} Advertências e suspensões com documento pronto</li><li>${ic('money')} Prévia da folha para conferência</li></ul></div>
      <small style="opacity:.6">Grupo R Center · uso interno · dados protegidos pela LGPD</small></div>
    <div class="login-box"><form class="login-card" id="fLogin"><h2>Entrar</h2><p class="muted">Entre com o login e a senha que o administrador criou para você.</p>
      ${msg ? `<div class="note" style="background:var(--bad-bg);color:var(--bad);margin-bottom:14px">${h(msg)}</div>` : ''}
      <div class="field"><label>Login</label><input class="input" name="login" autocomplete="username" required></div>
      <div class="field"><label>Senha</label><input class="input" name="senha" type="password" autocomplete="current-password" required></div>
      <button class="btn primary block" style="margin-top:6px" data-busy="Entrando...">Entrar</button><div class="loginlinks"><a href="vagas.html">${ic('search')} Trabalhe conosco</a><a href="#/denuncia">${ic('shield')} Canal de denúncias</a><a href="#/acompanhar">Acompanhar denúncia</a></div></form></div></div>`;
  $('#fLogin').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target), b = $('button', e.target); rodar(b, async () => {
    const j = await api('ccLogin', { login: fd.get('login').trim(), senha: fd.get('senha') });
    S.token = j.token; S.user = j.user; ls.set('rhc_token', j.token); ls.set('rhc_user', JSON.stringify(j.user));
    route(); if (S.user.trocar) trocarSenha(true);
  }); };
}
function sair(expirou) { R6.reset(); if (S.token && !expirou) api('ccSair', {}).catch(() => {}); S.token = ''; S.user = null; S.colabs = null; ls.del('rhc_token'); ls.del('rhc_user'); telaLogin(expirou ? 'Sua sessão expirou. Entre novamente.' : ''); }

/* início */
async function pgInicio() {
  const v = $('#view'); v.innerHTML = sk(3);
  let L; try { L = await tudo(); } catch (e) { return erroV(e); }
  const A = ativos(L), hj = hoje(), ano = +hj.slice(0, 4), nome1 = titulo(S.user.nome).split(' ')[0], me = String(S.user.login).toLowerCase(), G = GER();
  acoes('');
  const cel = []; A.forEach(c => {
    [['nasc', (c.pessoal || {}).nasc, 'cake'], ['casa', ct(c).admissao, 'home']].forEach(([k, d, i]) => { if (!d) return;
      let p = ano + d.slice(4); if (p < hj) p = (ano + 1) + d.slice(4); const n = diasAte(p), anos = +p.slice(0, 4) - +d.slice(0, 4);
      if (n <= 31 && (k === 'nasc' || anos > 0)) cel.push({ c, d: p, n, i, k, t: k === 'nasc' ? 'Aniversário · ' + anos + ' anos' : anos + (anos > 1 ? ' anos' : ' ano') + ' de empresa' }); }); });
  cel.sort((a, b) => a.n - b.n);
  const exp = []; A.forEach(c => { const e = experiencia(c); if (!e) return; [['1º período', e.v1], ['Efetivação', e.v2]].forEach(([t, d]) => { const n = diasAte(d); if (n != null && n >= -3 && n <= 30) exp.push({ c, t, d, n }); }); }); exp.sort((a, b) => a.n - b.n);
  const fora = A.map(c => ({ c, m: foraHoje(c) })).filter(x => x.m);
  const fer = []; if (!G) A.forEach(c => periodos(c).forEach(p => { if (p.st === 'vencida' || (p.st === 'concessivo' && diasAte(p.inicioAte) <= 90)) fer.push({ c, p }); })); fer.sort((a, b) => a.p.inicioAte.localeCompare(b.p.inicioAte));
  const prox = (S.regs || []).filter(r => r.tipo === 'ferias' && !r.historico && r.ini > hj && diasAte(r.ini) <= 45).sort((a, b) => a.ini.localeCompare(b.ini));
  const inc = G ? [] : A.filter(c => completo(c) < 100);
  const avisos = itens('aviso').filter(x => (!x.ate || x.ate >= hj) && avisoVejo(x)).sort((a, b) => (!!b.fixo - !!a.fixo) || String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const lemb = itens('lembrete').sort((a, b) => (!!a.feito - !!b.feito) || String(a.data || '9').localeCompare(String(b.data || '9')));
  const chs = itens('chamado').filter(x => x.status !== 'Concluído').sort((a, b) => String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));
  const li = (c, dir, sub) => `<a class="li" href="#/colaborador/${encodeURIComponent(c.id)}">${avt(c.nome, 'c:' + c.id)}<div class="t"><b>${h(titulo(c.nome))}</b><span>${sub}</span></div>${dir}</a>`;
  const card = (i, t, corpo, extra, cls) => `<div class="card hc ${cls || ''}"><div class="card-h"><span class="hi">${ic(i)}</span><h3>${t}</h3><span class="spacer"></span>${extra || ''}</div><div class="hb">${corpo}</div></div>`;
  const vazio = t => `<div class="vz">${t}</div>`;
  const kp = (h_, i, n, t, cls) => `<a class="kpi ${cls || ''}" href="${h_}"><div class="ic">${ic(i)}</div><div><b>${n}</b><span>${t}</span></div></a>`;
  v.innerHTML = `<div class="hero">${avt(S.user.nome, 'u:' + S.user.login, 'lg')}<div class="ht"><h2>Olá, ${h(nome1)}!</h2><span>${cap(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))} · R Center Casa &amp; Construção</span></div><span class="spacer"></span>
      <div class="qa"><button class="btn primary" data-q="ch">${ic('chat')} Abrir chamado</button>${G ? '' : `<button class="btn" data-q="au">${ic('cal')} Registrar ausência</button><button class="btn" data-q="fe">${ic('plane')} Programar férias</button><button class="btn" data-q="nc">${ic('plus')} Novo colaborador</button>`}</div></div>
    <div class="kpis k6">
      ${kp('#/pessoas', 'users', A.length, 'colaboradores ativos')}${kp('#/ausencias', 'cal', fora.length, 'fora hoje', 'o')}${kp('#/solicitacoes', 'chat', chs.length, G ? 'meus chamados em aberto' : 'chamados em aberto', 'g')}
      ${kp(G ? '#/pessoas' : '#/pessoas', 'clock', exp.filter(x => x.n >= 0 && x.n <= 20).length, 'experiências vencendo')}${G ? kp('#/ausencias', 'plane', prox.length, 'saídas de férias em 45 dias', 'w') : kp('#/ausencias/ferias', 'plane', fer.length, 'férias para programar', 'w')}${G ? kp('#/pessoas', 'cake', cel.filter(x => x.k === 'nasc' && x.n <= 7).length, 'aniversários na semana', 'o') : kp('#/documentos/pendencias', 'alert', inc.length, 'cadastros incompletos', 'w')}
    </div>
    ${!L.length && !G ? `<div class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Comece trazendo a equipe do Quadro</b><div class="muted">Importa as pessoas que já estão no quadro da Casa &amp; Construção.</div></div><button class="btn primary" id="imp" data-busy="Importando...">${ic('import')} Importar do Quadro</button></div>` : ''}
    <div class="hgrid">
      <div class="hcol">
        ${card('pin', 'Mural de avisos', avisos.length ? avisos.slice(0, 4).map(x => `<div class="aviso ${x.fixo ? 'fixo' : ''}" data-av="${h(x.id)}"><b>${x.fixo ? ic('pin') : ''}${h(x.titulo)}</b><p>${h(x.texto || '').slice(0, 220)}${(x.texto || '').length > 220 ? '…' : ''}</p><small>${h(titulo(x.donoNome))} · ${new Date(x.criadoEm).toLocaleDateString('pt-BR')}</small></div>`).join('') : vazio('Nenhum aviso publicado.'), (!pode('avisos', 2) ? '' : `<button class="btn sm" id="nAv">${ic('plus')} Novo</button>`) + `<a class="btn ghost sm" href="#/solicitacoes/avisos">ver todos</a>`)}
        ${card('chat', G ? 'Meus chamados' : 'Chamados em aberto', chs.length ? chs.slice(0, 5).map(x => `<a class="li" href="#/solicitacoes" data-ch="${h(x.id)}"><span class="cht ${stCls(x.status)}">${ic('chat')}</span><div class="t"><b>${h(x.titulo)}</b><span>${h(x.tipo)} · ${h(titulo(x.donoNome))} · ${new Date(x.atualizadoEm).toLocaleDateString('pt-BR')}</span></div><span class="badge ${stCls(x.status)}">${h(x.status || 'Aberto')}</span></a>`).join('') : vazio('Nenhum chamado em aberto.'), `<a class="btn ghost sm" href="#/solicitacoes">ver todos</a>`)}
      </div>
      <div class="hcol">
        ${card('cake', 'Próximas celebrações', cel.length ? cel.slice(0, 8).map(x => li(x.c, `<span class="badge ${x.n === 0 ? 'b-acc' : ''}">${x.n === 0 ? 'Hoje!' : x.d.slice(8) + '/' + x.d.slice(5, 7)}</span>`, `${ic(x.i)} ${h(x.t)}`)).join('') : vazio('Nenhuma celebração nos próximos 30 dias.'))}
        ${card('clock', 'Período de experiência', exp.length ? exp.slice(0, 6).map(x => li(x.c, `<span class="badge ${x.n < 0 ? 'b-bad' : x.n <= 5 ? 'b-warn' : 'b-info'}">${x.n < 0 ? 'venceu' : x.n === 0 ? 'hoje' : 'em ' + x.n + ' dias'}</span>`, `${x.t} · ${br(x.d)}`)).join('') : vazio('Nenhum vencimento nos próximos 30 dias.'))}
      </div>
      <div class="hcol">
        ${card('note', 'Meus lembretes', (lemb.length ? lemb.slice(0, 8).map(x => `<div class="lemb ${x.feito ? 'ok' : ''} ${!x.feito && x.data && x.data < hj ? 'atr' : ''}"><input type="checkbox" data-lk="${h(x.id)}" ${x.feito ? 'checked' : ''}><div class="t" data-le="${h(x.id)}"><b>${h(x.titulo)}</b><span>${x.data ? (x.data === hj ? 'hoje' : br(x.data)) + (x.hora ? ' · ' + x.hora : '') : 'sem data'}</span></div></div>`).join('') : vazio('Anote aqui o que não pode esquecer.')), `<button class="btn sm" id="nLb">${ic('plus')} Novo</button>`)}
        ${card('cal', 'Quem está fora hoje', fora.length ? fora.map(x => li(x.c, `<span class="badge" style="background:${x.m.c};color:#fff;border:0">${h(x.m.s)}</span>`, h(x.m.t) + (x.m.r && fimReg(x.m.r) ? ' · volta ' + br(addD(fimReg(x.m.r), 1)) : ''))).join('') : vazio('Todo mundo trabalhando hoje.'))}
        ${card('plane', 'Férias', (fer.length || prox.length) ? fer.slice(0, 4).map(x => li(x.c, `<span class="badge ${x.p.st === 'vencida' ? 'b-bad' : 'b-warn'}">${x.p.st === 'vencida' ? 'vencida' : 'sair até ' + br(x.p.inicioAte)}</span>`, `${x.p.saldo} dias a gozar`)).join('') + prox.slice(0, 4).map(r => li(cBy(r.colab), `<span class="badge b-acc">${br(r.ini)}</span>`, `sai de férias · ${r.dias} dias`)).join('') : vazio('Nada pendente de férias.'))}
      </div>
    </div>
    ${inc.length ? card('alert', 'Cadastros para completar', inc.slice(0, 8).map(c => li(c, `<div class="prog"><i style="width:${completo(c)}%"></i></div>`, 'falta: ' + h(faltando(c).slice(0, 4).join(', ')) + (faltando(c).length > 4 ? '…' : ''))).join(''), `<a class="btn ghost sm" href="#/documentos/pendencias">ver todos</a>`, 'mt') : ''}`;
  R6.home(v);
  const q = k => $(`[data-q="${k}"]`); q('ch').onclick = () => formChamado(null);
  if (q('au')) { q('au').onclick = () => formAus(null, {}); q('fe').onclick = () => formFerias(null, {}); q('nc').onclick = () => novoColab(); }
  if ($('#imp')) $('#imp').onclick = e => importar(e.currentTarget);
  if ($('#nAv')) $('#nAv').onclick = () => formAviso(null);
  $('#nLb').onclick = () => formLembrete(null);
  $$('[data-av]').forEach(d => d.onclick = () => verAviso(itens('aviso').find(x => x.id === d.dataset.av)));
  $$('[data-ch]').forEach(a => a.onclick = e => { e.preventDefault(); verChamado(itens('chamado').find(x => x.id === a.dataset.ch)); });
  $$('[data-lk]').forEach(i => i.onchange = () => { const x = itens('lembrete').find(y => y.id === i.dataset.lk); i.closest('.lemb').classList.toggle('ok', i.checked); salvarItem(Object.assign({}, x, { feito: i.checked })).catch(e => toast(e.message, true)); });
  $$('[data-le]').forEach(d => d.onclick = () => formLembrete(itens('lembrete').find(y => y.id === d.dataset.le)));
}
const stCls = s => s === 'Concluído' ? 'b-ok' : s === 'Em andamento' ? 'b-info' : s === 'Aguardando' ? 'b-warn' : 'b-acc';
function formLembrete(x) {
  x = x || { k: 'lembrete', data: hoje() };
  const m = modal(x.id ? 'Lembrete' : 'Novo lembrete', `<div class="field"><label>O que lembrar</label><input class="input" id="lT" value="${h(x.titulo)}" placeholder="Ex.: cobrar ASO do Lucas"></div><div class="grid2"><div class="field"><label>Data</label><input class="input" type="date" id="lD" value="${h(x.data)}"></div><div class="field"><label>Hora (opcional)</label><input class="input" type="time" id="lH" value="${h(x.hora)}"></div></div><div class="muted" style="font-size:12px">Só você vê os seus lembretes. No dia, ele aparece nas notificações.</div>${x.id ? `<div style="margin-top:12px"><button class="btn sm danger" id="lDel">${ic('trash')} Excluir</button></div>` : ''}`, 'Salvar', async () => {
    const t = $('#lT', m).value.trim(); if (!t) throw new Error('Escreva o lembrete.');
    await salvarItem(Object.assign({}, x, { titulo: t, data: $('#lD', m).value, hora: $('#lH', m).value })); toast('Lembrete salvo'); if (location.hash.startsWith('#/inicio') || !location.hash) pgInicio(); });
  if ($('#lDel', m)) $('#lDel', m).onclick = async () => { m.remove(); await excluirItem(x.id); toast('Lembrete excluído'); pgInicio(); };
}
async function importar(btn) { await rodar(btn, async () => { const j = await api('ccImportarQuadro'); toast(j.importados ? j.importados + ' colaborador(es) importado(s) do Quadro' : 'Todos do quadro já estavam cadastrados'); await carregar(true); route(); }); }

/* lista */
async function pgLista() {
  const v = $('#view'), f = JSON.parse(ls.get('rhc_f') || '{}'); f.q = f.q || ''; f.sit = f.sit || 'ativos'; f.setor = f.setor || '';
  v.innerHTML = sk(5);
  let L; try { L = await tudo(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const setores = [...new Set(L.map(c => ct(c).setor).filter(Boolean))].sort();
  acoes(GER() ? '' : `<button class="btn" id="imp" data-busy="Importando..." title="Traz quem está no quadro da loja e ainda não tem cadastro">${ic('import')} Importar do Quadro</button><button class="btn" id="csv">${ic('down')} Excel</button><button class="btn primary" id="novo">${ic('plus')} Novo colaborador</button>`);
  v.innerHTML = `<div class="toolbar"><input class="input search" id="q" placeholder="Buscar por nome, CPF, cargo..." value="${h(f.q)}">
      <select class="input" id="sit"><option value="ativos">Ativos</option>${SITUACOES.map(s => `<option ${f.sit === s ? 'selected' : ''}>${s}</option>`).join('')}<option value="todos">Todos</option></select>
      <select class="input" id="set"><option value="">Todos os setores</option>${setores.map(s => `<option ${f.setor === s ? 'selected' : ''}>${h(s)}</option>`).join('')}</select><span class="badge" id="n"></span></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl ${!SENS() ? 'ger' : ''}"><thead><tr><th>Colaborador</th><th>Setor</th><th>Admissão</th><th>Tempo de casa</th><th>Situação</th><th>Hoje</th><th>Cadastro</th><th>Pasta</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  $('#sit').value = f.sit;
  let R = [];
  const draw = () => {
    const q = norm(f.q), qd = f.q.replace(/\D/g, '');
    R = L.filter(c => (f.sit === 'todos' || (f.sit === 'ativos' ? c.situacao !== 'Desligado' : (c.situacao || 'Ativo') === f.sit)) && (!f.setor || ct(c).setor === f.setor) && (!q || norm([c.nome, ct(c).cargo, ct(c).setor, ct(c).matricula].join(' ')).includes(q) || (qd.length >= 3 && String((c.docs || {}).cpf || '').replace(/\D/g, '').includes(qd))));
    $('#n').textContent = R.length + ' colaborador' + (R.length === 1 ? '' : 'es');
    $('#tb').innerHTML = R.length ? R.map(c => { const p = completo(c); return `<tr class="click" data-id="${h(c.id)}"><td><div class="who">${avt(c.nome, 'c:' + c.id)}<div><b>${h(titulo(c.nome))}</b><span>${h(titulo(ct(c).cargo || 'sem cargo'))}</span></div></div></td><td>${h(titulo(ct(c).setor || '—'))}</td><td>${br(ct(c).admissao)}</td><td>${h(tempoCasa(ct(c).admissao) || '—')}</td><td>${sitBadge(c.situacao)}</td><td>${(m => m ? `<span class="badge" style="background:${m.c};color:#fff;border:0" title="${h(m.t)}">${h(m.t)}</span>` : '<span class="faint">—</span>')(foraHoje(c))}</td><td><div style="display:flex;align-items:center;gap:8px"><div class="prog"><i style="width:${p}%;${p < 60 ? 'background:var(--warn)' : ''}"></i></div><small class="muted">${p}%</small></div></td><td><span class="badge">${ic('folder')} ${c._arquivos || 0}</span></td></tr>`; }).join('') : `<tr><td colspan="8" class="empty">${L.length ? 'Ninguém com esses filtros.' : 'Nenhum colaborador cadastrado ainda. Use “Importar do Quadro” ou “Novo colaborador”.'}</td></tr>`;
    $$('#tb tr[data-id]').forEach(tr => tr.onclick = () => { location.hash = '#/colaborador/' + encodeURIComponent(tr.dataset.id); });
  };
  const salvaF = () => ls.set('rhc_f', JSON.stringify(f));
  $('#q').oninput = e => { f.q = e.target.value; salvaF(); draw(); };
  $('#sit').onchange = e => { f.sit = e.target.value; salvaF(); draw(); };
  $('#set').onchange = e => { f.setor = e.target.value; salvaF(); draw(); };
  if ($('#novo')) { $('#novo').onclick = () => novoColab(); $('#imp').onclick = e => importar(e.currentTarget); $('#csv').onclick = () => exportar(R); }
  draw();
}
function novoColab() {
  modal('Novo colaborador', `<div class="field"><label>Nome completo</label><input class="input" id="nN" autofocus></div><div class="grid2"><div class="field"><label>Cargo / função</label><input class="input" id="nC"></div><div class="field"><label>Setor</label><input class="input" id="nS" list="dlSet"></div></div><datalist id="dlSet">${[...new Set((S.colabs || []).map(c => ct(c).setor).filter(Boolean))].map(s => `<option>${h(s)}</option>`).join('')}</datalist><div class="grid2"><div class="field"><label>Data de admissão</label><input class="input" type="date" id="nA"></div><div class="field"><label>CPF</label><input class="input" id="nCpf" inputmode="numeric"></div></div><div class="note">${ic('check')} Depois de criar, o cadastro completo e a pasta de documentos abrem na hora.</div>`,
    'Criar cadastro', async (m, b) => {
      const nome = $('#nN', m).value.trim(); if (nome.split(' ').length < 2) throw new Error('Informe o nome completo.');
      const cpf = $('#nCpf', m).value; if (cpf && !cpfOk(cpf)) throw new Error('CPF inválido.');
      const j = await api('ccSalvar', { colab: { nome, situacao: 'Ativo', contrato: { cargo: $('#nC', m).value.trim().toUpperCase(), setor: $('#nS', m).value.trim().toUpperCase(), admissao: $('#nA', m).value, tipo: 'CLT' }, docs: { cpf } } });
      S.colabs = null; location.hash = '#/colaborador/' + encodeURIComponent(j.colab.id);
    });
  const c = $('#nCpf'); c.oninput = () => { c.value = masks.cpf(c.value); };
}
function exportar(R) {
  const cols = [['Nome', c => c.nome], ['Situação', c => c.situacao], ['Cargo', c => ct(c).cargo], ['Setor', c => ct(c).setor], ['Admissão', c => br(ct(c).admissao)], ['Matrícula', c => ct(c).matricula], ['Salário', c => ct(c).salario], ['CPF', c => (c.docs || {}).cpf], ['RG', c => (c.docs || {}).rg], ['PIS', c => (c.docs || {}).pis], ['Nascimento', c => br((c.pessoal || {}).nasc)], ['Celular', c => (c.contato || {}).celular], ['E-mail', c => (c.contato || {}).email], ['Cidade', c => (c.contato || {}).cidade], ['Banco', c => (c.banco || {}).banco], ['Agência', c => (c.banco || {}).agencia], ['Conta', c => (c.banco || {}).conta], ['Cadastro completo', c => completo(c) + '%']];
  const esc = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const csv = '\ufeff' + [cols.map(c => esc(c[0])).join(';')].concat(R.map(c => cols.map(x => esc(x[1](c))).join(';'))).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'colaboradores_casa_construcao.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* perfil */
const ABAS = [['resumo', 'Resumo', 'home'], ['pessoal', 'Dados pessoais', 'users'], ['docs', 'Documentos', 'file'], ['contato', 'Contato', 'home'], ['banco', 'Bancário', 'money'], ['contrato', 'Contrato', 'shield'], ['deps', 'Dependentes', 'users'], ['pasta', 'Pasta', 'folder'], ['ferias', 'Férias', 'plane'], ['ocorr', 'Ocorrências', 'list']];
let SUJO = false;
window.addEventListener('beforeunload', e => { if (SUJO) { e.preventDefault(); e.returnValue = ''; } });
async function pgPerfil(id, quieto) {
  const v = $('#view'), y = window.scrollY; if (!quieto) v.innerHTML = sk(4);
  let L; try { L = await tudo(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  if (quieto) setTimeout(() => window.scrollTo(0, y), 0);
  const c = L.find(x => x.id === id); if (!c) { v.innerHTML = `<div class="card empty">Cadastro não encontrado. <a href="#/colaboradores">Voltar</a></div>`; return; }
  const aba = sessionStorage.getItem('rhc_aba_' + id) || 'resumo'; SUJO = false;
  const ad = ct(c).admissao, idd = idade((c.pessoal || {}).nasc);
  acoes(`<a class="btn ghost" href="#/pessoas">${ic('back')} Diretório</a>${GER() ? '' : `<button class="btn" id="ficha">${ic('print')} Ficha cadastral</button>`}${GER() ? '' : `<button class="btn danger" id="del" title="Excluir cadastro">${ic('trash')}</button>`}`);
  v.innerHTML = `<div class="card"><div class="ph"><div class="avw" id="fotoC" title="${GER() ? '' : 'Trocar a foto'}">${avt(c.nome, 'c:' + c.id, 'lg')}${GER() ? '' : `<i>${ic('camera')}</i>`}</div><div style="min-width:0"><h2>${h(titulo(c.nome))}</h2><div class="meta">${h(titulo(ct(c).cargo || 'Cargo não informado'))}${ct(c).setor ? ' · ' + h(titulo(ct(c).setor)) : ''} ${sitBadge(c.situacao)}</div></div>
    <div class="facts"><div><span>Admissão</span><b>${br(ad)}</b></div><div><span>Tempo de casa</span><b>${h(tempoCasa(ad) || '—')}</b></div><div><span>Idade</span><b>${idd != null ? idd + ' anos' : '—'}</b></div>${!SENS() ? '' : `<div><span>Cadastro</span><b>${completo(c)}%</b></div>`}</div></div></div>
  <div class="tabs">${ABAS.filter(x => (SENS() || x[0] === 'resumo' || x[0] === 'ferias') && (x[0] !== 'pasta' || pode('documentos', 1)) && (x[0] !== 'ferias' || pode('ausencias', 1)) && (x[0] !== 'ocorr' || pode('ausencias', 1) || pode('ponto', 1) || pode('disciplinar', 1))).map(([k, t, i]) => `<a href="#" data-aba="${k}" class="${k === aba ? 'on' : ''}">${t}${k === 'pasta' ? ` <span class="badge">${c._arquivos || 0}</span>` : ''}</a>`).join('')}</div><div id="aba"></div>`;
  $$('.tabs a').forEach(a => a.onclick = e => { e.preventDefault(); if (SUJO && !confirm('Há alterações não salvas nesta aba. Sair sem salvar?')) return; SUJO = false; sessionStorage.setItem('rhc_aba_' + id, a.dataset.aba); $$('.tabs a').forEach(x => x.classList.toggle('on', x === a)); abrirAba(c, a.dataset.aba); });
  if ($('#ficha')) $('#ficha').onclick = () => fichaPDF(c);
  if ($('#fotoC') && !GER()) $('#fotoC').onclick = () => fotoEscolher('c:' + c.id, () => pgPerfil(c.id, true));
  if ($('#del')) $('#del').onclick = () => modal('Excluir cadastro', `<p>Excluir o cadastro de <b>${h(titulo(c.nome))}</b> e <b>todos os arquivos da pasta</b>? Isso não pode ser desfeito.</p><p class="muted">Para quem saiu da empresa, prefira mudar a situação para “Desligado” na aba Contrato: o histórico fica guardado.</p>`, 'Excluir definitivamente', async () => { await api('ccExcluir', { id: c.id }); S.colabs = null; toast('Cadastro excluído'); location.hash = '#/colaboradores'; }, true);
  abrirAba(c, aba);
}
function abrirAba(c, aba) {
  const el = $('#aba');
  if (aba === 'resumo') return abaResumo(c, el);
  if (aba === 'deps') return abaDeps(c, el);
  if (aba === 'pasta') return abaPasta(c, el);
  if (aba === 'ferias') return abaFerias(c, el);
  if (aba === 'ocorr') return abaOcorr(c, el);
  abaForm(c, aba, el);
}
function abaResumo(c, el) {
  if (!SENS()) { const k = ct(c), e = experiencia(c), it = (t, v) => `<div><span>${t}</span><b>${v || '—'}</b></div>`, F = regsDe(c.id).filter(r => !r.historico && fimReg(r) >= hoje()).sort((a, b) => iniReg(a).localeCompare(iniReg(b)));
    el.innerHTML = `<div class="cols" style="grid-template-columns:2fr 1fr"><div class="card"><div class="card-h"><h3>Na equipe</h3></div><div class="view">${it('Cargo', h(titulo(k.cargo)))}${it('Setor', h(titulo(k.setor)))}${it('Gestor imediato', h(titulo(k.gestor)))}${it('Turno', h(k.turno))}${it('Horário', h(horarioTxt(c)))}${it('Folga fixa', h(k.folga))}${it('Escala', h([k.escala, k.jornada].filter(Boolean).join(' · ')))}${it('Celular', h((c.contato || {}).celular))}${it('Aniversário', (c.pessoal || {}).nasc ? c.pessoal.nasc.slice(8) + '/' + c.pessoal.nasc.slice(5, 7) : '')}</div></div>
      <div style="display:grid;gap:14px;align-content:start"><div class="card"><div class="card-h">${ic('cal')}<h3>Ausências e férias</h3></div>${F.length ? F.map(r => `<div class="li"><div class="t"><b>${h(r.tipo === 'ferias' ? 'Férias' : r.sub)}</b><span>${br(iniReg(r))} a ${br(fimReg(r))}</span></div></div>`).join('') : '<div class="muted">Nada previsto.</div>'}</div>
      <div class="card"><div class="card-h">${ic('clock')}<h3>Experiência</h3></div>${e ? `<div class="li"><div class="t"><b>1º período</b><span>${br(e.v1)}</span></div>${expBadge(e.v1)}</div><div class="li"><div class="t"><b>Efetivação</b><span>${br(e.v2)}</span></div>${expBadge(e.v2)}</div>` : '<div class="muted">Não se aplica.</div>'}</div></div></div>`; return; }
  const e = experiencia(c), d = c.docs || {}, p = c.pessoal || {}, k = c.contato || {}, falta = faltando(c);
  const it = (t, v) => `<div><span>${t}</span><b>${v || '—'}</b></div>`;
  el.innerHTML = `<div class="cols" style="grid-template-columns:2fr 1fr">
    <div class="card"><div class="card-h"><h3>Visão geral</h3></div><div class="view">
      ${it('CPF', h(d.cpf))}${it('RG', h([d.rg, d.rgOrgao].filter(Boolean).join(' · ')))}${it('PIS', h(d.pis))}
      ${it('Nascimento', p.nasc ? br(p.nasc) + ` (${idade(p.nasc)} anos)` : '')}${it('Celular', h(k.celular))}${it('E-mail', h(k.email))}
      ${it('Endereço', h([k.logradouro, k.numero, k.bairro, k.cidade].filter(Boolean).join(', ')))}${it('Matrícula', h(ct(c).matricula))}${it('Salário base', ct(c).salario ? moeda(ct(c).salario) : '')}
      ${it('Tipo de contrato', h(ct(c).tipo))}${it('Jornada', h([ct(c).jornada, ct(c).escala].filter(Boolean).join(' · ')))}${it('Horário', h(ct(c).horario))}
      ${it('Dependentes', String((c.deps || []).length))}${it('Arquivos na pasta', String(c._arquivos || 0))}${it('Última alteração', h(c.atualizadoPor))}</div></div>
    <div style="display:grid;gap:14px;align-content:start">
      <div class="card"><div class="card-h">${ic('clock')}<h3>Experiência</h3></div>${e ? `<div class="li"><div class="t"><b>1º período</b><span>${br(e.v1)}</span></div>${expBadge(e.v1)}</div><div class="li"><div class="t"><b>Efetivação</b><span>${br(e.v2)}</span></div>${expBadge(e.v2)}</div>` : '<div class="muted">Informe a admissão e o tipo de experiência na aba Contrato.</div>'}</div>
      <div class="card"><div class="card-h">${ic(falta.length ? 'alert' : 'check')}<h3>${falta.length ? 'Falta no cadastro' : 'Cadastro completo'}</h3></div>${falta.length ? `<div class="muted" style="font-size:13px">${h(falta.join(' · '))}</div>` : '<div class="muted">Todos os dados obrigatórios preenchidos.</div>'}</div>
    </div></div>`;
}
const expBadge = d => { const n = diasAte(d); return n == null ? '' : `<span class="badge ${n < 0 ? 'b-ok' : n <= 5 ? 'b-warn' : 'b-info'}">${n < 0 ? 'cumprido' : n === 0 ? 'vence hoje' : 'em ' + n + ' dias'}</span>`; };
function campoHTML(sec, [k, label, tipo], val) {
  const id = 'f_' + k, v = val == null ? '' : val;
  if (tipo === 'colab') tipo = ativos(S.colabs || []).map(c => c.nome).sort().concat(v && !(S.colabs || []).some(c => c.nome === v) ? [v] : []);
  if (Array.isArray(tipo)) return `<div class="field"><label for="${id}">${label}</label><select class="input" id="${id}" data-k="${k}"><option value=""></option>${tipo.map(o => `<option ${String(v) === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
  const t = tipo === 'date' ? 'date' : tipo === 'time' ? 'time' : tipo === 'email' ? 'email' : 'text', im = ['cpf', 'tel', 'cep', 'cnpj', 'money'].includes(tipo) ? 'inputmode="numeric"' : '';
  return `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" type="${t}" data-k="${k}" data-m="${tipo || ''}" ${im} value="${h(v)}"></div>`;
}
function abaForm(c, sec, el) {
  const S0 = SECOES[sec], dados = Object.assign({}, c[sec] || {});
  if (sec === 'contrato') dados.situacao = c.situacao || 'Ativo';
  const extra = sec === 'contrato' ? `<div class="fsec card"><h4>Situação</h4><div class="grid4">${campoHTML(sec, ['situacao', 'Situação atual', SITUACOES], dados.situacao)}</div></div>` : sec === 'pessoal' ? `<div class="fsec card"><h4>Nome</h4><div class="grid2">${campoHTML(sec, ['_nome', 'Nome completo'], c.nome)}</div></div>` : '';
  el.innerHTML = `<form id="fForm">${extra}${S0.grupos.map(([g, campos]) => `<div class="fsec card"><h4>${g}</h4><div class="grid${campos.length >= 4 ? 4 : campos.length}">${campos.map(x => campoHTML(sec, x, dados[x[0]])).join('')}</div></div>`).join('')}
    ${sec === 'contato' ? '<div class="note">' + ic('check') + ' Ao digitar o CEP, a rua, o bairro e a cidade são preenchidos sozinhos.</div>' : ''}
    <div class="savebar"><div class="card"><span class="muted" id="sjTxt">Sem alterações</span><button class="btn primary" id="salvar" data-busy="Salvando..." disabled>${ic('check')} Salvar</button></div></div></form>`;
  const f = $('#fForm');
  $$('input[data-m]', f).forEach(i => { const m = masks[i.dataset.m]; if (m) i.addEventListener('input', () => { const p = i.value.length; i.value = m(i.value); }); });
  f.addEventListener('input', () => { SUJO = true; $('#salvar').disabled = false; $('#sjTxt').textContent = 'Alterações não salvas'; });
  f.addEventListener('change', () => { SUJO = true; $('#salvar').disabled = false; $('#sjTxt').textContent = 'Alterações não salvas'; });
  const cep = $('#f_cep', f);
  if (cep) cep.addEventListener('input', async () => { const d = cep.value.replace(/\D/g, ''); if (d.length !== 8) return; try { const r = await (await fetch('https://viacep.com.br/ws/' + d + '/json/')).json(); if (r.erro) return toast('CEP não encontrado', true); [['logradouro', r.logradouro], ['bairro', r.bairro], ['cidade', r.localidade], ['uf', r.uf]].forEach(([k, v]) => { const i = $('#f_' + k, f); if (i && v) i.value = v; }); $('#f_numero', f).focus(); } catch (e) {} });
  f.onsubmit = e => { e.preventDefault(); rodar($('#salvar'), async () => {
    const o = Object.assign({}, c[sec] || {}); $$('[data-k]', f).forEach(i => { o[i.dataset.k] = i.value.trim(); });
    if (o.cpf && !cpfOk(o.cpf)) throw new Error('CPF inválido. Confira os números.');
    if (o.email && !/^\S+@\S+\.\S+$/.test(o.email)) throw new Error('E-mail inválido.');
    const novo = JSON.parse(JSON.stringify(c));
    if (sec === 'contrato') { novo.situacao = o.situacao || 'Ativo'; delete o.situacao; ['cargo', 'setor'].forEach(k => { o[k] = String(o[k] || '').toUpperCase(); }); if (o.deslData && novo.situacao !== 'Desligado' && confirm('Há data de desligamento. Mudar a situação para “Desligado”?')) novo.situacao = 'Desligado'; if (o.entrada && o.saida) o.horario = o.entrada + ' às ' + o.saida + (o.intervalo ? ' (intervalo ' + o.intervalo + ')' : ''); }
    if (sec === 'pessoal') { if (o._nome) novo.nome = o._nome; delete o._nome; }
    novo[sec] = o;
    Object.assign(c, novo); SUJO = false; salvarColabBg(novo); toast('Salvo'); pgPerfil(c.id, true);
  }); };
}
function abaDeps(c, el) {
  let D = JSON.parse(JSON.stringify(c.deps || []));
  const draw = () => {
    el.innerHTML = `<div class="card"><div class="card-h">${ic('users')}<div><h3>Dependentes</h3><div class="sub">para IRRF, salário-família e plano de saúde</div></div><span class="spacer"></span><button class="btn" id="add">${ic('plus')} Adicionar</button></div>
      <div class="deps">${D.length ? D.map((d, i) => `<div class="dep" data-i="${i}"><div class="field"><label>Nome</label><input class="input" data-k="nome" value="${h(d.nome)}"></div><div class="field"><label>Parentesco</label><select class="input" data-k="parentesco">${['', 'Filho(a)', 'Enteado(a)', 'Cônjuge', 'Companheiro(a)', 'Pai', 'Mãe', 'Outro'].map(o => `<option ${d.parentesco === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="field"><label>Nascimento</label><input class="input" type="date" data-k="nasc" value="${h(d.nasc)}"></div><div class="field"><label>CPF</label><input class="input" data-k="cpf" inputmode="numeric" value="${h(d.cpf)}"></div><label class="chk"><input type="checkbox" data-k="irrf" ${d.irrf ? 'checked' : ''}> IRRF</label><label class="chk"><input type="checkbox" data-k="sf" ${d.sf ? 'checked' : ''}> Sal.-família</label><button type="button" class="btn ghost sm" data-rm="${i}" title="Remover">${ic('trash')}</button></div>`).join('') : '<div class="empty">Nenhum dependente cadastrado.</div>'}</div>
      <div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn primary" id="salvar" data-busy="Salvando...">${ic('check')} Salvar dependentes</button></div></div>`;
    const ler = () => { $$('.dep', el).forEach(r => { const d = D[+r.dataset.i]; $$('[data-k]', r).forEach(i => { d[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); }); };
    $$('input[data-k="cpf"]', el).forEach(i => i.oninput = () => { i.value = masks.cpf(i.value); SUJO = true; });
    el.oninput = () => { SUJO = true; };
    $('#add', el).onclick = () => { ler(); D.push({ nome: '', parentesco: '', nasc: '', cpf: '', irrf: false, sf: false }); draw(); };
    $$('[data-rm]', el).forEach(b => b.onclick = () => { ler(); D.splice(+b.dataset.rm, 1); SUJO = true; draw(); });
    $('#salvar', el).onclick = e => rodar(e.currentTarget, async () => { ler(); const bad = D.find(d => d.cpf && !cpfOk(d.cpf)); if (bad) throw new Error('CPF inválido no dependente ' + (bad.nome || '')); const novo = JSON.parse(JSON.stringify(c)); novo.deps = D.filter(d => d.nome); Object.assign(c, novo); SUJO = false; salvarColabBg(novo); toast('Dependentes salvos'); pgPerfil(c.id, true); });
  };
  draw();
}

/* pasta individual */
const CATS = ['Admissão', 'Documentos pessoais', 'Contrato e aditivos', 'ASO e saúde ocupacional', 'Férias', 'Folha e holerites', 'Ponto e escalas', 'Ocorrências e medidas disciplinares', 'Atestados', 'Treinamentos e certificados', 'Desligamento', 'Outros'];
const tipoArq = a => /pdf/i.test(a.tipo) || /\.pdf$/i.test(a.nome) ? ['pdf', 'PDF'] : /image/i.test(a.tipo) ? ['img', 'IMG'] : /sheet|excel|csv/i.test(a.tipo) ? ['xls', 'XLS'] : /word|document/i.test(a.tipo) ? ['doc', 'DOC'] : ['', (a.nome.split('.').pop() || '').slice(0, 4).toUpperCase()];
async function abaPasta(c, el) {
  el.innerHTML = sk(3);
  let A; try { A = S.arqs[c.id] || (S.arqs[c.id] = (await api('ccArquivos', { colab: c.id })).arquivos || []); } catch (e) { el.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  let cat = '';
  const draw = () => {
    const cont = {}; A.forEach(a => { cont[a.categoria] = (cont[a.categoria] || 0) + 1; });
    const L = A.filter(a => !cat || a.categoria === cat);
    const tb = $('.tabs a[data-aba="pasta"] .badge'); if (tb) tb.textContent = A.length;
    el.innerHTML = `<div class="pasta"><div class="card" style="padding:10px"><div class="cats"><a href="#" data-c="" class="${!cat ? 'on' : ''}">${ic('folder')} Todos <em>${A.length}</em></a>${CATS.map(k => `<a href="#" data-c="${h(k)}" class="${cat === k ? 'on' : ''}">${ic('folder')} ${k} <em>${cont[k] || 0}</em></a>`).join('')}</div></div>
      <div><div class="card" style="margin-bottom:14px"><div class="grid2"><div class="field"><label>Pasta</label><select class="input" id="upCat">${CATS.map(k => `<option ${(cat || 'Documentos pessoais') === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div><div class="field"><label>Descrição (opcional)</label><input class="input" id="upDesc" placeholder="Ex.: RG frente e verso, ASO admissional..."></div></div>
        <label class="drop" id="drop">${ic('upload')}<div style="margin-top:6px"><b>Arraste os arquivos aqui</b> ou toque para escolher</div><small>PDF, foto ou escaneamento · até 8 MB cada · fotos grandes são reduzidas automaticamente</small><input type="file" id="upF" multiple accept=".pdf,image/*,.doc,.docx,.xls,.xlsx" hidden></label><div id="upSt" class="muted" style="margin-top:8px;font-size:12.5px"></div></div>
        <div class="card"><div class="card-h">${ic('folder')}<h3>${h(cat || 'Todos os arquivos')}</h3><span class="spacer"></span><span class="badge">${L.length}</span></div><div class="files">${L.length ? L.map(a => { const [k, t] = tipoArq(a); return `<div class="f"><div class="fi ${k}">${t}</div><div class="t"><b title="${h(a.nome)}">${h(a.descricao || a.nome)}</b><span>${h(a.categoria)} · ${fmtBytes(a.tamanho)} · ${new Date(a.em).toLocaleDateString('pt-BR')} por ${h(titulo(a.por))}${a.descricao ? ' · ' + h(a.nome) : ''}</span></div><button class="btn sm" data-ver="${h(a.id)}" data-busy="Abrindo...">${ic('eye')} Ver</button><button class="btn sm ghost" data-bx="${h(a.id)}" title="Baixar" data-busy="...">${ic('down')}</button><button class="btn sm ghost" data-rm="${h(a.id)}" title="Excluir">${ic('trash')}</button></div>`; }).join('') : '<div class="empty">Nenhum arquivo nesta pasta ainda.</div>'}</div></div></div></div>`;
    $$('.cats a', el).forEach(a => a.onclick = e => { e.preventDefault(); cat = a.dataset.c; draw(); });
    const inp = $('#upF', el), drop = $('#drop', el);
    inp.onchange = () => enviar([...inp.files]);
    ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('on'); }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('on'); }));
    drop.addEventListener('drop', e => enviar([...e.dataTransfer.files]));
    $$('[data-ver]', el).forEach(b => b.onclick = () => abrirArq(b, b.dataset.ver, false));
    $$('[data-bx]', el).forEach(b => b.onclick = () => abrirArq(b, b.dataset.bx, true));
    $$('[data-rm]', el).forEach(b => b.onclick = () => { const a = A.find(x => x.id === b.dataset.rm); modal('Excluir arquivo', `<p>Excluir <b>${h(a.descricao || a.nome)}</b> da pasta de ${h(titulo(c.nome))}? Isso não pode ser desfeito.</p>`, 'Excluir', async () => { await api('ccArqExcluir', { id: a.id }); A.splice(A.indexOf(a), 1); c._arquivos = A.length; toast('Arquivo excluído'); draw(); }, true); });
  };
  const enviar = async files => {
    if (!files.length) return;
    const categoria = $('#upCat', el).value, descricao = $('#upDesc', el).value.trim(), st = $('#upSt', el);
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i]; st.innerHTML = `<span class="spin"></span> Enviando ${i + 1} de ${files.length}: ${h(f.name)}...`;
      try {
        const { b64, tipo, nome } = await prepararArq(f);
        const j = await api('ccArqEnviar', { colab: c.id, nome, tipo, categoria, descricao: files.length > 1 && descricao ? descricao + ' (' + (i + 1) + ')' : descricao, b64 });
        A.unshift(j.arquivo); ok++;
      } catch (e) { toast(f.name + ': ' + e.message, true); }
    }
    c._arquivos = A.length; st.textContent = ''; if (ok) toast(ok + ' arquivo(s) guardado(s) na pasta “' + categoria + '”'); cat = categoria; draw();
  };
  draw();
}
function lerB64(blob) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(blob); }); }
async function prepararArq(f) {
  if (/^image\/(jpeg|png|webp|heic)/i.test(f.type) && f.size > 1.2 * 1048576) { // fotos de celular: reduz para no máximo 2200 px
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(f); });
      const k = Math.min(1, 2200 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.85));
      if (blob && blob.size < f.size) return { b64: await lerB64(blob), tipo: 'image/jpeg', nome: f.name.replace(/\.\w+$/, '') + '.jpg' };
    } catch (e) {}
  }
  if (f.size > 8 * 1048576) throw new Error('arquivo maior que 8 MB');
  return { b64: await lerB64(f), tipo: f.type || 'application/octet-stream', nome: f.name };
}
async function abrirArq(btn, id, baixar) {
  const w = baixar ? null : window.open('', '_blank');
  await rodar(btn, async () => {
    const j = await api('ccArqAbrir', { id }), bin = atob(j.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: j.arquivo.tipo }));
    if (baixar || !w) { const a = document.createElement('a'); a.href = url; a.download = j.arquivo.nome; a.click(); } else w.location = url;
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  });
  if (w && w.location.href === 'about:blank') try { w.close(); } catch (e) {}
}

/* ficha cadastral para imprimir / PDF */
function fichaPDF(c) {
  const lin = (t, v) => `<tr><th>${t}</th><td>${h(v || '—')}</td></tr>`;
  const bloco = (titulo_, linhas) => `<h2>${titulo_}</h2><table>${linhas.join('')}</table>`;
  const secs = Object.entries(SECOES).map(([k, s]) => bloco(s.t, s.grupos.flatMap(g => g[1]).map(([f, l, t]) => { const v = (c[k] || {})[f]; return lin(l, t === 'date' ? (v ? br(v) : '') : t === 'money' ? (v ? moeda(v) : '') : v); })));
  const deps = (c.deps || []).length ? bloco('Dependentes', c.deps.map(d => lin(d.nome, [d.parentesco, d.nasc ? br(d.nasc) : '', d.cpf, d.irrf ? 'IRRF' : '', d.sf ? 'Salário-família' : ''].filter(Boolean).join(' · ')))) : '';
  const w = window.open('', '_blank'); if (!w) return toast('Permita pop-ups para gerar a ficha', true);
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Ficha cadastral · ${h(titulo(c.nome))}</title><style>@page{size:A4;margin:12mm}body{font-family:Arial,sans-serif;color:#14213d;font-size:11px;margin:0}.wrap{padding:16px}header{background:#0b2a6b;color:#fff;padding:14px 16px;border-radius:8px;display:flex;justify-content:space-between;align-items:center}header h1{margin:0;font-size:17px}header small{opacity:.8}h2{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#0b2a6b;border-bottom:2px solid #ff6a13;padding-bottom:3px;margin:16px 0 6px}table{width:100%;border-collapse:collapse}th{width:38%;text-align:left;font-weight:600;color:#5d6b86;padding:3px 6px;border-bottom:1px solid #e3e8f2}td{padding:3px 6px;border-bottom:1px solid #e3e8f2}.ass{display:flex;gap:40px;margin-top:40px}.ass div{flex:1;border-top:1px solid #14213d;text-align:center;padding-top:4px}.bar{position:sticky;top:0;background:#14213d;color:#fff;padding:10px 16px;display:flex;justify-content:space-between}.bar button{background:#ff6a13;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-weight:700}@media print{.bar{display:none}.wrap{padding:0}}</style></head><body>
  <div class="bar"><span>Ficha cadastral · escolha “Salvar como PDF” para guardar</span><button onclick="print()">Imprimir / PDF</button></div><div class="wrap">
  <header><div><h1>Ficha cadastral do colaborador</h1><small>R Center Casa &amp; Construção · gerada em ${new Date().toLocaleString('pt-BR').slice(0, 17)}</small></div><div style="text-align:right"><b>${h(c.nome)}</b><br><small>${h(c.situacao || 'Ativo')}</small></div></header>
  ${secs.join('')}${deps}${c.obs ? bloco('Observações', [lin('Observações', c.obs)]) : ''}
  <div class="ass"><div>Assinatura do colaborador</div><div>Departamento Pessoal</div></div></div></body></html>`);
  w.document.close();
}

/* usuários e acessos (administrador) */
async function pgAcessos() {
  const v = $('#view'); if (!S.user.adm) { v.innerHTML = '<div class="card empty">Só o administrador vê esta tela.</div>'; return; }
  const topo = ''; acoes(`<button class="btn primary" id="novoU">${ic('plus')} Criar acesso</button>`);
  v.innerHTML = sk(2);
  let U = [], dono = '';
  const carregarU = async (op, p) => { const r = await api(op || 'ccUsuarios', p || {}); U = (r.usuarios || []).filter(u => u.perfil !== 'COLAB'); dono = r.dono || ''; };
  try { await carregarU(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const draw = () => {
    v.innerHTML = topo + `<div class="card"><div class="tblw"><table class="tbl"><thead><tr><th>Pessoa</th><th>Login</th><th>Perfil</th><th>Situação</th><th>Último acesso</th><th></th></tr></thead><tbody>
      <tr><td><div class="who">${avt(S.user.dono ? S.user.nome : 'Dono', S.user.dono ? 'u:' + S.user.login : '')}<div><b>${h(S.user.dono ? titulo(S.user.nome) : 'Dono do sistema')}</b><span>entra com o login e a senha do Quadro</span></div></div></td><td class="mono">${h(dono)}</td><td><span class="badge b-acc">Dono</span></td><td><span class="badge b-ok">Ativo</span></td><td>—</td><td></td></tr>
      ${U.map(u => `<tr><td><div class="who">${avt(u.nome, 'u:' + u.login)}<div><b>${h(titulo(u.nome))}</b><span>criado em ${new Date(u.criadoEm).toLocaleDateString('pt-BR')}${u.trocar ? ' · vai trocar a senha no 1º acesso' : ''}</span></div></div></td><td class="mono">${h(u.login)}</td><td><span class="badge ${u.perfil === 'ADMIN' ? 'b-info' : ''}">${h(PERFIS[u.perfil] || u.perfil)}</span></td><td>${u.ativo ? '<span class="badge b-ok">Ativo</span>' : '<span class="badge b-bad">Desativado</span>'}</td><td>${u.ultimoAcesso ? new Date(u.ultimoAcesso).toLocaleString('pt-BR').slice(0, 17) : 'nunca entrou'}</td><td style="white-space:nowrap"><button class="btn sm" data-ed="${h(u.login)}">${ic('edit')} Editar</button></td></tr>`).join('')}</tbody></table></div>
      ${U.length ? '' : '<div class="empty">Por enquanto só você tem acesso. Use “Criar acesso” para liberar outra pessoa.</div>'}</div>
      <div class="note" style="margin-top:14px">${ic('shield')} Você cria o login e uma senha provisória e passa para a pessoa. No primeiro acesso, o sistema pede para ela criar a senha dela.</div>`;
    $('#novoU').onclick = () => formU(null); cardLideres($('#view'));
    $$('[data-ed]').forEach(b => b.onclick = () => formU(U.find(x => x.login === b.dataset.ed)));
  };
  const formU = u => {
    const m = modal(u ? 'Editar acesso' : 'Criar acesso', `<div class="field"><label>Nome completo</label><input class="input" id="uN" value="${h(u ? titulo(u.nome) : '')}"></div>
      <div class="grid2"><div class="field"><label>Login</label><input class="input mono" id="uL" value="${h(u ? u.login : '')}" ${u ? 'disabled' : ''} placeholder="ex.: jaiane" autocapitalize="off"></div>
      <div class="field"><label>Perfil</label><select class="input" id="uP">${Object.entries(PERFIS).filter(([k]) => k !== 'COLAB').map(([k, t]) => `<option value="${k}" ${(u ? u.perfil : 'DP') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <div class="field"><label>${u ? 'Nova senha provisória (deixe em branco para manter)' : 'Senha provisória'}</label><input class="input" id="uS" type="text" autocomplete="new-password" placeholder="mínimo 6 caracteres"></div>
      ${u ? `<label class="chk"><input type="checkbox" id="uA" ${u.ativo ? 'checked' : ''}> Acesso ativo</label>` : ''}
      <div class="muted" style="font-size:12px;margin-top:6px"><b>Administrador</b>: tudo, inclusive criar acessos e excluir cadastros. <b>Departamento Pessoal</b>: tudo, menos criar acessos. <b>Gerência</b>: só visualiza a equipe (diretório, organograma, calendário de ausências e escala), sem dados pessoais, salários e documentos.</div>
      ${u ? '<div style="margin-top:14px"><button class="btn sm danger" id="uDel">' + ic('trash') + ' Excluir acesso</button></div>' : ''}`,
      u ? 'Salvar' : 'Criar acesso', async () => {
        const d = { login: u ? u.login : $('#uL', m).value.trim().toLowerCase(), nome: $('#uN', m).value.trim(), perfil: $('#uP', m).value, senha: $('#uS', m).value, novo: !u };
        if (u) d.ativo = $('#uA', m).checked;
        await carregarU('ccUsuarioSalvar', { usuario: d }); toast(u ? 'Acesso atualizado' : 'Acesso criado para ' + d.login + '. Passe o login e a senha provisória para a pessoa.'); draw();
      });
    if ($('#uDel', m)) $('#uDel', m).onclick = () => { m.remove(); modal('Excluir acesso', `<p>Excluir o acesso de <b>${h(titulo(u.nome))}</b> (${h(u.login)})? A pessoa não consegue mais entrar.</p>`, 'Excluir', async () => { await carregarU('ccUsuarioExcluir', { login: u.login }); toast('Acesso excluído'); draw(); }, true); };
  };
  draw();
}
function trocarSenha(obrigatorio) {
  const m = modal(obrigatorio ? 'Crie a sua senha' : 'Trocar minha senha', `${obrigatorio ? '<div class="note" style="margin-bottom:12px">' + ic('shield') + ' Este é o seu primeiro acesso: troque a senha provisória por uma só sua.</div>' : ''}
    <div class="field"><label>Senha atual${obrigatorio ? ' (a provisória)' : ''}</label><input class="input" id="sA" type="password" autocomplete="current-password"></div>
    <div class="field"><label>Nova senha</label><input class="input" id="sN" type="password" autocomplete="new-password" placeholder="mínimo 6 caracteres"></div>
    <div class="field"><label>Repita a nova senha</label><input class="input" id="sR" type="password" autocomplete="new-password"></div>`, 'Salvar senha', async () => {
      const n = $('#sN', m).value; if (n !== $('#sR', m).value) throw new Error('As duas senhas novas não são iguais.');
      await api('ccMinhaSenha', { atual: $('#sA', m).value, nova: n }); S.user.trocar = false; toast('Senha alterada');
    });
  if (obrigatorio) { $$('[data-x]', m).forEach(b => b.remove()); m.onclick = null; }
}

/* =========================== SOLICITAÇÕES: chamados ao DP e mural de avisos =========================== */
const CH_TIPOS = ['Requisição de vaga', 'Pedido de desligamento', 'Mudança de função / promoção', 'Treinamento', 'Admissão', 'Desligamento', 'Férias', 'Atestado / ausência', 'Ponto e escala', 'Alteração de cadastro', 'Documento / declaração', 'Benefícios', 'Folha de pagamento', 'Uniforme / EPI', 'Outros'];
const CH_ST = ['Aberto', 'Em andamento', 'Aguardando', 'Concluído'];
async function pgChamados() {
  const v = $('#view'); v.innerHTML = sk(3);
  try { await tudo(); } catch (e) { return erroV(e); }
  const f = { st: 'abertos', t: '', q: '' };
  acoes(`${!COL() && pode('recrutamento', 1) ? `<button class="btn" id="nRq">${ic('search')} Requisitar vaga</button>` : ''}<button class="btn primary" id="nCh">${ic('plus')} Abrir chamado</button>`); $('#nCh').onclick = () => formChamado(null); if ($('#nRq')) $('#nRq').onclick = () => carregarRec().then(() => formRequisicao(), () => formRequisicao());
  const L = itens('chamado');
  v.innerHTML = `<div class="chips">${CH_ST.map(s => `<span class="badge ${stCls(s)}" style="font-size:12.5px;padding:6px 11px">${s}: <b>${L.filter(x => (x.status || 'Aberto') === s).length}</b></span>`).join('')}</div>
    <div class="toolbar"><input class="input search" id="q" placeholder="Buscar chamado..."><select class="input" id="fs"><option value="abertos">Em aberto</option>${CH_ST.map(s => `<option>${s}</option>`).join('')}<option value="todos">Todos</option></select><select class="input" id="ft"><option value="">Todos os tipos</option>${CH_TIPOS.map(t => `<option>${t}</option>`).join('')}</select></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Chamado</th><th>Tipo</th><th>Aberto por</th><th>Colaborador</th><th>Prioridade</th><th>Situação</th><th>Atualizado</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => { const q = norm(f.q), R = L.filter(x => (f.st === 'todos' || (f.st === 'abertos' ? x.status !== 'Concluído' : (x.status || 'Aberto') === f.st)) && (!f.t || x.tipo === f.t) && (!q || norm([x.titulo, x.texto, x.donoNome, x.tipo].join(' ')).includes(q))).sort((a, b) => String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)));
    $('#tb').innerHTML = R.length ? R.map(x => `<tr class="click" data-id="${h(x.id)}"><td><b>${h(x.titulo)}</b><div class="muted" style="font-size:12px;max-width:380px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h(x.texto || '')}</div></td><td>${h(x.tipo)}</td><td><div class="who">${avt(x.donoNome, 'u:' + x.dono)}<div><b>${h(titulo(x.donoNome))}</b><span>${new Date(x.criadoEm).toLocaleDateString('pt-BR')}</span></div></div></td><td>${x.colab ? h(titulo(cBy(x.colab).nome)) : '—'}</td><td><span class="badge ${x.prio === 'Urgente' ? 'b-bad' : x.prio === 'Alta' ? 'b-warn' : ''}">${h(x.prio || 'Normal')}</span></td><td><span class="badge ${stCls(x.status)}">${h(x.status || 'Aberto')}</span></td><td>${new Date(x.atualizadoEm).toLocaleString('pt-BR').slice(0, 17)}<div class="muted" style="font-size:12px">${(x.msgs || []).length} mensagem(ns)</div></td></tr>`).join('') : '<tr><td colspan="7" class="empty">Nenhum chamado.</td></tr>';
    $$('#tb tr[data-id]').forEach(tr => tr.onclick = () => verChamado(L.find(x => x.id === tr.dataset.id))); };
  $('#q').oninput = e => { f.q = e.target.value; draw(); }; $('#fs').onchange = e => { f.st = e.target.value; draw(); }; $('#ft').onchange = e => { f.t = e.target.value; draw(); };
  draw();
}
function formChamado(x) {
  x = x || { k: 'chamado', tipo: '', prio: 'Normal', status: 'Aberto', msgs: [] };
  const m = modal('Abrir chamado', `<div class="field"><label>Enviar para</label><div class="seg3" id="cPa">${['DP', 'RH'].map(o => `<button type="button" class="${(x.para || 'DP') === o ? 'on n2' : ''}" data-v="${o}">${o === 'DP' ? 'Departamento Pessoal' : 'RH (vagas, desligamentos, treinamentos)'}</button>`).join('')}</div></div><div class="grid2"><div class="field"><label>Tipo</label><select class="input" id="cT"><option value="">Escolha</option>${CH_TIPOS.map(t => `<option ${x.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label>Prioridade</label><select class="input" id="cP">${['Normal', 'Alta', 'Urgente'].map(t => `<option ${x.prio === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div class="field"><label>Assunto</label><input class="input" id="cA" value="${h(x.titulo)}" placeholder="Ex.: vaga de vendedor para cobrir a saída do John"></div>
    ${COL() ? '' : `<div class="field"><label>Colaborador envolvido (opcional)</label>${colabSel('cC', x.colab, true).replace('Todos os colaboradores', 'Nenhum')}</div>`}
    <div class="field"><label>Descreva o pedido</label><textarea class="input" id="cX" rows="5" placeholder="Explique o que precisa, datas e qualquer detalhe importante.">${h(x.texto)}</textarea></div>`, 'Enviar', async () => {
      const o = Object.assign({}, x, { para: ($('#cPa .on', m) || {}).dataset ? $('#cPa .on', m).dataset.v : 'DP', tipo: $('#cT', m).value, prio: $('#cP', m).value, titulo: $('#cA', m).value.trim(), colab: $('#cC', m) ? $('#cC', m).value : (S.user.colab || ''), texto: $('#cX', m).value.trim() });
      if (!o.tipo || !o.titulo) throw new Error('Escolha o tipo e escreva o assunto.');
      await salvarItem(o); toast('Chamado enviado ao ' + o.para); route();
    });
  $$('#cPa button', m).forEach(b => b.onclick = () => { $$('#cPa button', m).forEach(y => y.className = ''); b.className = 'on n2'; });
  $('#cT', m).addEventListener('change', e => { if (['Requisição de vaga', 'Pedido de desligamento', 'Mudança de função / promoção', 'Treinamento'].includes(e.target.value)) $$('#cPa button', m).forEach(y => y.className = y.dataset.v === 'RH' ? 'on n2' : ''); });
}
function verChamado(x) {
  if (!x) return; const podeSt = !GER();
  const m = modal(x.titulo, `<div class="chips"><span class="badge b-info">Para ${h(x.para || 'DP')}</span><span class="badge">${h(x.tipo)}</span><span class="badge ${x.prio === 'Urgente' ? 'b-bad' : x.prio === 'Alta' ? 'b-warn' : ''}">${h(x.prio || 'Normal')}</span><span class="badge ${stCls(x.status)}">${h(x.status || 'Aberto')}</span>${x.colab ? `<span class="badge b-info">${h(titulo(cBy(x.colab).nome))}</span>` : ''}</div>
    <div class="thread"><div class="msg">${avt(x.donoNome, 'u:' + x.dono)}<div><b>${h(titulo(x.donoNome))}</b><small>${new Date(x.criadoEm).toLocaleString('pt-BR').slice(0, 17)}</small><p>${h(x.texto || '').replace(/\n/g, '<br>')}</p></div></div>
      ${(x.msgs || []).map(y => `<div class="msg">${avt(y.por, y.login ? 'u:' + y.login : '')}<div><b>${h(titulo(y.por))}</b><small>${new Date(y.em).toLocaleString('pt-BR').slice(0, 17)}${y.st ? ' · mudou para ' + h(y.st) : ''}</small>${y.t ? `<p>${h(y.t).replace(/\n/g, '<br>')}</p>` : ''}</div></div>`).join('')}</div>
    <div class="field" style="margin-top:12px"><label>Responder</label><textarea class="input" id="rT" rows="3" placeholder="Escreva uma resposta..."></textarea></div>
    ${podeSt ? `<div class="field"><label>Situação</label><select class="input" id="rS">${CH_ST.map(s => `<option ${(x.status || 'Aberto') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>` : ''}
    ${!GER() || x.dono === String(S.user.login).toLowerCase() ? `<div><button class="btn sm danger" id="rDel">${ic('trash')} Excluir chamado</button></div>` : ''}`, 'Enviar', async () => {
      const t = $('#rT', m).value.trim(), st = podeSt ? $('#rS', m).value : (x.status || 'Aberto'); if (!t && st === (x.status || 'Aberto')) throw new Error('Escreva uma resposta ou mude a situação.');
      const o = JSON.parse(JSON.stringify(x)); o.msgs = (o.msgs || []).concat([{ por: S.user.nome, login: String(S.user.login).toLowerCase(), em: new Date().toISOString(), t, st: st !== (x.status || 'Aberto') ? st : '' }]); o.status = st;
      await salvarItem(o); toast('Chamado atualizado'); route();
    });
  if ($('#rDel', m)) $('#rDel', m).onclick = () => { m.remove(); modal('Excluir chamado', `<p>Excluir o chamado <b>${h(x.titulo)}</b>?</p>`, 'Excluir', async () => { await excluirItem(x.id); toast('Chamado excluído'); route(); }, true); };
}
/* público do aviso: todos, setores ou pessoas */
function avisoMeu(x) { const pa = x.para; if (!pa || pa.tipo === 'todos' || x.dono === String(S.user.login).toLowerCase()) return true;
  const eu0 = (S.colabs || []).find(c => c.id === S.user.colab) || (S.colabs || []).find(c => norm(c.nome) === norm(S.user.nome));
  if (pa.tipo === 'pessoas') return !!eu0 && (pa.pessoas || []).includes(eu0.id);
  const se = (pa.setores || []).map(norm); return (!!eu0 && se.includes(norm(ct(eu0).setor))) || meusSetores().map(norm).some(x2 => se.includes(x2)); }
const avisoVejo = x => pode('avisos', 2) || avisoMeu(x);
const avisoPara = x => { const pa = x.para; if (!pa || pa.tipo === 'todos') return 'Para todos'; if (pa.tipo === 'setores') return 'Setor: ' + (pa.setores || []).map(titulo).join(', '); const n = (pa.pessoas || []).length; return n === 1 ? 'Para ' + titulo(cBy(pa.pessoas[0]).nome).split(' ').slice(0, 2).join(' ') : 'Para ' + n + ' pessoas'; };
async function pgAvisos() {
  const v = $('#view'); v.innerHTML = sk(3);
  try { await tudo(); } catch (e) { return erroV(e); }
  acoes(!pode('avisos', 2) ? '' : `<button class="btn primary" id="nAv">${ic('plus')} Novo aviso</button>`); if ($('#nAv')) $('#nAv').onclick = () => formAviso(null);
  const hj = hoje(), L = itens('aviso').filter(avisoVejo).sort((a, b) => (!!b.fixo - !!a.fixo) || String(b.criadoEm).localeCompare(String(a.criadoEm)));
  v.innerHTML = L.length ? `<div class="mural">${L.map(x => `<div class="card aviso2 ${x.fixo ? 'fixo' : ''} ${x.ate && x.ate < hj ? 'exp' : ''}" data-av="${h(x.id)}"><div class="card-h">${avt(x.donoNome, 'u:' + x.dono)}<div><b>${h(titulo(x.donoNome))}</b><div class="sub">${new Date(x.criadoEm).toLocaleDateString('pt-BR')}${x.ate ? ' · até ' + br(x.ate) : ''}${x.ate && x.ate < hj ? ' · encerrado' : ''}</div><span class="badge ${x.para && x.para.tipo !== 'todos' ? 'b-info' : ''}" style="margin-top:4px">${ic('users')} ${h(avisoPara(x))}</span></div><span class="spacer"></span>${x.fixo ? `<span class="badge b-acc">${ic('pin')} fixado</span>` : ''}</div><h3>${h(x.titulo)}</h3><p>${h(x.texto || '').replace(/\n/g, '<br>')}</p></div>`).join('')}</div>` : '<div class="card empty">Nenhum aviso publicado ainda.</div>';
  $$('[data-av]').forEach(d => d.onclick = () => verAviso(L.find(x => x.id === d.dataset.av)));
}
function verAviso(x) {
  if (!x) return; if (!pode('avisos', 2)) return modal(x.titulo, `<p style="white-space:pre-wrap">${h(x.texto || '')}</p><div class="muted" style="font-size:12px">${h(titulo(x.donoNome))} · ${new Date(x.criadoEm).toLocaleDateString('pt-BR')}</div>`, 'Fechar', async () => {});
  formAviso(x);
}
function formAviso(x) {
  x = x || { k: 'aviso', fixo: false };
  const m = modal(x.id ? 'Editar aviso' : 'Novo aviso', `<div class="field"><label>Título</label><input class="input" id="aT" value="${h(x.titulo)}"></div><div class="field"><label>Texto</label><textarea class="input" id="aX" rows="6">${h(x.texto)}</textarea></div>
    <div class="grid2"><div class="field"><label>Mostrar até (opcional)</label><input class="input" type="date" id="aA" value="${h(x.ate)}"></div><label class="chk" style="margin-top:22px"><input type="checkbox" id="aF" ${x.fixo ? 'checked' : ''}> Fixar no topo</label></div>
    <div class="field"><label>Para quem</label><div class="seg3" id="aPt">${[['todos', 'Todo mundo'], ['setores', 'Setores'], ['pessoas', 'Pessoas']].map(([k, t]) => `<button type="button" data-v="${k}" class="${((x.para || {}).tipo || 'todos') === k ? 'on n2' : ''}">${t}</button>`).join('')}</div></div>
    <div class="field" id="aSe"><label>Setores</label><div class="ckl">${[...new Set((S.colabs || []).map(c => ct(c).setor).filter(Boolean))].sort().map(st => `<label class="chk"><input type="checkbox" value="${h(st)}" ${((x.para || {}).setores || []).includes(st) ? 'checked' : ''}> ${h(titulo(st))}</label>`).join('')}</div></div>
    <div class="field" id="aPe"><label>Pessoas</label><input class="input" id="aPq" placeholder="Filtrar pelo nome..." style="margin-bottom:6px"><div class="ckl ckp">${ativos(S.colabs || []).slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => `<label class="chk" data-n="${h(norm(c.nome))}"><input type="checkbox" value="${h(c.id)}" ${((x.para || {}).pessoas || []).includes(c.id) ? 'checked' : ''}> ${h(titulo(c.nome))} <small class="muted">${h(titulo(ct(c).setor || ''))}</small></label>`).join('')}</div></div>
    <div class="muted" style="font-size:12px" id="aInf"></div>${x.id ? `<div style="margin-top:12px"><button class="btn sm danger" id="aDel">${ic('trash')} Excluir aviso</button></div>` : ''}`, x.id ? 'Salvar' : 'Publicar', async () => {
      const tp = $('#aPt .on', m).dataset.v, o = Object.assign({}, x, { titulo: $('#aT', m).value.trim(), texto: $('#aX', m).value.trim(), ate: $('#aA', m).value, fixo: $('#aF', m).checked, para: { tipo: tp, setores: tp === 'setores' ? $$('#aSe input:checked', m).map(i => i.value) : [], pessoas: tp === 'pessoas' ? $$('#aPe input:checked', m).map(i => i.value) : [] } });
      if (!o.titulo) throw new Error('Escreva o título.'); if (tp === 'setores' && !o.para.setores.length) throw new Error('Escolha pelo menos um setor.'); if (tp === 'pessoas' && !o.para.pessoas.length) throw new Error('Escolha pelo menos uma pessoa.'); await salvarItem(o); toast('Aviso publicado'); route();
    });
  const pt = () => { const v2 = $('#aPt .on', m).dataset.v; $('#aSe', m).style.display = v2 === 'setores' ? '' : 'none'; $('#aPe', m).style.display = v2 === 'pessoas' ? '' : 'none'; $('#aInf', m).textContent = v2 === 'todos' ? 'O aviso aparece no Início de todos que acessam o sistema, inclusive a gerência e o portal do colaborador.' : v2 === 'setores' ? 'Aparece só para quem é dos setores marcados e para o líder desses setores.' : 'Aparece só para as pessoas marcadas (no portal do colaborador).'; };
  $$('#aPt button', m).forEach(b => b.onclick = () => { $$('#aPt button', m).forEach(y => y.className = ''); b.className = 'on n2'; pt(); }); pt();
  $('#aPq', m).oninput = e => { const q2 = norm(e.target.value); $$('#aPe label[data-n]', m).forEach(l => { l.style.display = !q2 || l.dataset.n.includes(q2) ? '' : 'none'; }); };
  if ($('#aDel', m)) $('#aDel', m).onclick = () => { m.remove(); modal('Excluir aviso', `<p>Excluir o aviso <b>${h(x.titulo)}</b>?</p>`, 'Excluir', async () => { await excluirItem(x.id); toast('Aviso excluído'); route(); }, true); };
}

/* =========================== PESSOAS · organograma (com edição direta: arrastar e soltar) =========================== */
let ORG_EDIT = false, ORG_Z = 1;
async function pgOrganograma() {
  const v = $('#view'); if (!v.querySelector('.orgw')) v.innerHTML = sk(3);
  try { await tudo(); } catch (e) { return erroV(e); }
  const pode = !GER(), ed = pode && ORG_EDIT, A = ativos(S.colabs), nk = n => norm(n).replace(/\s+/g, ' '), byNome = {}; A.forEach(c => { byNome[nk(c.nome)] = c; });
  const chefe = c => { const x = byNome[nk(ct(c).gestor)]; return x && x.id !== c.id ? x : null; };
  const filhos = {}, raizes = [];
  A.forEach(c => { let p = chefe(c), k = p, n = 0; while (k && n++ < 60) { if (k.id === c.id) { p = null; break; } k = chefe(k); } if (p) (filhos[p.id] = filhos[p.id] || []).push(c); else raizes.push(c); });
  const total = id => (filhos[id] || []).reduce((s, f) => s + 1 + total(f.id), 0);
  const desc = (id, alvo) => (filhos[id] || []).some(f => f.id === alvo || desc(f.id, alvo));
  const at = c => ed ? `draggable="true" data-oid="${h(c.id)}"` : `href="#/colaborador/${encodeURIComponent(c.id)}"`;
  const card = c => { const m = foraHoje(c), n = total(c.id); return `<a class="ocard" ${at(c)} data-drop="${h(c.id)}">${avt(c.nome, 'c:' + c.id)}<b>${h(titulo(c.nome))}</b><span>${h(titulo(ct(c).cargo || ''))}</span>${n ? `<em>${n} pessoa${n > 1 ? 's' : ''} na equipe</em>` : ''}${m ? `<i class="badge" style="background:${m.c};color:#fff;border:0;margin-top:4px">${h(m.t)}</i>` : ''}</a>`; };
  const mini = c => { const m = foraHoje(c); return `<a class="mini" ${at(c)} data-drop="${h(c.id)}">${avt(c.nome, 'c:' + c.id)}<div><b>${h(titulo(c.nome))}</b><span>${h(titulo(ct(c).cargo || ''))}${m ? ' · <em style="color:' + m.c + ';font-style:normal;font-weight:700">' + h(m.t) + '</em>' : ''}</span></div></a>`; };
  const ramos = (F, pai) => { const com = F.filter(f => (filhos[f.id] || []).length), sem = F.filter(f => !(filhos[f.id] || []).length).sort((a, b) => a.nome.localeCompare(b.nome)); let out = com.map(no).join('');
    if (sem.length > 3) { const g = {}; sem.forEach(c => { const s = ct(c).setor || 'Sem setor'; (g[s] = g[s] || []).push(c); }); out += `<li><div class="team" data-drop="${h(pai || '')}">${Object.keys(g).sort().map(s => `<div class="tg"><h5>${h(titulo(s))} · ${g[s].length}</h5>${g[s].map(mini).join('')}</div>`).join('')}</div></li>`; }
    else out += sem.map(no).join('');
    return out ? `<ul>${out}</ul>` : ''; };
  const no = c => `<li>${card(c)}${ramos(filhos[c.id] || [], c.id)}</li>`;
  acoes(`<div class="mesnav"><button class="btn ghost sm" data-z="-1">−</button><b style="min-width:60px" id="zl">${Math.round(ORG_Z * 100)}%</b><button class="btn ghost sm" data-z="1">+</button></div>${pode ? (ed ? `<button class="btn" id="porSetor">${ic('users')} Gestor por setor</button><button class="btn primary" id="edOk">${ic('check')} Concluir</button>` : `<button class="btn primary" id="edOn">${ic('edit')} Montar organograma</button>`) : ''}`);
  const sx = v.querySelector('.orgw') ? [v.querySelector('.orgw').scrollLeft, v.querySelector('.orgw').scrollTop] : null;
  v.innerHTML = `${ed ? `<div class="note" style="margin-bottom:12px">${ic('edit')} <b>Modo de montagem:</b> arraste uma pessoa e solte em cima do gestor dela (solte na R Center para deixar sem gestor). No celular, toque na pessoa e escolha o gestor. “Gestor por setor” coloca o mesmo gestor para um setor inteiro.</div>` : ''}
    <div class="orgw ${ed ? 'edit' : ''}"><div id="orgz" style="zoom:${ORG_Z}"><ul class="org"><li><div class="ocard emp" data-drop=""><img src="logo-r.png" alt="" style="width:90px;margin-bottom:6px"><b>R Center Casa &amp; Construção</b><span>${A.length} colaboradores ativos</span></div>${ramos(raizes, '')}</li></ul></div></div>`;
  const w = $('.orgw'); setTimeout(() => { if (sx) { w.scrollLeft = sx[0]; w.scrollTop = sx[1]; } else w.scrollLeft = (w.scrollWidth - w.clientWidth) / 2; }, 20);
  $$('[data-z]').forEach(b => b.onclick = () => { ORG_Z = Math.min(1.4, Math.max(0.4, ORG_Z + 0.15 * +b.dataset.z)); $('#orgz').style.zoom = ORG_Z; $('#zl').textContent = Math.round(ORG_Z * 100) + '%'; });
  if ($('#edOn')) $('#edOn').onclick = () => { ORG_EDIT = true; pgOrganograma(); };
  if ($('#edOk')) $('#edOk').onclick = () => { ORG_EDIT = false; pgOrganograma(); };
  const defGestor = (ids, g) => { let n = 0; ids.forEach(id => { const c = cBy(id); if (!c || c.id === (g && g.id)) return; if (g && desc(id, g.id)) return toast(titulo(g.nome) + ' está abaixo de ' + titulo(c.nome) + ' no organograma: mude primeiro o gestor dele.', true); const nome = g ? g.nome : ''; if (nk(ct(c).gestor) === nk(nome)) return; const novo = JSON.parse(JSON.stringify(c)); novo.contrato = novo.contrato || {}; novo.contrato.gestor = nome; salvarColabBg(novo); n++; }); if (n) { toast(n === 1 ? 'Gestor atualizado' : n + ' gestores atualizados'); pgOrganograma(); } };
  if (!ed) return;
  let arr = null;
  $$('[data-oid]', v).forEach(el => {
    el.addEventListener('dragstart', e => { arr = el.dataset.oid; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', arr); } catch (er) {} el.classList.add('arrastando'); });
    el.addEventListener('dragend', () => { el.classList.remove('arrastando'); $$('.alvo', v).forEach(x => x.classList.remove('alvo')); });
    el.addEventListener('click', e => { e.preventDefault(); escolherGestor(el.dataset.oid); });
  });
  $$('[data-drop]', v).forEach(el => {
    el.addEventListener('dragover', e => { if (!arr) return; const t = el.dataset.drop; if (t === arr || (t && desc(arr, t))) return; e.preventDefault(); e.stopPropagation(); $$('.alvo', v).forEach(x => x !== el && x.classList.remove('alvo')); el.classList.add('alvo'); });
    el.addEventListener('dragleave', () => el.classList.remove('alvo'));
    el.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); el.classList.remove('alvo'); const t = el.dataset.drop, id = arr; arr = null; if (!id || t === id) return; defGestor([id], t ? cBy(t) : null); });
  });
  const opts = (sel, sem) => `<option value="">${sem}</option>` + A.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(x => `<option value="${h(x.id)}" ${sel === x.id ? 'selected' : ''}>${h(titulo(x.nome))} · ${h(titulo(ct(x).cargo || ''))}</option>`).join('');
  const escolherGestor = id => { const c = cBy(id), atual = chefe(c);
    const m = modal('Gestor de ' + titulo(c.nome), `<div class="field"><label>Responde a</label><select class="input" id="gG">${opts(atual && atual.id, '— sem gestor (direto na R Center) —').replace(`<option value="${h(c.id)}"`, `<option disabled value="${h(c.id)}"`)}</select></div>${ct(c).setor ? `<label class="chk"><input type="checkbox" id="gS"> Aplicar a todos do setor ${h(titulo(ct(c).setor))}</label>` : ''}`, 'Salvar', async () => {
      const g = $('#gG', m).value ? cBy($('#gG', m).value) : null, todos = $('#gS', m) && $('#gS', m).checked;
      defGestor(todos ? A.filter(x => ct(x).setor === ct(c).setor).map(x => x.id) : [id], g); }); };
  $('#porSetor').onclick = () => { const setores = [...new Set(A.map(x => ct(x).setor).filter(Boolean))].sort();
    const m = modal('Gestor por setor', `<div class="field"><label>Setor</label><select class="input" id="sS">${setores.map(s => `<option>${h(s)}</option>`).join('')}</select></div><div class="field"><label>Gestor de todos desse setor</label><select class="input" id="sG">${opts('', '— sem gestor —')}</select></div><div class="muted" style="font-size:12px">O próprio gestor não muda (se ele for do mesmo setor, continua respondendo a quem já responde).</div>`, 'Aplicar', async () => {
      const s = $('#sS', m).value, g = $('#sG', m).value ? cBy($('#sG', m).value) : null; defGestor(A.filter(x => ct(x).setor === s).map(x => x.id), g); }); };
}

/* =========================== PESSOAS · relatórios =========================== */
function relPainel(v, A, L) { // painel geral (gráficos) dentro da central de relatórios
  const hj = hoje();
  const conta = f => { const o = {}; A.forEach(c => { const k = f(c) || 'Não informado'; o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const barras = E => { const mx = Math.max(1, ...E.map(x => x[1])); return `<div class="bars">${E.map(([k, n]) => `<div class="b"><span title="${h(k)}">${h(titulo(k))}</span><div><i style="width:${n / mx * 100}%"></i></div><b>${n}</b></div>`).join('')}</div>`; };
  const faixaCasa = c => { const a = ct(c).admissao; if (!a) return ''; const d = (pD(hj) - pD(a)) / 864e5 / 30.44; return d < 3 ? '1. até 3 meses' : d < 12 ? '2. 3 a 12 meses' : d < 24 ? '3. 1 a 2 anos' : d < 60 ? '4. 2 a 5 anos' : '5. mais de 5 anos'; };
  const faixaIdade = c => { const i = idade((c.pessoal || {}).nasc); return i == null ? '' : i < 25 ? '1. até 24 anos' : i < 35 ? '2. 25 a 34 anos' : i < 45 ? '3. 35 a 44 anos' : i < 55 ? '4. 45 a 54 anos' : '5. 55 anos ou mais'; };
  const ord = E => E.sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => [k.replace(/^\d\. /, ''), n]);
  const meses = Array.from({ length: 12 }, (_, i) => mesMais(hj.slice(0, 7), i - 11));
  const mov = meses.map(m => ({ m, adm: L.filter(c => (ct(c).admissao || '').slice(0, 7) === m).length, desl: L.filter(c => (ct(c).deslData || '').slice(0, 7) === m).length }));
  const tAdm = mov.reduce((s, x) => s + x.adm, 0), tDesl = mov.reduce((s, x) => s + x.desl, 0), turn = A.length ? ((tAdm + tDesl) / 2 / A.length * 100) : 0;
  v.innerHTML = `<div class="kpis"><div class="kpi"><div class="ic">${ic('users')}</div><div><b>${A.length}</b><span>colaboradores ativos</span></div></div><div class="kpi g"><div class="ic">${ic('plus')}</div><div><b>${tAdm}</b><span>admissões em 12 meses</span></div></div><div class="kpi o"><div class="ic">${ic('out')}</div><div><b>${tDesl}</b><span>desligamentos em 12 meses</span></div></div><div class="kpi w"><div class="ic">${ic('chart')}</div><div><b>${turn.toFixed(1).replace('.', ',')}%</b><span>rotatividade em 12 meses</span></div></div></div>
  <div class="cols c2">
    <div class="card"><div class="card-h">${ic('users')}<h3>Por setor</h3></div>${barras(conta(c => ct(c).setor))}</div>
    <div class="card"><div class="card-h">${ic('shield')}<h3>Por cargo</h3></div>${barras(conta(c => ct(c).cargo))}</div>
    <div class="card"><div class="card-h">${ic('home')}<h3>Tempo de casa</h3></div>${barras(ord(conta(faixaCasa)))}</div>
    <div class="card"><div class="card-h">${ic('cake')}<h3>Faixa etária</h3></div>${barras(ord(conta(faixaIdade)))}</div>
    <div class="card"><div class="card-h">${ic('users')}<h3>Sexo</h3></div>${barras(conta(c => (c.pessoal || {}).sexo))}</div>
    <div class="card"><div class="card-h">${ic('file')}<h3>Tipo de contrato</h3></div>${barras(conta(c => ct(c).tipo))}</div>
  </div>
  <div class="card" style="margin-top:14px"><div class="card-h">${ic('chart')}<h3>Admissões e desligamentos — últimos 12 meses</h3></div><div class="tblw"><table class="tbl"><thead><tr><th>Mês</th>${mov.map(x => `<th style="text-align:center">${x.m.slice(5)}/${x.m.slice(2, 4)}</th>`).join('')}</tr></thead><tbody>
    <tr><td><b>Admissões</b></td>${mov.map(x => `<td style="text-align:center">${x.adm || '·'}</td>`).join('')}</tr><tr><td><b>Desligamentos</b></td>${mov.map(x => `<td style="text-align:center">${x.desl || '·'}</td>`).join('')}</tr></tbody></table></div>
    <div class="muted" style="font-size:12px;margin-top:8px">Rotatividade = média de admissões e desligamentos dividida pelo número de ativos. Desligamentos contam pela data informada na aba Contrato.</div></div>`;
}

/* =========================== DOCUMENTOS =========================== */
async function pgDocs() {
  const v = $('#view'); v.innerHTML = sk(4);
  let A; try { await tudo(); A = S.arqTodos || (S.arqTodos = (await api('ccArqTodos')).arquivos || []); } catch (e) { return erroV(e); }
  const f = { q: '', cat: '' };
  acoes(`<button class="btn" id="rf">${ic('refresh')} Atualizar</button>`);
  $('#rf').onclick = () => { S.arqTodos = null; pgDocs(); };
  v.innerHTML = `<div class="toolbar"><input class="input search" id="q" placeholder="Buscar por colaborador, arquivo ou descrição..."><select class="input" id="cat"><option value="">Todas as pastas</option>${CATS.map(k => `<option>${k}</option>`).join('')}</select><span class="badge" id="n"></span></div><div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Documento</th><th>Pasta</th><th>Enviado</th><th>Tamanho</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => {
    const q = norm(f.q), R = A.filter(a => (!f.cat || a.categoria === f.cat) && (!q || norm([cBy(a.colab).nome, a.nome, a.descricao].join(' ')).includes(q))).sort((a, b) => String(b.em).localeCompare(String(a.em)));
    $('#n').textContent = R.length + ' arquivo(s)';
    $('#tb').innerHTML = R.length ? R.slice(0, 400).map(a => { const [k, t] = tipoArq(a); return `<tr><td>${linkC(cBy(a.colab))}</td><td><div style="display:flex;gap:10px;align-items:center"><div class="fi sm ${k}">${t}</div><div><b>${h(a.descricao || a.nome)}</b>${a.descricao ? `<div class="muted" style="font-size:12px">${h(a.nome)}</div>` : ''}</div></div></td><td><span class="badge">${h(a.categoria)}</span></td><td>${new Date(a.em).toLocaleDateString('pt-BR')}<div class="muted" style="font-size:12px">${h(titulo(a.por))}</div></td><td>${fmtBytes(a.tamanho)}</td><td style="white-space:nowrap"><button class="btn sm" data-ver="${h(a.id)}" data-busy="Abrindo...">${ic('eye')} Ver</button> <button class="btn sm ghost" data-bx="${h(a.id)}" data-busy="...">${ic('down')}</button></td></tr>`; }).join('') : '<tr><td colspan="6" class="empty">Nenhum documento com esses filtros.</td></tr>';
    $$('[data-ver]').forEach(b => b.onclick = () => abrirArq(b, b.dataset.ver, false)); $$('[data-bx]').forEach(b => b.onclick = () => abrirArq(b, b.dataset.bx, true));
  };
  $('#q').oninput = e => { f.q = e.target.value; draw(); }; $('#cat').onchange = e => { f.cat = e.target.value; draw(); };
  draw();
}
const DOC_OBRIG = ['Documentos pessoais', 'Admissão', 'Contrato e aditivos', 'ASO e saúde ocupacional'];
async function pgDocsPend() {
  const v = $('#view'); v.innerHTML = sk(4);
  let A; try { await tudo(); A = S.arqTodos || (S.arqTodos = (await api('ccArqTodos')).arquivos || []); } catch (e) { return erroV(e); }
  const tem = {}; A.forEach(a => { (tem[a.colab] = tem[a.colab] || {})[a.categoria] = 1; });
  const R = ativos(S.colabs).map(c => ({ c, falta: DOC_OBRIG.filter(k => !(tem[c.id] || {})[k]), cad: faltando(c) })).filter(x => x.falta.length || x.cad.length).sort((a, b) => (b.falta.length + b.cad.length) - (a.falta.length + a.cad.length));
  acoes('');
  v.innerHTML = `<div class="note" style="margin-bottom:14px">${ic('folder')} Toda pasta deve ter pelo menos: ${DOC_OBRIG.join(', ')}. E o cadastro precisa dos dados obrigatórios do eSocial.</div>
  <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Documentos que faltam na pasta</th><th>Dados que faltam no cadastro</th><th></th></tr></thead><tbody>${R.length ? R.map(x => `<tr><td>${linkC(x.c)}</td><td>${x.falta.map(k => `<span class="badge b-warn">${h(k)}</span>`).join(' ') || '<span class="badge b-ok">completa</span>'}</td><td style="max-width:360px">${x.cad.length ? `<span class="muted" style="font-size:12.5px">${h(x.cad.join(', '))}</span>` : '<span class="badge b-ok">completo</span>'}</td><td><a class="btn sm" href="#/colaborador/${encodeURIComponent(x.c.id)}">Abrir</a></td></tr>`).join('') : '<tr><td colspan="4" class="empty">Tudo em dia: nenhuma pendência.</td></tr>'}</tbody></table></div></div>`;
}

/* =========================== GRADE MENSAL (calendário e escala) =========================== */
function gradeHTML(L, m, cel, opt) {
  const D = mesDias(m), hj = hoje(), grupos = {};
  L.forEach(c => { const s = ct(c).setor || 'SEM SETOR'; (grupos[s] = grupos[s] || []).push(c); });
  const head = `<tr><th class="nm">Colaborador</th>${D.map(d => { const w = dow(d), fr = feriado(d); return `<th class="${w === 0 || w === 6 ? 'we' : ''} ${d === hj ? 'hj' : ''} ${fr ? 'fr' : ''}" title="${h(fr)}">${DS[w]}<br><b>${+d.slice(8)}</b></th>`; }).join('')}${opt.tot ? '<th>Total</th>' : ''}</tr>`;
  let rows = '';
  Object.keys(grupos).sort().forEach(g => {
    rows += `<tr class="sec"><td class="nm" colspan="${D.length + 1 + (opt.tot ? 1 : 0)}">${h(titulo(g))}</td></tr>`;
    grupos[g].sort((a, b) => a.nome.localeCompare(b.nome)).forEach(c => {
      let tot = 0;
      rows += `<tr><td class="nm"><a href="#/colaborador/${encodeURIComponent(c.id)}"><b>${h(titulo(c.nome))}</b></a><span>${h(opt.sub ? opt.sub(c) : titulo(ct(c).cargo || ''))}</span></td>${D.map(d => { const x = cel(c, d); if (x && x.conta) tot++; const w = dow(d); return `<td class="${w === 0 || w === 6 ? 'we' : ''} ${d === hj ? 'hj' : ''} ${opt.click ? 'ck' : ''}" data-c="${h(c.id)}" data-d="${d}" title="${h(x && x.t || '')}">${x && x.s ? `<span class="cel" style="background:${x.c};color:${x.fg || '#fff'}">${h(x.s)}</span>` : ''}</td>`; }).join('')}${opt.tot ? `<td><b>${tot}</b></td>` : ''}</tr>`;
    });
  });
  if (opt.rodape) rows += opt.rodape(D);
  return `<div class="gr"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}
const legenda = itens => `<div class="leg">${itens.map(([s, c, t]) => `<span><i style="background:${c}"></i><b>${s}</b> ${t}</span>`).join('')}</div>`;
const LEG_AUS = [['FE', COR_FE, 'Férias'], ...TIPOS_AUS.map(([t, s, c]) => [s, c, t]), ['SU', COR_SU, 'Suspensão']];

/* =========================== AUSÊNCIAS E FÉRIAS =========================== */
async function pgCalendario() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  const nav = mesNav(pgCalendario);
  acoes(nav.html + (GER() ? `<button class="btn" id="sF">${ic('plane')} Solicitar férias</button><button class="btn primary" id="sA">${ic('plus')} Solicitar ausência</button>` : `<button class="btn" id="nF">${ic('plane')} Programar férias</button><button class="btn primary" id="nA">${ic('plus')} Registrar ausência</button>`)); nav.ligar($('#hact')); if ($('#sF')) { $('#sF').onclick = () => formSolic('Férias'); $('#sA').onclick = () => formSolic('Ausência'); }
  if ($('#nF')) { $('#nF').onclick = () => formFerias(null, {}); $('#nA').onclick = () => formAus(null, {}); }
  const fixa = (c, d) => folgaDia(c, d);
  v.innerHTML = gradeHTML(ativos(S.colabs).filter(visAus), S.mes, (c, d) => { const x = marcaDia(c, d); if (x) return Object.assign({ conta: true }, x); if (feriado(d)) return { s: 'FR', c: '#fde68a', fg: '#7c5a00', t: feriado(d) }; if (fixa(c, d)) return { s: '·', c: 'transparent', fg: '#94a3b8', t: 'Folga fixa' }; return null; }, { click: !GER(), tot: true, sub: c => (foraHoje(c) || {}).t || titulo(ct(c).cargo || '') }) + legenda(LEG_AUS.concat([['FR', '#fde68a', 'Feriado'], ['·', '#e2e8f0', 'Folga fixa']])) + '<div class="muted" style="font-size:12px;margin-top:6px">Toque num dia vazio para registrar uma ausência; toque numa marcação para abrir o lançamento. Total = dias fora no mês.</div>';
  $$('.gr td.ck').forEach(td => td.onclick = () => { const x = marcaDia(cBy(td.dataset.c), td.dataset.d); if (x && x.r) return abrirReg(x.r); formAus(null, { colab: td.dataset.c, ini: td.dataset.d }); });
}
function abrirReg(r) { if (r.tipo === 'ferias') return formFerias(r); if (r.tipo === 'ausencia') return formAus(r); if (r.tipo === 'medida') return formMedida(r); if (r.tipo === 'ponto') return formPonto(r); }
const posSalvar = () => { const a = $('.tabs a.on[data-aba]'); if (a && location.hash.startsWith('#/colaborador/')) { const id = decodeURIComponent(location.hash.split('/')[2]); abrirAba(cBy(id), a.dataset.aba); } else route(); };
function formAus(r, pre, cb) {
  r = r || Object.assign({ tipo: 'ausencia', sub: 'Atestado médico', ini: hoje(), fim: '' }, pre);
  const m = modal(r.id ? 'Ausência' : 'Registrar ausência', `<div class="field"><label>Colaborador</label>${colabSel('aC', r.colab)}</div>
    <div class="grid2"><div class="field"><label>Tipo</label><select class="input" id="aT">${TIPOS_AUS.map(([t]) => `<option ${r.sub === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label>CID (atestado, opcional)</label><input class="input" id="aCid" value="${h(r.cid)}"></div></div>
    <div class="grid3"><div class="field"><label>De</label><input class="input" type="date" id="aI" value="${h(r.ini)}"></div><div class="field"><label>Até</label><input class="input" type="date" id="aF" value="${h(r.fim || r.ini)}"></div><div class="field"><label>Horas (se parcial)</label><input class="input" id="aH" placeholder="ex.: 2:30" value="${h(r.horas)}"></div></div>
    <div class="field"><label>Observação</label><textarea class="input" id="aO">${h(r.obs)}</textarea></div>
    <div class="muted" id="aInfo" style="font-size:12.5px"></div>
    ${r.id ? `<div style="margin-top:12px"><button class="btn sm danger" id="aDel">${ic('trash')} Excluir lançamento</button></div>` : ''}`, 'Salvar', async () => {
      const o = Object.assign({}, r, { colab: $('#aC', m).value, sub: $('#aT', m).value, ini: $('#aI', m).value, fim: $('#aF', m).value || $('#aI', m).value, horas: $('#aH', m).value.trim(), cid: $('#aCid', m).value.trim(), obs: $('#aO', m).value.trim() });
      if (!o.colab) throw new Error('Escolha o colaborador.'); if (!o.ini) throw new Error('Informe a data.'); if (o.fim < o.ini) throw new Error('A data final é antes da inicial.');
      o.dias = nDias(o.ini, o.fim); const nv = await salvarReg(o); toast('Ausência registrada'); if (cb) cb(nv); posSalvar();
    });
  const info = () => { const d = nDias($('#aI', m).value, $('#aF', m).value || $('#aI', m).value), t = $('#aT', m).value; $('#aInfo', m).innerHTML = `${d > 0 ? d + ' dia(s). ' : ''}${t === 'Falta injustificada' ? 'Desconta o dia e o repouso semanal (DSR) da semana, e conta para o direito de férias (art. 130 da CLT).' : t === 'Atestado médico' ? (d > 15 ? '<b>Mais de 15 dias: a partir do 16º dia o afastamento é pelo INSS.</b>' : 'Os primeiros 15 dias são pagos pela empresa. Guarde o atestado na pasta (Atestados).') : t === 'Licença casamento (gala)' ? 'Até 3 dias consecutivos (art. 473, II da CLT).' : t === 'Licença falecimento (nojo)' ? 'Até 2 dias consecutivos (art. 473, I da CLT).' : t === 'Licença paternidade' ? '5 dias (20 se a empresa for do Empresa Cidadã).' : t === 'Licença maternidade' ? '120 dias (180 se a empresa for do Empresa Cidadã).' : ''}`; };
  ['#aI', '#aF', '#aT'].forEach(s => $(s, m).addEventListener('change', info)); info();
  if ($('#aDel', m)) $('#aDel', m).onclick = () => { m.remove(); confirmaExcluir(r); };
}
function confirmaExcluir(r) { modal('Excluir lançamento', `<p>Excluir este lançamento de <b>${h(titulo(cBy(r.colab).nome))}</b>? Isso não pode ser desfeito.</p>`, 'Excluir', async () => { await excluirReg(r.id); toast('Lançamento excluído'); posSalvar(); }, true); }
function formFerias(r, pre, cb) {
  pre = pre || {}; r = r || Object.assign({ tipo: 'ferias', dias: 30, abono: 0 }, pre);
  const m = modal(r.id ? 'Férias' : 'Programar férias', `<div class="field"><label>Colaborador</label>${colabSel('fC', r.colab)}</div>
    <div class="field"><label>Período aquisitivo</label><select class="input" id="fP"></select></div>
    <div class="grid3"><div class="field"><label>Início das férias</label><input class="input" type="date" id="fI" value="${h(r.ini)}"></div><div class="field"><label>Dias de gozo</label><input class="input" type="number" min="5" max="30" id="fD" value="${h(r.dias)}"></div><div class="field"><label>Abono (dias vendidos)</label><input class="input" type="number" min="0" max="10" id="fA" value="${h(r.abono || 0)}"></div></div>
    <label class="chk"><input type="checkbox" id="f13" ${r.adiant13 ? 'checked' : ''}> Adiantar a 1ª parcela do 13º salário</label>
    <div class="field" style="margin-top:8px"><label>Observação</label><input class="input" id="fO" value="${h(r.obs)}"></div>
    <div id="fInfo" class="note" style="margin-top:4px"></div>
    ${r.id ? `<div style="margin-top:12px;display:flex;gap:8px"><button class="btn sm" id="fAv">${ic('print')} Aviso de férias</button><button class="btn sm danger" id="fDel">${ic('trash')} Excluir</button></div>` : ''}`, 'Salvar', async () => {
      const o = Object.assign({}, r, { colab: $('#fC', m).value, periodo: $('#fP', m).value, ini: $('#fI', m).value, dias: +$('#fD', m).value || 0, abono: +$('#fA', m).value || 0, adiant13: $('#f13', m).checked, obs: $('#fO', m).value.trim() });
      if (!o.colab) throw new Error('Escolha o colaborador.'); if (!o.periodo) throw new Error('Este colaborador não tem período aquisitivo (falta a data de admissão).'); if (!o.ini) throw new Error('Informe o início das férias.');
      if (o.dias < 5) throw new Error('Nenhum período de férias pode ter menos de 5 dias (art. 134, §1º da CLT).'); if (o.abono > 10) throw new Error('O abono é de no máximo 1/3 das férias (10 dias).');
      const p = periodos(cBy(o.colab)).find(x => x.ini === o.periodo), usado = p ? p.gozo - (r.id && r.periodo === o.periodo ? (+r.dias || 0) + (+r.abono || 0) : 0) : 0;
      if (p && o.dias + o.abono + usado > p.direito) throw new Error(`O saldo deste período é de ${p.direito - usado} dia(s).`);
      const nv = await salvarReg(o); toast('Férias salvas'); if (cb) cb(nv); posSalvar(); if (!r.id && confirm('Gerar o aviso de férias para assinatura?')) avisoFerias(nv);
    });
  const encher = () => { const c = cBy($('#fC', m).value), P = $('#fC', m).value ? periodos(c).filter(p => p.saldo > 0 || p.ini === r.periodo) : [];
    $('#fP', m).innerHTML = P.length ? P.map(p => `<option value="${p.ini}" ${r.periodo === p.ini ? 'selected' : ''}>${br(p.ini)} a ${br(p.fim)} · saldo ${p.saldo} dia(s) · ${ST_PER[p.st][0]}</option>`).join('') : '<option value="">sem período disponível</option>'; info(); };
  const info = () => { const ini = $('#fI', m).value, d = +$('#fD', m).value || 0; if (!ini) { $('#fInfo', m).innerHTML = ic('plane') + ' Informe o início para ver o retorno e os prazos.'; return; }
    const fim = addD(ini, d - 1), w = dow(ini), avisos = [];
    if ([1, 2].some(k => { const x = addD(ini, k); return dow(x) === 0 || feriado(x); }) || dow(ini) === 0 || feriado(ini)) avisos.push('As férias não podem começar nos 2 dias que antecedem feriado ou repouso semanal (art. 134, §3º).');
    if (diasAte(ini) < 30) avisos.push('O aviso de férias deve ser dado com 30 dias de antecedência (art. 135).');
    const p = periodos(cBy($('#fC', m).value)).find(x => x.ini === $('#fP', m).value); if (p && p.st === 'concessivo' && ini > p.inicioAte) avisos.push('Começando nessa data, parte das férias cai depois do prazo: pagamento em dobro (art. 137).');
    $('#fInfo', m).innerHTML = `<div>${ic('plane')} ${DS[w]} ${br(ini)} a ${br(fim)} · retorno em <b>${br(addD(fim, 1))}</b> · pagamento até <b>${br(addD(ini, -2))}</b> (art. 145)${avisos.length ? '<br><b style="color:var(--bad)">' + avisos.join('<br>') + '</b>' : ''}</div>`; };
  $('#fC', m).onchange = encher; ['#fI', '#fD', '#fP'].forEach(s => $(s, m).addEventListener('change', info)); encher();
  if ($('#fAv', m)) $('#fAv', m).onclick = () => avisoFerias(r);
  if ($('#fDel', m)) $('#fDel', m).onclick = () => { m.remove(); confirmaExcluir(r); };
}
function jaTirou(alvo) { // marca períodos como já gozados antes do sistema (histórico: não aparece no calendário nem na folha)
  if (!alvo.length) return; const um = alvo.length === 1 ? alvo[0] : null;
  const m = modal(um ? 'Férias já tiradas' : 'Marcar períodos como já tirados', `${um ? `<p style="margin-top:0"><b>${h(titulo(um.c.nome))}</b> · período aquisitivo ${br(um.p.ini)} a ${br(um.p.fim)} · saldo de <b>${um.p.saldo} dia(s)</b>.</p>
    <div class="grid2"><div class="field"><label>Dias gozados</label><input class="input" type="number" min="1" max="${um.p.saldo}" id="jD" value="${um.p.saldo}"></div><div class="field"><label>Quando tirou (opcional)</label><input class="input" type="date" id="jI"></div></div>`
    : `<p style="margin-top:0">Marcar <b>${alvo.length} período(s)</b> de ${new Set(alvo.map(a => a.c.id)).size} colaborador(es) como já gozados, com o saldo inteiro de cada um?</p>`}
    <div class="field"><label>Observação</label><input class="input" id="jO" value="Gozadas antes da implantação do sistema"></div>
    <div class="muted" style="font-size:12.5px">Fica registrado no histórico de férias da pessoa, sem aparecer no calendário nem na folha. Dá para desfazer na aba Férias do colaborador.</div>`, 'Confirmar', async (mm, bt) => {
      const obs = $('#jO', mm).value.trim() || 'Gozadas antes da implantação do sistema';
      for (let i = 0; i < alvo.length; i++) { const { c, p } = alvo[i]; if (alvo.length > 1) bt.innerHTML = `<span class="spin"></span> ${i + 1} de ${alvo.length}`;
        const d = um ? Math.max(1, Math.min(p.saldo, +$('#jD', mm).value || p.saldo)) : p.saldo, ini = um && $('#jI', mm).value ? $('#jI', mm).value : addD(p.fim, 1);
        await salvarReg({ tipo: 'ferias', colab: c.id, periodo: p.ini, ini, dias: d, abono: 0, historico: true, obs }); }
      toast(alvo.length === 1 ? 'Período marcado como já tirado' : alvo.length + ' períodos marcados como já tirados'); route(); });
}
async function pgSaldosFerias() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  const f = { st: 'pend', q: '' };
  acoes(`<button class="btn primary" id="nF">${ic('plane')} Programar férias</button>`); $('#nF').onclick = () => formFerias(null, {});
  const linhas = ativos(S.colabs).map(c => { const P = periodos(c); return { c, P, ab: P.filter(p => p.st !== 'quitado'), venc: P.filter(p => p.st === 'vencida').length, saldo: P.filter(p => p.st !== 'aquisicao').reduce((s, p) => s + p.saldo, 0), atual: P.find(p => p.st === 'aquisicao') }; });
  const nV = linhas.filter(x => x.venc).length, nC = linhas.filter(x => x.ab.some(p => p.st === 'concessivo')).length, nSem = linhas.filter(x => !ct(x.c).admissao).length;
  v.innerHTML = `${nV ? `<div class="note" style="margin-bottom:12px;border-color:var(--warn)">${ic('alert')} <b>${linhas.reduce((s, x) => s + x.venc, 0)} período(s) aparecem como vencidos.</b> Se as férias já foram tiradas antes do sistema, marque como <b>“Já tirou”</b> (um por um, selecionando vários ou pelo quadro de implantação no fim da página). Eles saem dos alertas, das notificações e dos relatórios, e ficam no histórico.</div>` : ''}
  <div class="selbar" id="selb" style="display:none"><b id="selN"></b><span class="spacer"></span><button class="btn sm" id="selX">Limpar seleção</button><button class="btn sm primary" id="selQ">${ic('check')} Marcar como já tirados</button></div>
  <div class="kpis"><div class="kpi w"><div class="ic">${ic('plane')}</div><div><b>${nC}</b><span>com férias a gozar</span></div></div><div class="kpi" style="--x:1"><div class="ic" style="background:var(--bad-bg);color:var(--bad)">${ic('alert')}</div><div><b>${nV}</b><span>com férias vencidas</span></div></div><div class="kpi o"><div class="ic">${ic('cal')}</div><div><b>${(S.regs || []).filter(r => r.tipo === 'ferias' && r.ini >= hoje()).length}</b><span>férias programadas</span></div></div><div class="kpi"><div class="ic">${ic('clock')}</div><div><b>${nSem}</b><span>sem data de admissão</span></div></div></div>
  <div class="toolbar"><input class="input search" id="q" placeholder="Buscar colaborador..."><select class="input" id="st"><option value="pend">Com saldo a gozar</option><option value="venc">Só vencidas</option><option value="todos">Todos</option></select></div>
  <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th style="width:28px"><input type="checkbox" id="qAll" title="Selecionar todos os períodos da lista"></th><th>Colaborador</th><th>Admissão</th><th>Período aquisitivo</th><th>Direito</th><th>Gozado/vendido</th><th>Saldo</th><th>Sair até</th><th>Situação</th><th></th><th>Período atual</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>
  <div class="card" style="margin-top:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:260px"><b>Implantação: férias que já foram gozadas antes do sistema</b><div class="muted" style="font-size:12.5px">Para os períodos antigos não aparecerem como vencidos, quite de uma vez todos os que terminaram antes da data escolhida (fica registrado como histórico, sem aparecer no calendário nem na folha). Depois ajuste um a um na aba Férias de cada colaborador, se precisar.</div></div><label class="field" style="margin:0"><span class="muted" style="font-size:12px;font-weight:600">períodos que terminaram até</span><input class="input" type="date" id="qAte" value="${addD(hoje(), -365)}"></label><button class="btn" id="qBt" data-busy="Quitando...">${ic('check')} Quitar como gozadas</button></div>
  <div class="muted" style="font-size:12px;margin-top:8px">Direito conforme as faltas injustificadas lançadas (art. 130 da CLT). "Sair até" é a última data para começar as férias sem pagamento em dobro (art. 137).</div>`;
  const draw = () => { const q = norm(f.q); let rows = '';
    linhas.filter(x => (!q || norm(x.c.nome).includes(q)) && (f.st === 'todos' || (f.st === 'venc' ? x.venc : x.ab.some(p => p.st !== 'aquisicao')))).sort((a, b) => b.venc - a.venc || b.saldo - a.saldo).forEach(x => {
      const P = f.st === 'todos' ? (x.ab.filter(p => p.st !== 'aquisicao').length ? x.ab.filter(p => p.st !== 'aquisicao') : [null]) : x.ab.filter(p => p.st !== 'aquisicao' && (f.st !== 'venc' || p.st === 'vencida'));
      P.forEach((p, i) => { rows += `<tr><td>${p ? `<input type="checkbox" class="qck" data-c="${h(x.c.id)}" data-p="${h(p.ini)}">` : ''}</td>${i === 0 ? `<td rowspan="${P.length}">${linkC(x.c)}</td><td rowspan="${P.length}">${br(ct(x.c).admissao)}</td>` : ''}${p ? `<td>${br(p.ini)} a ${br(p.fim)}</td><td>${p.direito}${p.faltas > 5 ? ` <small class="muted">(${p.faltas} faltas)</small>` : ''}</td><td>${p.gozo}</td><td><b>${p.saldo}</b></td><td>${br(p.inicioAte)}</td><td><span class="badge ${ST_PER[p.st][1]}">${ST_PER[p.st][0]}</span></td><td><button class="btn sm ghost" data-qt="${h(x.c.id)}|${h(p.ini)}" title="Este período já foi gozado antes do sistema">${ic('check')} Já tirou</button></td>` : '<td colspan="7" class="muted">nenhum período vencido em aberto</td>'}${i === 0 ? `<td rowspan="${P.length}">${x.atual ? `${x.atual.meses}/12 avos · ${x.atual.prop} dias` : '—'}</td><td rowspan="${P.length}"><button class="btn sm" data-pf="${h(x.c.id)}">${ic('plane')} Programar</button></td>` : ''}</tr>`; });
    });
    $('#tb').innerHTML = rows || '<tr><td colspan="12" class="empty">Ninguém com esses filtros.</td></tr>';
    $$('[data-qt]').forEach(b => b.onclick = () => { const [cid, pi] = b.dataset.qt.split('|'); jaTirou([{ c: cBy(cid), p: periodos(cBy(cid)).find(x => x.ini === pi) }]); });
    $$('.qck').forEach(k => k.onchange = selUI); if ($('#qAll')) $('#qAll').checked = false; selUI();
    $$('[data-pf]').forEach(b => b.onclick = () => formFerias(null, { colab: b.dataset.pf })); };
  const selUI = () => { const n = $$('.qck:checked').length; $('#selb').style.display = n ? '' : 'none'; $('#selN').textContent = n + ' período(s) selecionado(s)'; };
  $('#qAll').onchange = e => { $$('.qck').forEach(k => { k.checked = e.target.checked; }); selUI(); };
  $('#selX').onclick = () => { $$('.qck').forEach(k => { k.checked = false; }); $('#qAll').checked = false; selUI(); };
  $('#selQ').onclick = () => jaTirou($$('.qck:checked').map(k => ({ c: cBy(k.dataset.c), p: periodos(cBy(k.dataset.c)).find(x => x.ini === k.dataset.p) })).filter(a => a.p));
  $('#q').oninput = e => { f.q = e.target.value; draw(); }; $('#st').onchange = e => { f.st = e.target.value; draw(); };
  $('#qBt').onclick = e => { const ate = $('#qAte').value; if (!ate) return toast('Escolha a data', true); const alvo = []; linhas.forEach(x => x.P.forEach(p => { if (p.st !== 'aquisicao' && p.saldo > 0 && p.fim <= ate) alvo.push({ c: x.c, p }); }));
    if (!alvo.length) return toast('Nenhum período em aberto terminado até essa data.');
    modal('Quitar férias antigas', `<p>Registrar como gozados <b>${alvo.length} período(s)</b> de ${new Set(alvo.map(a => a.c.id)).size} colaborador(es), terminados até ${br(ate)}?</p><p class="muted">Use só para férias que já foram tiradas antes do sistema. Dá para excluir depois na aba Férias de cada um.</p>`, 'Quitar', async (m, bt) => {
      for (let i = 0; i < alvo.length; i++) { bt.innerHTML = `<span class="spin"></span> ${i + 1} de ${alvo.length}`; const { c, p } = alvo[i]; await salvarReg({ tipo: 'ferias', colab: c.id, periodo: p.ini, ini: addD(p.fim, 1), dias: p.saldo, abono: 0, historico: true, obs: 'Gozadas antes da implantação do sistema' }); }
      toast(alvo.length + ' período(s) quitado(s)'); pgSaldosFerias(); }); };
  draw();
}
async function pgLancamentos() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  const f = { t: '', c: '' }, nav = mesNav(pgLancamentos);
  acoes(nav.html + `<button class="btn" id="nF">${ic('plane')} Programar férias</button><button class="btn primary" id="nA">${ic('plus')} Registrar ausência</button>`); nav.ligar($('#hact'));
  $('#nF').onclick = () => formFerias(null, {}); $('#nA').onclick = () => formAus(null, {});
  const D = mesDias(S.mes), i0 = D[0], f0 = D[D.length - 1];
  const R = (S.regs || []).filter(r => (r.tipo === 'ausencia' || r.tipo === 'ferias') && sobrepoe(iniReg(r), fimReg(r), i0, f0));
  const tot = {}; R.forEach(r => { const k = r.tipo === 'ferias' ? 'Férias' : r.sub; tot[k] = (tot[k] || 0) + sobrepoe(iniReg(r), fimReg(r), i0, f0); });
  v.innerHTML = `<div class="chips">${Object.entries(tot).map(([k, n]) => `<span class="badge" style="font-size:12.5px;padding:6px 11px"><i class="dot" style="background:${k === 'Férias' ? COR_FE : (AUS[k] || AUS.Outros).c}"></i>${h(k)}: <b>${n} dia(s)</b></span>`).join('') || '<span class="muted">Nenhum lançamento neste mês.</span>'}</div>
  <div class="toolbar"><select class="input" id="ft"><option value="">Todos os tipos</option><option>Férias</option>${TIPOS_AUS.map(([t]) => `<option>${t}</option>`).join('')}</select>${colabSel('fc', '', true)}<button class="btn" id="csv">${ic('down')} Excel</button></div>
  <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Tipo</th><th>Período</th><th>Dias</th><th>Observação</th><th>Lançado por</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  let F = [];
  const draw = () => { F = R.filter(r => (!f.t || (f.t === 'Férias' ? r.tipo === 'ferias' : r.sub === f.t)) && (!f.c || r.colab === f.c)).sort((a, b) => iniReg(a).localeCompare(iniReg(b)));
    $('#tb').innerHTML = F.length ? F.map(r => { const t = r.tipo === 'ferias' ? 'Férias' : r.sub, cor = r.tipo === 'ferias' ? COR_FE : (AUS[r.sub] || AUS.Outros).c; return `<tr class="click" data-r="${h(r.id)}"><td>${linkC(cBy(r.colab))}</td><td><span class="badge" style="background:${cor};color:#fff;border:0">${h(t)}</span></td><td>${br(iniReg(r))}${fimReg(r) !== iniReg(r) ? ' a ' + br(fimReg(r)) : ''}</td><td>${r.tipo === 'ferias' ? r.dias + (r.abono ? ' + ' + r.abono + ' abono' : '') : (r.horas ? r.horas + ' h' : nDias(r.ini, r.fim || r.ini))}</td><td class="muted">${h(r.obs || r.cid || '')}</td><td class="muted" style="font-size:12px">${h(titulo(r.criadoPor || ''))}</td><td>${ic('right')}</td></tr>`; }).join('') : '<tr><td colspan="7" class="empty">Nenhum lançamento.</td></tr>';
    $$('#tb tr[data-r]').forEach(tr => tr.onclick = e => { if (e.target.closest('a')) return; abrirReg(S.regs.find(x => x.id === tr.dataset.r)); }); };
  $('#ft').onchange = e => { f.t = e.target.value; draw(); }; $('#fc').onchange = e => { f.c = e.target.value; draw(); };
  $('#csv').onclick = () => csv('ausencias_' + S.mes, [['Colaborador', r => cBy(r.colab).nome], ['Tipo', r => r.tipo === 'ferias' ? 'Férias' : r.sub], ['Início', r => br(iniReg(r))], ['Fim', r => br(fimReg(r))], ['Dias', r => r.dias || nDias(r.ini, r.fim || r.ini)], ['Horas', r => r.horas || ''], ['CID', r => r.cid || ''], ['Observação', r => r.obs || '']], F);
  draw();
}
function csv(nome, cols, R) {
  const esc = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const t = '﻿' + [cols.map(c => esc(c[0])).join(';')].concat(R.map(r => cols.map(x => esc(x[1](r))).join(';'))).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = nome + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/* =========================== PONTO E ESCALAS =========================== */
const turnoCod = c => ({ 'Abertura': 'AB', 'Intermediário': 'INT', 'Fechamento': 'FEC', 'Administrativo': 'ADM', 'Gerência': 'GER' })[ct(c).turno] || '';
const horarioTxt = c => { const k = ct(c); return k.entrada && k.saida ? k.entrada + '–' + k.saida + (k.entradaSab && (k.entradaSab !== k.entrada || k.saidaSab !== k.saida) ? ' · sáb ' + k.entradaSab + '–' + k.saidaSab : '') : (k.horario || ''); };
async function pgEscala() {
  const v = $('#view'); v.innerHTML = sk(4);
  let E; try { await tudo(); E = (await docGet('esc_' + S.mes.replace('-', '_'))) || {}; } catch (e) { return erroV(e); }
  const fechado = (S.cfg || {}).domingoFechado !== false, nav = mesNav(pgEscala);
  let mud = false;
  acoes(nav.html + `<button class="btn" id="pr">${ic('print')} Imprimir</button>${GER() ? '' : `<button class="btn primary" id="sv" data-busy="Salvando..." disabled>${ic('check')} Salvar escala</button>`}`); nav.ligar($('#hact'));
  const L = ativos(S.colabs);
  const cel = (c, d) => {
    const x = marcaDia(c, d); if (x) return Object.assign({}, x);
    const o = (E[c.id] || {})[d.slice(8)];
    if (o === 'F') return { s: 'F', c: '#94a3b8', t: 'Folga (alterada)' };
    if (o === 'T') return { s: turnoCod(c) || 'T', c: '#e0e7ff', fg: '#1e3a8a', t: 'Trabalho (alterado) ' + horarioTxt(c), conta: true };
    if (feriado(d)) return { s: 'FR', c: '#fde68a', fg: '#7c5a00', t: feriado(d) };
    if (fechado && dow(d) === 0) return { s: '', c: '', t: 'Loja fechada' };
    if (folgaDia(c, d)) return { s: 'F', c: '#cbd5e1', fg: '#334155', t: 'Folga' };
    const cb = cobreDia(c, d); if (cb) { const H = ((S.cfg || {}).horarios5x2 || {})[cb.cod]; return { s: ({ AB: 'AB', AD: 'ADM', IN: 'INT', FC: 'FEC', GE: 'GER' })[cb.cod] || cb.cod, c: '#fff1e8', fg: '#b3480b', t: 'Cobre a folga de ' + titulo(cb.nome) + (H ? ' · ' + (dow(d) === 6 ? H[3] + '–' + H[4] : H[1] + '–' + H[2]) : ''), conta: true }; }
    return { s: turnoCod(c) || '•', c: '#eef2ff', fg: '#3730a3', t: 'Trabalho ' + (dow(d) === 6 && ct(c).entradaSab ? ct(c).entradaSab + '–' + ct(c).saidaSab : horarioTxt(c)), conta: true };
  };
  const rodape = D => `<tr class="totr"><td class="nm"><b>Trabalhando no dia</b></td>${D.map(d => `<td><b>${L.filter(c => (cel(c, d) || {}).conta).length || ''}</b></td>`).join('')}<td></td></tr>`;
  const draw = () => {
    v.innerHTML = `${!GER() && !L.some(c => ct(c).folga || ct(c).turno) ? `<div class="note" style="margin-bottom:12px">${ic('clock')} Cadastre o horário, o turno e a folga fixa de cada um em <a href="#/ponto/horarios">Horários e folgas</a>: a escala do mês é montada sozinha a partir deles.</div>` : ''}
    ${gradeHTML(L, S.mes, cel, { click: !GER(), tot: true, sub: c => [ct(c).turno, horarioTxt(c)].filter(Boolean).join(' · ') || titulo(ct(c).cargo || ''), rodape })}
    ${legenda([['AB', '#eef2ff', 'Abertura'], ['INT', '#eef2ff', 'Intermediário'], ['FEC', '#eef2ff', 'Fechamento'], ['ADM', '#eef2ff', 'Administrativo'], ['F', '#cbd5e1', 'Folga fixa'], ['F', '#94a3b8', 'Folga alterada'], ['FR', '#fde68a', 'Feriado']].concat(LEG_AUS.slice(0, 4)))}
    <div class="muted" style="font-size:12px;margin-top:6px">Toque num dia para trocar: folga → trabalho → volta ao padrão. ${fechado ? 'Domingo: loja fechada.' : ''} Férias e ausências lançadas aparecem sozinhas.</div>`;
    $$('.gr td.ck').forEach(td => td.onclick = () => { const c = cBy(td.dataset.c), d = td.dataset.d; if (marcaDia(c, d)) return abrirReg(marcaDia(c, d).r);
      const o = (E[c.id] = E[c.id] || {}), k = d.slice(8); if (o[k]) delete o[k]; else o[k] = (cel(c, d) || {}).conta ? 'F' : 'T';
      mud = true; SUJO = true; $('#sv').disabled = false; const y = $('.gr').scrollLeft; draw(); $('.gr').scrollLeft = y; });
  };
  if ($('#sv')) $('#sv').onclick = e => rodar(e.currentTarget, async () => { await docPut('esc_' + S.mes.replace('-', '_'), E); mud = false; SUJO = false; e.currentTarget.disabled = true; toast('Escala salva'); });
  $('#pr').onclick = () => imprimir('Escala de ' + mesNome(S.mes), `<style>.gr table{font-size:9px}.gr th,.gr td{min-width:20px!important;height:22px}.cel{margin:1px!important;height:18px!important;line-height:18px!important;font-size:8.5px!important}.nm{min-width:150px!important}.nm span{display:block;font-size:8px;color:#5d6b86}.sec td{background:#eef2f7;font-weight:700;text-align:left;padding:3px 6px}</style>${gradeHTML(L, S.mes, cel, { tot: true, sub: c => [ct(c).turno, horarioTxt(c)].filter(Boolean).join(' · '), rodape })}`, true);
  draw();
}
async function pgOcorrPonto() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  const nav = mesNav(pgOcorrPonto), f = { t: '', c: '', ab: false };
  acoes(nav.html + `<button class="btn primary" id="nP">${ic('plus')} Nova ocorrência</button>`); nav.ligar($('#hact')); $('#nP').onclick = () => formPonto(null, {});
  const R = (S.regs || []).filter(r => r.tipo === 'ponto' && r.data && r.data.slice(0, 7) === S.mes);
  const soma = t => R.filter(r => r.sub === t).reduce((s, r) => s + (+r.minutos || 0), 0);
  v.innerHTML = `<div class="kpis"><div class="kpi w"><div class="ic">${ic('clock')}</div><div><b>${minHM(soma('Atraso') + soma('Saída antecipada'))}</b><span>atrasos e saídas antecipadas</span></div></div><div class="kpi g"><div class="ic">${ic('plus')}</div><div><b>${minHM(soma('Hora extra 50%') + soma('Hora extra 100%'))}</b><span>horas extras</span></div></div><div class="kpi o"><div class="ic">${ic('alert')}</div><div><b>${R.filter(r => r.sub === 'Esquecimento de marcação').length}</b><span>esquecimentos de marcação</span></div></div><div class="kpi"><div class="ic">${ic('list')}</div><div><b>${R.filter(r => !r.tratado).length}</b><span>em aberto</span></div></div></div>
  <div class="toolbar"><select class="input" id="ft"><option value="">Todos os tipos</option>${Object.keys(PONTO).map(t => `<option>${t}</option>`).join('')}</select>${colabSel('fc', '', true)}<label class="chk"><input type="checkbox" id="fa"> Só em aberto</label></div>
  <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Data</th><th>Colaborador</th><th>Ocorrência</th><th>Tempo</th><th>Observação</th><th>Situação</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>
  <div class="muted" style="font-size:12px;margin-top:8px">Atrasos e horas extras lançados aqui entram na prévia da folha do mês.</div>`;
  const draw = () => { const F = R.filter(r => (!f.t || r.sub === f.t) && (!f.c || r.colab === f.c) && (!f.ab || !r.tratado)).sort((a, b) => b.data.localeCompare(a.data));
    $('#tb').innerHTML = F.length ? F.map(r => `<tr class="click" data-r="${h(r.id)}"><td>${br(r.data)}<div class="muted" style="font-size:12px">${DS[dow(r.data)]}</div></td><td>${linkC(cBy(r.colab))}</td><td><span class="badge ${PONTO[r.sub] < 0 ? 'b-warn' : PONTO[r.sub] > 0 ? 'b-ok' : 'b-info'}">${h(r.sub)}</span></td><td>${r.minutos ? minHM(r.minutos) : '—'}</td><td class="muted">${h(r.obs || '')}</td><td>${r.tratado ? '<span class="badge b-ok">tratada</span>' : `<button class="btn sm" data-ok="${h(r.id)}">${ic('check')} Marcar tratada</button>`}</td><td>${ic('right')}</td></tr>`).join('') : '<tr><td colspan="7" class="empty">Nenhuma ocorrência.</td></tr>';
    $$('#tb tr[data-r]').forEach(tr => tr.onclick = e => { if (e.target.closest('a,button')) return; formPonto(S.regs.find(x => x.id === tr.dataset.r)); });
    $$('[data-ok]').forEach(b => b.onclick = () => rodar(b, async () => { const r = S.regs.find(x => x.id === b.dataset.ok); await salvarReg(Object.assign({}, r, { tratado: true })); pgOcorrPonto(); })); };
  $('#ft').onchange = e => { f.t = e.target.value; draw(); }; $('#fc').onchange = e => { f.c = e.target.value; draw(); }; $('#fa').onchange = e => { f.ab = e.target.checked; draw(); };
  draw();
}
function formPonto(r, pre) {
  r = r || Object.assign({ tipo: 'ponto', sub: 'Atraso', data: hoje() }, pre);
  const m = modal(r.id ? 'Ocorrência de ponto' : 'Nova ocorrência de ponto', `<div class="field"><label>Colaborador</label>${colabSel('pC', r.colab)}</div>
    <div class="grid3"><div class="field"><label>Data</label><input class="input" type="date" id="pD" value="${h(r.data)}"></div><div class="field"><label>Ocorrência</label><select class="input" id="pT">${Object.keys(PONTO).map(t => `<option ${r.sub === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label>Tempo (h:mm)</label><input class="input" id="pM" placeholder="0:15" value="${r.minutos ? Math.floor(r.minutos / 60) + ':' + String(r.minutos % 60).padStart(2, '0') : ''}"></div></div>
    <div class="field"><label>Observação</label><input class="input" id="pO" value="${h(r.obs)}"></div><label class="chk"><input type="checkbox" id="pK" ${r.tratado ? 'checked' : ''}> Tratada (ajustada no ponto ou conversada com o colaborador)</label>
    ${r.id ? `<div style="margin-top:12px"><button class="btn sm danger" id="pDel">${ic('trash')} Excluir</button></div>` : ''}`, 'Salvar', async () => {
      const o = Object.assign({}, r, { colab: $('#pC', m).value, data: $('#pD', m).value, sub: $('#pT', m).value, minutos: hm2min($('#pM', m).value), obs: $('#pO', m).value.trim(), tratado: $('#pK', m).checked });
      if (!o.colab || !o.data) throw new Error('Escolha o colaborador e a data.'); await salvarReg(o); toast('Ocorrência salva'); posSalvar();
    });
  if ($('#pDel', m)) $('#pDel', m).onclick = () => { m.remove(); confirmaExcluir(r); };
}

const TURNO_Q = { AB: 'Abertura', AD: 'Administrativo', IN: 'Intermediário', FC: 'Fechamento', GE: 'Gerência' };
async function importarEscalaQuadro(btn) {
  await rodar(btn, async () => {
    const j = await api('ccEscalaQuadro'), vivas = Object.entries(j.par || {}).filter(([k, v]) => /\|VIVA$/.test(k) && v && v.p);
    if (!vivas.length) throw new Error('Não achei escala 5x2 fixada da Casa & Construção no Quadro.');
    const nk = n => norm(n).replace(/\s+/g, ' '), achados = [], faltam = [], hor = {};
    vivas.forEach(([k, V]) => { Object.assign(hor, V.hor || {}); Object.values(V.p).forEach(x => {
      const c = ativos(S.colabs).find(y => nk(y.nome) === nk(x.n)); if (!c) return faltam.push(x.n);
      const novo = JSON.parse(JSON.stringify(c)), k2 = novo.contrato = novo.contrato || {}, f = String(x.f || ''), w = f.slice(0, 7).split('').map((b, i) => b === '1' && i !== 6 ? i : -1).filter(i => i >= 0);
      if (x.h) { k2.turno = TURNO_Q[x.h.c] || k2.turno; k2.entrada = x.h.a || k2.entrada; k2.saida = x.h.fi || k2.saida; k2.entradaSab = x.h.sa || ''; k2.saidaSab = x.h.sf || ''; k2.horario = k2.entrada + ' às ' + k2.saida; }
      if (w.length === 1) k2.folga = DIAS_SEM[(w[0] + 1) % 7];
      k2.padrao = { f, ini: V.ini, C: V.C || 1 }; k2.escala = '5x2';
      k2.cobre = (x.cobs || []).map(([kk, cod]) => [((V.p[kk] || {}).n) || kk, cod]); if (!k2.cobre.length) delete k2.cobre;
      if (x.papel) k2.papelEscala = x.papel;
      salvarColabBg(novo); achados.push(c.nome); }); });
    if (Object.keys(hor).length) { const n = Object.assign({}, S.cfg, { horarios5x2: hor, domingoFechado: (S.cfg || {}).domingoFechado !== false }); await docPut('config', n); S.cfg = n; }
    modal('Escala 5x2 trazida do Quadro', `<p><b>${achados.length}</b> colaborador(es) atualizados com turno, horário (inclusive o de sábado), folga fixa e cobertura de folga.</p>${faltam.length ? `<p class="muted">Não encontrei aqui no cadastro: ${h(faltam.map(titulo).join(', '))}. Confira se o nome está igual ao do Quadro.</p>` : ''}<p class="muted">Veja o resultado em Ponto e escalas → Escala do mês.</p>`, 'Ver a escala', async () => { location.hash = '#/ponto'; });
    pgHorarios();
  });
}
async function pgHorarios() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  const L = ativos(S.colabs).slice().sort((a, b) => (ct(a).setor || '').localeCompare(ct(b).setor || '') || a.nome.localeCompare(b.nome)), mud = new Set();
  acoes(`<button class="btn" id="impQ" data-busy="Trazendo...">${ic('import')} Trazer escala 5x2 do Quadro</button><button class="btn primary" id="sv" data-busy="Salvando..." disabled>${ic('check')} Salvar horários</button>`);
  $('#impQ').onclick = e => importarEscalaQuadro(e.currentTarget);
  const sel = (k, val, ops) => `<select class="input" data-k="${k}" data-v0="${h(val || '')}"><option value=""></option>${ops.map(o => `<option ${val === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
  v.innerHTML = `<div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl hor"><thead><tr><th>Colaborador</th><th>Setor</th><th>Turno</th><th>Entrada</th><th>Saída</th><th>Sáb. entrada</th><th>Sáb. saída</th><th>Intervalo</th><th>Folga fixa</th><th>Escala</th><th>Jornada</th></tr></thead><tbody>${L.map(c => { const k = ct(c); return `<tr data-id="${h(c.id)}"><td>${linkC(c)}</td><td>${h(titulo(k.setor || ''))}</td><td>${sel('turno', k.turno, TURNOS)}</td><td><input class="input" type="time" data-k="entrada" value="${h(k.entrada)}"></td><td><input class="input" type="time" data-k="saida" value="${h(k.saida)}"></td><td><input class="input" type="time" data-k="entradaSab" value="${h(k.entradaSab)}"></td><td><input class="input" type="time" data-k="saidaSab" value="${h(k.saidaSab)}"></td><td><input class="input" data-k="intervalo" placeholder="1h" value="${h(k.intervalo)}"></td><td>${sel('folga', norm(k.folga) === 'RODIZIO' ? 'Rodízio' : DIAS_SEM[folgaIdx(c)] || '', DIAS_SEM.slice(1).concat(['Domingo', 'Rodízio']))}</td><td>${sel('escala', k.escala, ['6x1', '5x2', '12x36', 'Segunda a sexta'])}</td><td>${sel('jornada', k.jornada, ['44h', '42h', '40h', '36h', '30h', '25h', '20h'])}</td></tr>`; }).join('')}</tbody></table></div></div>
  <div class="muted" style="font-size:12px;margin-top:8px">Esses dados montam a escala do mês e também aparecem na aba Contrato de cada colaborador.</div>`;
  $$('tbody tr', v).forEach(tr => tr.addEventListener('change', () => { mud.add(tr.dataset.id); SUJO = true; $('#sv').disabled = false; }));
  $('#sv').onclick = () => { $$('tbody tr', v).forEach(tr => { if (!mud.has(tr.dataset.id)) return; const c = cBy(tr.dataset.id), novo = JSON.parse(JSON.stringify(c)); novo.contrato = novo.contrato || {};
      $$('[data-k]', tr).forEach(i => { novo.contrato[i.dataset.k] = i.value.trim(); }); if (tr.querySelector('[data-k="folga"]').dataset.v0 !== tr.querySelector('[data-k="folga"]').value) delete novo.contrato.padrao; if (novo.contrato.entrada && novo.contrato.saida) novo.contrato.horario = novo.contrato.entrada + ' às ' + novo.contrato.saida + (novo.contrato.intervalo ? ' (intervalo ' + novo.contrato.intervalo + ')' : '');
      salvarColabBg(novo); });
    toast(mud.size + ' horário(s) salvo(s)'); mud.clear(); SUJO = false; $('#sv').disabled = true; };
}

/* =========================== MEDIDAS DISCIPLINARES =========================== */
async function pgMedidas() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  const f = { t: '', c: '', ano: hoje().slice(0, 4) };
  acoes(`<button class="btn primary" id="nM">${ic('plus')} Nova medida</button>`); $('#nM').onclick = () => formMedida(null, {});
  const R = (S.regs || []).filter(r => r.tipo === 'medida'), anos = [...new Set(R.map(r => (r.data || '').slice(0, 4)).concat([f.ano]))].filter(Boolean).sort().reverse();
  v.innerHTML = `<div class="toolbar"><select class="input" id="fy">${anos.map(a => `<option>${a}</option>`).join('')}<option value="">Todos os anos</option></select><select class="input" id="ft"><option value="">Todas as medidas</option>${MEDIDAS.map(t => `<option>${t}</option>`).join('')}</select>${colabSel('fc', '', true)}</div><div id="kp"></div>
  <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Data</th><th>Colaborador</th><th>Medida</th><th>Motivo</th><th>Ciência</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => { const F = R.filter(r => (!f.ano || (r.data || '').startsWith(f.ano)) && (!f.t || r.sub === f.t) && (!f.c || r.colab === f.c)).sort((a, b) => b.data.localeCompare(a.data));
    $('#kp').innerHTML = `<div class="chips">${MEDIDAS.map(t => `<span class="badge" style="font-size:12.5px;padding:6px 11px">${t}: <b>${F.filter(r => r.sub === t).length}</b></span>`).join('')}</div>`;
    $('#tb').innerHTML = F.length ? F.map(r => `<tr class="click" data-r="${h(r.id)}"><td>${br(r.data)}</td><td>${linkC(cBy(r.colab))}</td><td><span class="badge ${r.sub === 'Suspensão' ? 'b-bad' : r.sub === 'Advertência escrita' ? 'b-warn' : 'b-info'}">${h(r.sub)}${r.sub === 'Suspensão' ? ' · ' + r.dias + ' dia(s)' : ''}</span></td><td>${h(r.motivo || '')}<div class="muted" style="font-size:12px;max-width:380px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h(r.descricao || '')}</div></td><td>${r.sub === 'Advertência verbal' ? '—' : r.ciencia === 'Recusou' ? '<span class="badge b-warn">recusou (testemunhas)</span>' : r.ciencia ? '<span class="badge b-ok">assinou</span>' : '<span class="badge">pendente</span>'}</td><td style="white-space:nowrap">${r.sub !== 'Advertência verbal' ? `<button class="btn sm" data-doc="${h(r.id)}">${ic('print')} Documento</button>` : ''}</td></tr>`).join('') : '<tr><td colspan="6" class="empty">Nenhuma medida registrada.</td></tr>';
    $$('#tb tr[data-r]').forEach(tr => tr.onclick = e => { if (e.target.closest('a,button')) return; formMedida(S.regs.find(x => x.id === tr.dataset.r)); });
    $$('[data-doc]').forEach(b => b.onclick = () => docMedida(S.regs.find(x => x.id === b.dataset.doc))); };
  $('#fy').onchange = e => { f.ano = e.target.value; draw(); }; $('#ft').onchange = e => { f.t = e.target.value; draw(); }; $('#fc').onchange = e => { f.c = e.target.value; draw(); };
  draw();
}
function formMedida(r, pre) {
  r = r || Object.assign({ tipo: 'medida', sub: '', data: hoje(), dias: 1 }, pre);
  const m = modal(r.id ? 'Medida disciplinar' : 'Nova medida disciplinar', `<div class="field"><label>Colaborador</label>${colabSel('mC', r.colab)}</div><div id="mSug"></div>
    <div class="grid2"><div class="field"><label>Medida</label><select class="input" id="mT">${MEDIDAS.map(t => `<option ${r.sub === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label>Data da aplicação</label><input class="input" type="date" id="mD" value="${h(r.data)}"></div></div>
    <div class="grid2" id="mSus"><div class="field"><label>Dias de suspensão</label><input class="input" type="number" min="1" max="30" id="mN" value="${h(r.dias || 1)}"></div><div class="field"><label>Início da suspensão</label><input class="input" type="date" id="mI" value="${h(r.ini || addD(r.data || hoje(), 1))}"></div></div>
    <div class="grid2"><div class="field"><label>Motivo</label><select class="input" id="mM">${MOTIVOS.map(t => `<option ${r.motivo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="field"><label>Data do fato</label><input class="input" type="date" id="mF" value="${h(r.dataFato || r.data)}"></div></div>
    <div class="field"><label>Descrição dos fatos (vai no documento)</label><textarea class="input" id="mDesc" placeholder="Descreva de forma objetiva o que aconteceu, quando e onde.">${h(r.descricao)}</textarea></div>
    <div class="grid3"><div class="field"><label>Ciência do colaborador</label><select class="input" id="mCi"><option value="">Pendente</option><option ${r.ciencia === 'Assinou' ? 'selected' : ''}>Assinou</option><option ${r.ciencia === 'Recusou' ? 'selected' : ''}>Recusou</option></select></div><div class="field"><label>Testemunha 1</label><input class="input" id="mT1" value="${h(r.test1)}"></div><div class="field"><label>Testemunha 2</label><input class="input" id="mT2" value="${h(r.test2)}"></div></div>
    <div class="muted" style="font-size:12px">A punição deve ser aplicada logo após o fato (imediatidade) e ser proporcional. Não se pune duas vezes pelo mesmo fato. Suspensão acima de 30 dias consecutivos configura rescisão injusta (art. 474 da CLT).</div>
    ${r.id ? `<div style="margin-top:12px;display:flex;gap:8px"><button class="btn sm" id="mDoc">${ic('print')} Documento</button><button class="btn sm danger" id="mDel">${ic('trash')} Excluir</button></div>` : ''}`, 'Salvar', async () => {
      const o = Object.assign({}, r, { colab: $('#mC', m).value, sub: $('#mT', m).value, data: $('#mD', m).value, motivo: $('#mM', m).value, dataFato: $('#mF', m).value, descricao: $('#mDesc', m).value.trim(), ciencia: $('#mCi', m).value, test1: $('#mT1', m).value.trim(), test2: $('#mT2', m).value.trim() });
      if (o.sub === 'Suspensão') { o.dias = Math.max(1, +$('#mN', m).value || 1); o.ini = $('#mI', m).value; if (o.dias > 30) throw new Error('Suspensão não pode passar de 30 dias.'); if (!o.ini) throw new Error('Informe o início da suspensão.'); } else { delete o.ini; o.dias = 0; }
      if (!o.colab) throw new Error('Escolha o colaborador.'); if (!o.descricao) throw new Error('Descreva os fatos.');
      if (o.ciencia === 'Recusou' && (!o.test1 || !o.test2)) throw new Error('Quando o colaborador se recusa a assinar, informe duas testemunhas.');
      const nv = await salvarReg(o); toast('Medida registrada'); posSalvar(); if (!r.id && o.sub !== 'Advertência verbal' && confirm('Gerar o documento para assinatura?')) docMedida(nv);
    });
  const sug = () => { const id = $('#mC', m).value; $('#mSug', m).innerHTML = id ? `<div class="note" style="margin-bottom:12px">${ic('gavel')} Histórico nos últimos 12 meses: ${regsDe(id, 'medida').filter(x => x.data >= addD(hoje(), -365) && x.id !== r.id).length} medida(s). Gradação sugerida: <b>${h(sugestaoMedida(id))}</b>. A decisão é do DP com a gestão.</div>` : ''; if (!r.id) { const s = sugestaoMedida(id); $('#mT', m).value = s.startsWith('Suspensão') ? 'Suspensão' : MEDIDAS.includes(s) ? s : 'Suspensão'; const n = s.match(/(\d+) dia/); if (n) $('#mN', m).value = n[1]; } tg(); };
  const tg = () => { $('#mSus', m).style.display = $('#mT', m).value === 'Suspensão' ? '' : 'none'; };
  $('#mC', m).onchange = sug; $('#mT', m).onchange = tg; sug();
  if ($('#mDoc', m)) $('#mDoc', m).onclick = () => docMedida(r);
  if ($('#mDel', m)) $('#mDel', m).onclick = () => { m.remove(); confirmaExcluir(r); };
}
async function pgHistDisc() {
  const v = $('#view'); v.innerHTML = sk(4);
  try { await tudo(); } catch (e) { return erroV(e); }
  acoes(''); const lim = addD(hoje(), -365);
  const L = S.colabs.map(c => { const M = regsDe(c.id, 'medida'); return { c, M, a: M.filter(r => r.data >= lim) }; }).filter(x => x.M.length).sort((a, b) => b.a.length - a.a.length);
  const n = (M, t) => M.filter(r => r.sub === t).length;
  v.innerHTML = `<div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Verbais</th><th>Escritas</th><th>Suspensões (dias)</th><th>Últimos 12 meses</th><th>Última</th><th>Próxima medida sugerida</th></tr></thead><tbody>${L.length ? L.map(x => `<tr><td>${linkC(x.c)}</td><td>${n(x.M, 'Advertência verbal')}</td><td>${n(x.M, 'Advertência escrita')}</td><td>${n(x.M, 'Suspensão')} (${x.M.filter(r => r.sub === 'Suspensão').reduce((s, r) => s + (+r.dias || 0), 0)})</td><td><b>${x.a.length}</b></td><td>${br(x.M.map(r => r.data).sort().pop())}</td><td><span class="badge b-warn">${h(sugestaoMedida(x.c.id))}</span></td></tr>`).join('') : '<tr><td colspan="7" class="empty">Nenhuma medida disciplinar registrada.</td></tr>'}</tbody></table></div></div>
  <div class="muted" style="font-size:12px;margin-top:8px">A sugestão segue a gradação verbal → escrita → suspensão, considerando os últimos 12 meses. Cada caso deve ser analisado pelo DP com a gestão.</div>`;
}

/* =========================== FOLHA =========================== */
async function pgFolha(mesArg) {
  if (/^\d{4}-\d{2}$/.test(mesArg || '')) S.mes = mesArg;
  const v = $('#view'); v.innerHTML = sk(4); const chave = 'folha_' + S.mes.replace('-', '_');
  let F; try { await tudo(); F = (await docGet(chave)) || { status: 'Aberta', linhas: {} }; } catch (e) { return erroV(e); }
  const fechada = F.status === 'Fechada', nav = mesNav(() => { location.hash = '#/folha'; pgFolha(); });
  acoes(nav.html + `<button class="btn" id="csvF">${ic('down')} Excel</button>${fechada ? `<span class="badge b-ok" style="padding:8px 12px">Fechada por ${h(titulo(F.por || ''))}</span>${S.user.adm ? `<button class="btn" id="reab">Reabrir</button>` : ''}` : `<button class="btn" id="svF" data-busy="Salvando...">${ic('check')} Salvar</button><button class="btn primary" id="fch" data-busy="Fechando...">${ic('shield')} Fechar competência</button>`}`); nav.ligar($('#hact'));
  const L = S.colabs.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => ({ c, x: fechada && F.calc && F.calc[c.id] ? F.calc[c.id] : calcFolha(c, S.mes, F.linhas[c.id]) })).filter(o => o.x);
  const T = k => L.reduce((s, o) => s + (+o.x[k] || 0), 0), inp = (id, k, val) => fechada ? R$(val) : `<input class="input money" data-id="${h(id)}" data-k="${k}" value="${val ? String(val).replace('.', ',') : ''}" inputmode="decimal">`;
  v.innerHTML = `<div class="kpis"><div class="kpi"><div class="ic">${ic('users')}</div><div><b>${L.length}</b><span>colaboradores na folha</span></div></div><div class="kpi g"><div class="ic">${ic('plus')}</div><div><b>${R$(T('prov'))}</b><span>proventos estimados</span></div></div><div class="kpi o"><div class="ic">${ic('money')}</div><div><b>${R$(T('desc'))}</b><span>descontos lançados</span></div></div><div class="kpi w"><div class="ic">${ic('alert')}</div><div><b>${L.filter(o => !num(ct(o.c).salario)).length}</b><span>sem salário no cadastro</span></div></div></div>
  <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl folha"><thead><tr><th>Colaborador</th><th>Salário${'<br>'}(dias)</th><th>Faltas + DSR</th><th>Atrasos</th><th>HE 50%</th><th>HE 100%</th><th>Suspensão</th><th>VT 6%</th><th>Adiantamento</th><th>Outros +</th><th>Outros −</th><th>Total estimado</th><th>Observação</th></tr></thead><tbody>
  ${L.map(({ c, x }) => `<tr><td>${linkC(c)}${x.fer ? `<span class="badge b-acc" style="margin-top:4px">${x.fer} dia(s) de férias</span>` : ''}${x.at ? ` <span class="badge b-info" style="margin-top:4px">${x.at} dia(s) de atestado</span>` : ''}</td><td>${R$(x.salario)}<div class="muted sm">${x.diasC} dias</div></td><td>${x.fi ? `${R$(x.dFaltas)}<div class="muted sm">${x.fi} falta(s) + ${x.dsr} DSR</div>` : '—'}</td><td>${x.mAtr ? `${R$(x.dAtr)}<div class="muted sm">${minHM(x.mAtr)}</div>` : '—'}</td><td>${x.mHe50 ? `${R$(x.he50)}<div class="muted sm">${minHM(x.mHe50)}</div>` : '—'}</td><td>${x.mHe100 ? `${R$(x.he100)}<div class="muted sm">${minHM(x.mHe100)}</div>` : '—'}</td><td>${x.sus ? `${R$(x.dSus)}<div class="muted sm">${x.sus} dia(s)</div>` : '—'}</td><td>${x.vt ? R$(x.vt) : '—'}</td><td>${inp(c.id, 'adiant', x.adiant)}</td><td>${inp(c.id, 'outrosP', x.outrosP)}</td><td>${inp(c.id, 'outrosD', x.outrosD)}</td><td><b>${R$(x.liq)}</b></td><td>${fechada ? h(x.obs) : `<input class="input" data-id="${h(c.id)}" data-k="obs" value="${h(x.obs)}" style="min-width:160px">`}</td></tr>`).join('')}
  <tr class="totr"><td><b>Total</b></td><td><b>${R$(T('salario'))}</b></td><td>${R$(T('dFaltas'))}</td><td>${R$(T('dAtr'))}</td><td>${R$(T('he50'))}</td><td>${R$(T('he100'))}</td><td>${R$(T('dSus'))}</td><td>${R$(T('vt'))}</td><td>${R$(T('adiant'))}</td><td>${R$(T('outrosP'))}</td><td>${R$(T('outrosD'))}</td><td><b>${R$(T('liq'))}</b></td><td></td></tr></tbody></table></div></div>
  <div class="note" style="margin-top:12px">${ic('money')} Prévia para conferência antes de mandar para a contabilidade. Faltas, DSR, atrasos, horas extras e suspensões vêm dos lançamentos do mês; salário-hora pela jornada (44h = 220 horas). INSS, IRRF, FGTS, reflexos de horas extras no DSR e o desconto real do VT (limitado ao custo da passagem) são calculados pela contabilidade.</div>`;
  const ler = () => { $$('[data-k]', v).forEach(i => { const o = F.linhas[i.dataset.id] = F.linhas[i.dataset.id] || {}; o[i.dataset.k] = i.dataset.k === 'obs' ? i.value.trim() : num(i.value); }); };
  v.addEventListener('input', () => { SUJO = true; });
  if ($('#svF')) $('#svF').onclick = e => rodar(e.currentTarget, async () => { ler(); await docPut(chave, F); SUJO = false; toast('Prévia salva'); pgFolha(); });
  if ($('#fch')) $('#fch').onclick = () => modal('Fechar competência', `<p>Fechar a folha de <b>${mesNome(S.mes)}</b>? Os valores ficam congelados como estão agora, mesmo que um lançamento mude depois.</p>`, 'Fechar competência', async () => {
    ler(); F.calc = {}; L.forEach(o => { F.calc[o.c.id] = calcFolha(o.c, S.mes, F.linhas[o.c.id]); }); F.status = 'Fechada'; F.por = S.user.nome; F.em = new Date().toISOString(); await docPut(chave, F);
    const ix = (await docGet('folhas')) || {}; ix[S.mes] = { status: 'Fechada', por: S.user.nome, em: F.em, total: L.reduce((s, o) => s + F.calc[o.c.id].liq, 0), n: L.length }; await docPut('folhas', ix); SUJO = false; toast('Competência fechada'); pgFolha(); });
  if ($('#reab')) $('#reab').onclick = () => modal('Reabrir competência', `<p>Reabrir a folha de <b>${mesNome(S.mes)}</b>? Os valores voltam a ser recalculados pelos lançamentos.</p>`, 'Reabrir', async () => { F.status = 'Aberta'; delete F.calc; await docPut(chave, F); const ix = (await docGet('folhas')) || {}; if (ix[S.mes]) ix[S.mes].status = 'Reaberta'; await docPut('folhas', ix); toast('Competência reaberta'); pgFolha(); });
  $('#csvF').onclick = () => csv('previa_folha_' + S.mes, [['Colaborador', o => o.c.nome], ['CPF', o => (o.c.docs || {}).cpf], ['Cargo', o => ct(o.c).cargo], ['Dias', o => o.x.diasC], ['Salário', o => o.x.salario.toFixed(2)], ['Faltas', o => o.x.fi], ['DSR perdidos', o => o.x.dsr], ['Desconto faltas+DSR', o => o.x.dFaltas.toFixed(2)], ['Atrasos (min)', o => o.x.mAtr], ['Desconto atrasos', o => o.x.dAtr.toFixed(2)], ['HE 50% (min)', o => o.x.mHe50], ['HE 50% valor', o => o.x.he50.toFixed(2)], ['HE 100% (min)', o => o.x.mHe100], ['HE 100% valor', o => o.x.he100.toFixed(2)], ['Dias suspensão', o => o.x.sus], ['Desconto suspensão', o => o.x.dSus.toFixed(2)], ['VT 6%', o => o.x.vt.toFixed(2)], ['Adiantamento', o => o.x.adiant.toFixed(2)], ['Outros proventos', o => o.x.outrosP.toFixed(2)], ['Outros descontos', o => o.x.outrosD.toFixed(2)], ['Total estimado', o => o.x.liq.toFixed(2)], ['Dias de férias', o => o.x.fer], ['Dias de atestado', o => o.x.at], ['Observação', o => o.x.obs]].map(([t, f]) => [t, o => String(f(o)).replace(/^(-?\d+)\.(\d+)$/, '$1,$2')]), L);
}
async function pgFechamentos() {
  const v = $('#view'); v.innerHTML = sk(3); acoes('');
  let ix; try { ix = (await docGet('folhas')) || {}; } catch (e) { return erroV(e); }
  const E = Object.entries(ix).sort((a, b) => b[0].localeCompare(a[0]));
  v.innerHTML = `<div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Competência</th><th>Situação</th><th>Colaboradores</th><th>Total estimado</th><th>Fechada por</th><th></th></tr></thead><tbody>${E.length ? E.map(([m, x]) => `<tr><td style="text-transform:capitalize"><b>${mesNome(m)}</b></td><td><span class="badge ${x.status === 'Fechada' ? 'b-ok' : 'b-warn'}">${h(x.status)}</span></td><td>${x.n || '—'}</td><td>${R$(x.total)}</td><td>${h(titulo(x.por || ''))}<div class="muted" style="font-size:12px">${x.em ? new Date(x.em).toLocaleString('pt-BR').slice(0, 17) : ''}</div></td><td><a class="btn sm" href="#/folha//${m}">Abrir</a></td></tr>`).join('') : '<tr><td colspan="6" class="empty">Nenhuma competência fechada ainda.</td></tr>'}</tbody></table></div></div>`;
}

/* =========================== CONFIGURAÇÕES =========================== */
async function pgEmpresa() {
  const v = $('#view'); v.innerHTML = sk(2);
  try { await carregarCfg(); } catch (e) { return erroV(e); }
  const E = S.cfg.empresa || {}, ro = GER();
  acoes(ro ? '<span class="muted">Só visualização</span>' : `<button class="btn primary" id="sv" data-busy="Salvando...">${ic('check')} Salvar</button>`);
  const fld = (k, l, ph) => `<div class="field"><label>${l}</label><input class="input" data-k="${k}" value="${h(E[k])}" placeholder="${ph || ''}" ${ro ? 'disabled' : ''}></div>`;
  v.innerHTML = `<div class="card fsec"><h4>Dados da empresa (saem nos documentos: aviso de férias, advertência, suspensão)</h4><div class="grid2">${fld('razao', 'Razão social')}${fld('fantasia', 'Nome fantasia', 'R Center Casa & Construção')}</div><div class="grid3">${fld('cnpj', 'CNPJ')}${fld('cidade', 'Cidade/UF', 'Fortaleza/CE')}${fld('responsavel', 'Responsável que assina pela empresa')}</div>${fld('endereco', 'Endereço')}</div>
  <div class="card fsec"><h4>Funcionamento</h4><label class="chk"><input type="checkbox" id="dom" ${S.cfg.domingoFechado !== false ? 'checked' : ''} ${ro ? 'disabled' : ''}> Loja fechada aos domingos (a escala não marca trabalho no domingo)</label></div>`;
  if (!ro) $('#sv').onclick = e => rodar(e.currentTarget, async () => { const n = Object.assign({}, S.cfg, { empresa: {} }); $$('[data-k]', v).forEach(i => { n.empresa[i.dataset.k] = i.value.trim(); }); n.domingoFechado = $('#dom').checked; await docPut('config', n); S.cfg = n; toast('Configurações salvas'); });
}
async function pgFeriados() {
  const v = $('#view'); v.innerHTML = sk(2);
  try { await carregarCfg(); } catch (e) { return erroV(e); }
  const F = JSON.parse(JSON.stringify(S.cfg.feriados || [])), ro = GER(), y = +hoje().slice(0, 4);
  acoes(ro ? '' : `<button class="btn primary" id="sv" data-busy="Salvando...">${ic('check')} Salvar feriados</button>`);
  const draw = () => {
    const nac = Object.entries(feriados(y)).filter(([d, n]) => !F.some(x => (x.anual ? y + x.data.slice(4) : x.data) === d)).sort();
    v.innerHTML = `<div class="cols c2"><div class="card"><div class="card-h">${ic('cal')}<div><h3>Feriados estaduais e municipais</h3><div class="sub">e pontos facultativos que a loja fecha</div></div><span class="spacer"></span>${ro ? '' : `<button class="btn sm" id="add">${ic('plus')} Adicionar</button>`}</div>
      ${F.length ? F.map((x, i) => `<div class="dep" style="display:grid;grid-template-columns:150px 1fr auto auto;gap:8px;align-items:center;margin-bottom:8px" data-i="${i}"><input class="input" type="date" data-k="data" value="${h(x.data)}" ${ro ? 'disabled' : ''}><input class="input" data-k="nome" value="${h(x.nome)}" placeholder="Nome do feriado" ${ro ? 'disabled' : ''}><label class="chk"><input type="checkbox" data-k="anual" ${x.anual ? 'checked' : ''} ${ro ? 'disabled' : ''}> todo ano</label>${ro ? '' : `<button class="btn ghost sm" data-rm="${i}">${ic('trash')}</button>`}</div>`).join('') : '<div class="empty">Nenhum cadastrado. Inclua os feriados do estado e do município da loja.</div>'}</div>
      <div class="card"><div class="card-h">${ic('cal')}<h3>Nacionais de ${y} (automáticos)</h3></div>${nac.map(([d, n]) => `<div class="li"><div class="t"><b>${h(n)}</b><span>${DS[dow(d)]} · ${br(d)}</span></div></div>`).join('')}</div></div>`;
    const ler = () => $$('[data-i]', v).forEach(r => { const x = F[+r.dataset.i]; $$('[data-k]', r).forEach(i => { x[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); });
    if (!ro) { $('#add').onclick = () => { ler(); F.push({ data: '', nome: '', anual: true }); draw(); }; $$('[data-rm]', v).forEach(b => b.onclick = () => { ler(); F.splice(+b.dataset.rm, 1); draw(); });
      $('#sv').onclick = e => rodar(e.currentTarget, async () => { ler(); const n = Object.assign({}, S.cfg, { feriados: F.filter(x => x.data && x.nome) }); await docPut('config', n); S.cfg = n; Object.keys(FER_CACHE).forEach(k => delete FER_CACHE[k]); toast('Feriados salvos'); draw(); }); }
  };
  draw();
}

/* =========================== PERFIL · abas novas =========================== */
function abaFerias(c, el) {
  const P = periodos(c).slice().reverse(), FE = regsDe(c.id, 'ferias').sort((a, b) => b.ini.localeCompare(a.ini));
  el.innerHTML = `<div class="card"><div class="card-h">${ic('plane')}<div><h3>Períodos aquisitivos</h3><div class="sub">direito conforme as faltas injustificadas (art. 130 da CLT)</div></div><span class="spacer"></span>${!pode('ausencias', 2) ? '' : `<button class="btn primary" id="pf">${ic('plus')} Programar férias</button>`}</div>
    ${P.length ? `<div class="tblw"><table class="tbl"><thead><tr><th>Período</th><th>Faltas</th><th>Direito</th><th>Gozado/vendido</th><th>Saldo</th><th>Limite p/ sair</th><th>Situação</th></tr></thead><tbody>${P.map(p => `<tr><td>${br(p.ini)} a ${br(p.fim)}</td><td>${p.faltas}</td><td>${p.st === 'aquisicao' ? `${p.meses}/12 avos (${p.prop})` : p.direito}</td><td>${p.gozo}</td><td><b>${p.st === 'aquisicao' ? '—' : p.saldo}</b></td><td>${p.st === 'aquisicao' ? br(p.limite) : br(p.inicioAte)}</td><td><span class="badge ${ST_PER[p.st][1]}">${ST_PER[p.st][0]}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Informe a data de admissão na aba Contrato.</div>'}</div>
    <div class="card" style="margin-top:14px"><div class="card-h">${ic('cal')}<h3>Férias lançadas</h3></div>${FE.length ? FE.map(r => `<div class="li"><div class="t"><b>${r.historico ? 'Gozadas (histórico)' : br(r.ini) + ' a ' + br(fimReg(r))} · ${r.dias} dias${r.abono ? ' + ' + r.abono + ' de abono' : ''}</b><span>período ${br(r.periodo)}${r.historico ? ' · histórico (antes do sistema)' : ' · retorno ' + br(addD(fimReg(r), 1))}${r.adiant13 ? ' · com 1ª parcela do 13º' : ''}</span></div>${r.historico ? '' : `<button class="btn sm" data-av="${h(r.id)}">${ic('print')} Aviso</button>`}${!pode('ausencias', 2) ? '' : `<button class="btn sm ghost" data-ed="${h(r.id)}">${ic('edit')}</button>`}</div>`).join('') : '<div class="empty">Nenhuma férias lançada.</div>'}</div>`;
  if ($('#pf', el)) $('#pf', el).onclick = () => formFerias(null, { colab: c.id });
  $$('[data-av]', el).forEach(b => b.onclick = () => avisoFerias(S.regs.find(x => x.id === b.dataset.av)));
  $$('[data-ed]', el).forEach(b => b.onclick = () => formFerias(S.regs.find(x => x.id === b.dataset.ed)));
}
function abaOcorr(c, el) {
  const R = regsDe(c.id).filter(r => r.tipo !== 'ferias').sort((a, b) => String(b.data || b.ini).localeCompare(String(a.data || a.ini)));
  const tag = r => r.tipo === 'ausencia' ? `<span class="badge" style="background:${(AUS[r.sub] || AUS.Outros).c};color:#fff;border:0">${h(r.sub)}</span>` : r.tipo === 'medida' ? `<span class="badge b-bad">${h(r.sub)}${r.sub === 'Suspensão' ? ' · ' + r.dias + 'd' : ''}</span>` : `<span class="badge ${PONTO[r.sub] < 0 ? 'b-warn' : 'b-info'}">${h(r.sub)}${r.minutos ? ' · ' + minHM(r.minutos) : ''}</span>`;
  el.innerHTML = `<div class="card"><div class="card-h">${ic('list')}<div><h3>Ocorrências</h3><div class="sub">ausências, ponto e medidas disciplinares</div></div><span class="spacer"></span><button class="btn" id="o1">${ic('cal')} Ausência</button><button class="btn" id="o2">${ic('clock')} Ponto</button><button class="btn" id="o3">${ic('gavel')} Medida</button></div>
    ${R.length ? `<div class="tblw"><table class="tbl"><thead><tr><th>Data</th><th>Ocorrência</th><th>Detalhe</th><th></th></tr></thead><tbody>${R.map(r => `<tr class="click" data-r="${h(r.id)}"><td>${br(r.data || r.ini)}${r.fim && r.fim !== r.ini ? ' a ' + br(r.fim) : ''}</td><td>${tag(r)}</td><td class="muted">${h(r.descricao || r.obs || r.motivo || r.cid || '')}</td><td>${ic('right')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhuma ocorrência registrada.</div>'}</div>`;
  $('#o1', el).onclick = () => formAus(null, { colab: c.id }); $('#o2', el).onclick = () => formPonto(null, { colab: c.id }); $('#o3', el).onclick = () => formMedida(null, { colab: c.id });
  $$('tr[data-r]', el).forEach(tr => tr.onclick = () => abrirReg(S.regs.find(x => x.id === tr.dataset.r)));
}

/* =========================== DOCUMENTOS PARA IMPRIMIR =========================== */
function imprimir(tit, corpo, paisagem) {
  const E = (S.cfg || {}).empresa || {}, w = window.open('', '_blank'); if (!w) return toast('Permita pop-ups para gerar o documento', true);
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${h(tit)}</title><style>@page{size:A4 ${paisagem ? 'landscape' : 'portrait'};margin:${paisagem ? '8mm' : '18mm 20mm'}}body{font-family:Arial,sans-serif;color:#14213d;font-size:12.5px;line-height:1.6;margin:0}.bar{position:sticky;top:0;background:#14213d;color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center}.bar button{background:#ff6a13;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-weight:700;cursor:pointer}.pg{padding:${paisagem ? '8px' : '30px'};max-width:${paisagem ? 'none' : '760px'};margin:auto}.cab{display:flex;justify-content:space-between;border-bottom:2px solid #ff6a13;padding-bottom:8px;margin-bottom:22px;font-size:11px;color:#5d6b86}.cab b{color:#0b2a6b;font-size:13px}h1{text-align:center;font-size:16px;letter-spacing:.06em;text-transform:uppercase;margin:6px 0 22px}p{text-align:justify;margin:0 0 12px}.ass{display:grid;grid-template-columns:1fr 1fr;gap:46px 40px;margin-top:58px}.ass div{border-top:1px solid #14213d;text-align:center;padding-top:4px;font-size:11.5px}table{border-collapse:collapse}.gr th,.gr td{border:1px solid #d3dbea;text-align:center}.cel{display:block;border-radius:3px;font-weight:700;color:#fff}.nm{text-align:left!important;padding:2px 5px}.nm a{color:inherit;text-decoration:none}.we{background:#f3f5fa}.totr td{background:#f6f8fc}.leg{display:none}@media print{.bar{display:none}.pg{padding:0}}</style></head><body>
  <div class="bar"><span>${h(tit)} · use “Salvar como PDF” para guardar na pasta</span><button onclick="print()">Imprimir / PDF</button></div><div class="pg">
  <div class="cab"><div><b>${h(E.razao || E.fantasia || 'R Center Casa & Construção')}</b><br>${E.cnpj ? 'CNPJ ' + h(E.cnpj) + ' · ' : ''}${h(E.endereco || '')}</div><div style="text-align:right">Departamento Pessoal<br>${new Date().toLocaleDateString('pt-BR')}</div></div>${corpo}</div></body></html>`);
  w.document.close();
}
const extenso = d => { const x = pD(d); return x ? x.getDate() + ' de ' + MESES[x.getMonth()] + ' de ' + x.getFullYear() : '____'; };
function avisoFerias(r) {
  const c = cBy(r.colab), E = (S.cfg || {}).empresa || {}, fim = fimReg(r), cpf = (c.docs || {}).cpf;
  imprimir('Aviso de férias · ' + titulo(c.nome), `<h1>Aviso de férias</h1>
  <p>Ao(À) Sr(a). <b>${h(c.nome)}</b>${cpf ? ', CPF ' + h(cpf) : ''}${ct(c).ctps ? ', CTPS ' + h(ct(c).ctps) : ''}, ocupante do cargo de <b>${h(titulo(ct(c).cargo || ''))}</b>.</p>
  <p>Nos termos do artigo 135 da Consolidação das Leis do Trabalho, comunicamos que V.Sa. gozará férias relativas ao período aquisitivo de <b>${br(r.periodo)}</b> a <b>${br(addD(addY(r.periodo, 1), -1))}</b>, no período de <b>${br(r.ini)}</b> a <b>${br(fim)}</b>, totalizando <b>${r.dias} (${r.dias}) dias</b> corridos, devendo retornar ao trabalho em <b>${br(addD(fim, 1))}</b>.</p>
  ${r.abono ? `<p>Conforme requerido por V.Sa., ${r.abono} (${r.abono}) dia(s) de férias serão convertidos em abono pecuniário, nos termos do artigo 143 da CLT.</p>` : ''}
  ${r.adiant13 ? '<p>Juntamente com a remuneração das férias, será paga a primeira parcela do 13º salário, conforme requerido.</p>' : ''}
  <p>A remuneração das férias, acrescida do terço constitucional, será paga até <b>${br(addD(r.ini, -2))}</b>, conforme o artigo 145 da CLT.</p>
  <p>${h(E.cidade || '')}${E.cidade ? ', ' : ''}${extenso(hoje())}.</p>
  <div class="ass"><div>${h(E.razao || E.fantasia || 'Empregador')}${E.responsavel ? '<br>' + h(E.responsavel) : ''}</div><div>Ciente: ${h(titulo(c.nome))}<br>Data: ____/____/______</div></div>`);
}
function docMedida(r) {
  const c = cBy(r.colab), E = (S.cfg || {}).empresa || {}, sus = r.sub === 'Suspensão', fim = sus ? fimReg(r) : '';
  imprimir(r.sub + ' · ' + titulo(c.nome), `<h1>${sus ? 'Comunicado de suspensão disciplinar' : 'Advertência disciplinar'}</h1>
  <p>Ao(À) Sr(a). <b>${h(c.nome)}</b>, ocupante do cargo de <b>${h(titulo(ct(c).cargo || ''))}</b>.</p>
  <p>Pelo presente, comunicamos que V.Sa. está sendo ${sus ? `<b>suspenso(a)</b> de suas atividades por <b>${r.dias} (${r.dias}) dia(s)</b>, no período de <b>${br(r.ini)}</b> a <b>${br(fim)}</b>, devendo retornar ao trabalho em <b>${br(addD(fim, 1))}</b>,` : '<b>advertido(a)</b>'} em razão do seguinte fato, ocorrido em ${br(r.dataFato || r.data)}: <b>${h(r.motivo || '')}</b>.</p>
  <p>${h(r.descricao || '').replace(/\n/g, '<br>')}</p>
  <p>${sus ? 'Os dias de suspensão não serão remunerados, assim como o repouso semanal remunerado correspondente. ' : ''}Esclarecemos que a reincidência poderá acarretar a aplicação de penalidades mais severas, inclusive a rescisão do contrato de trabalho por justa causa, nos termos do artigo 482 da CLT.</p>
  <p>${h(E.cidade || '')}${E.cidade ? ', ' : ''}${extenso(r.data)}.</p>
  <div class="ass"><div>${h(E.razao || E.fantasia || 'Empregador')}${E.responsavel ? '<br>' + h(E.responsavel) : ''}</div><div>Ciente: ${h(titulo(c.nome))}<br>Data: ____/____/______</div><div>Testemunha 1${r.test1 ? ': ' + h(r.test1) : ''}</div><div>Testemunha 2${r.test2 ? ': ' + h(r.test2) : ''}</div></div>`);
}

/* =========================== PESSOAS · Administração de acessos (convites ao portal) =========================== */
async function pgAdmAcessos() {
  const v = $('#view'); v.innerHTML = sk(4);
  let A; try { await tudo(); A = await api('ccAcessosColab'); } catch (e) { return erroV(e); }
  const U = A.usuarios || [], CV = A.convites || [], sel = new Set(), f = { q: '', st: '' };
  const est = c => { const u = U.find(x => x.colab === c.id); if (u) return u.ativo ? ['Com acesso', 'b-ok', u] : ['Acesso revogado', 'b-bad', u]; const cv = CV.find(x => x.colab === c.id); return cv ? ['Convite enviado', 'b-warn', cv] : ['Sem acesso', '', null]; };
  const L = ativos(S.colabs).slice().sort((a, b) => a.nome.localeCompare(b.nome));
  const ativosN = L.filter(c => est(c)[0] === 'Com acesso').length, pend = L.filter(c => est(c)[0] === 'Convite enviado').length;
  acoes(`<span class="badge" id="nSel" style="padding:8px 12px">0 selecionados</span><div class="dd" id="dd"><button class="btn primary" id="acoesB">${ic('list')} Ações</button><div class="ddm"><a href="#" data-a="convidar">${ic('users')} Convidar para o portal</a><a href="#" data-a="reenviar">${ic('chat')} Gerar novo link de convite</a><a href="#" data-a="revogar" class="dng">${ic('bad')} Revogar acesso</a></div></div>`);
  v.innerHTML = `<div class="kpis"><div class="kpi"><div class="ic">${ic('users')}</div><div><b>${L.length}</b><span>colaboradores ativos</span></div></div><div class="kpi g"><div class="ic">${ic('check')}</div><div><b>${ativosN}</b><span>com acesso ao portal</span></div></div><div class="kpi w"><div class="ic">${ic('chat')}</div><div><b>${pend}</b><span>convites pendentes</span></div></div><div class="kpi o"><div class="ic">${ic('alert')}</div><div><b>${L.length - ativosN - pend}</b><span>sem acesso</span></div></div></div>
    <div class="note" style="margin-bottom:12px">${ic('shield')} Selecione um ou vários colaboradores e use <b>Ações → Convidar</b>. Cada um recebe um link (pelo WhatsApp) para criar a própria senha e acessar o <b>portal do colaborador</b>: os próprios dados, documentos, férias, escala, chamados ao DP, avisos e o canal de denúncias. O que o portal mostra é definido em Configurações → Perfis e permissões.</div>
    <div class="toolbar"><input class="input search" id="q" placeholder="Buscar colaborador..."><select class="input" id="st"><option value="">Todas as situações</option><option>Sem acesso</option><option>Convite enviado</option><option>Com acesso</option><option>Acesso revogado</option></select></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th style="width:34px"><input type="checkbox" id="all"></th><th>Colaborador</th><th>Setor</th><th>Celular</th><th>Acesso ao portal</th><th>Login</th><th>Último acesso</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => { const q = norm(f.q), R = L.filter(c => (!q || norm(c.nome).includes(q)) && (!f.st || est(c)[0] === f.st));
    $('#tb').innerHTML = R.map(c => { const [t, k, o] = est(c); return `<tr><td><input type="checkbox" data-s="${h(c.id)}" ${sel.has(c.id) ? 'checked' : ''}></td><td>${linkC(c)}</td><td>${h(titulo(ct(c).setor || ''))}</td><td>${h((c.contato || {}).celular || '—')}</td><td><span class="badge ${k}">${t}</span>${o && o.expira ? `<div class="muted" style="font-size:11.5px">vale até ${new Date(o.expira).toLocaleDateString('pt-BR')}</div>` : ''}</td><td class="mono">${h(o && o.login || '—')}</td><td>${o && o.ultimoAcesso ? new Date(o.ultimoAcesso).toLocaleString('pt-BR').slice(0, 17) : '—'}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Ninguém com esses filtros.</td></tr>';
    $$('[data-s]').forEach(i => i.onchange = () => { i.checked ? sel.add(i.dataset.s) : sel.delete(i.dataset.s); $('#nSel').textContent = sel.size + ' selecionado' + (sel.size === 1 ? '' : 's'); });
    $('#all').checked = R.length && R.every(c => sel.has(c.id)); $('#all').onchange = e => { R.forEach(c => e.target.checked ? sel.add(c.id) : sel.delete(c.id)); $('#nSel').textContent = sel.size + ' selecionado(s)'; draw(); }; };
  $('#q').oninput = e => { f.q = e.target.value; draw(); }; $('#st').onchange = e => { f.st = e.target.value; draw(); };
  $('#acoesB').onclick = e => { e.stopPropagation(); $('#dd').classList.toggle('on'); }; document.addEventListener('click', () => { const d = $('#dd'); if (d) d.classList.remove('on'); }, { once: true });
  $$('[data-a]').forEach(a => a.onclick = async e => { e.preventDefault(); $('#dd').classList.remove('on'); if (!sel.size) return toast('Selecione pelo menos um colaborador', true);
    const ids = [...sel];
    if (a.dataset.a === 'revogar') return modal('Revogar acesso', `<p>Revogar o acesso ao portal de <b>${ids.length}</b> colaborador(es)? Eles deixam de conseguir entrar e os convites pendentes são cancelados.</p>`, 'Revogar', async () => { const j = await api('ccAcessoRevogar', { colabs: ids }); toast(j.revogados + ' acesso(s) revogado(s)'); pgAdmAcessos(); }, true);
    await rodar(a, async () => { const j = await api('ccConviteCriar', { colabs: ids }); mostrarConvites(j.convites || []); }); });
  draw();
}
const linkConvite = t => location.origin + location.pathname + '#/convite/' + t;
function mostrarConvites(L) {
  const msg = x => `Olá, ${titulo(x.nome).split(' ')[0]}! Você recebeu acesso ao portal do colaborador da R Center Casa & Construção. Por ele você acompanha seus dados, documentos, férias, escala e avisos, e fala com o Departamento Pessoal. Para criar sua senha, acesse: ${linkConvite(x.token)} (o link vale por 14 dias). Seu login será: ${x.login}`;
  const m = modal('Convites gerados', `<p class="muted" style="margin-top:0">Envie o link para cada colaborador. Ele mesmo cria a senha dele.</p><div class="cvl">${L.map((x, i) => `<div class="cv"><div style="flex:1;min-width:0"><b>${h(titulo(x.nome))}</b><span class="mono">${h(x.login)}</span></div><button class="btn sm" data-cp="${i}">${ic('copy')} Copiar</button>${x.celular ? `<a class="btn sm primary" target="_blank" rel="noopener" href="https://wa.me/55${String(x.celular).replace(/\D/g, '')}?text=${encodeURIComponent(msg(x))}">${ic('chat')} WhatsApp</a>` : '<span class="muted" style="font-size:12px">sem celular</span>'}</div>`).join('')}</div>`, 'Concluir', async () => { pgAdmAcessos(); });
  $$('[data-cp]', m).forEach(b => b.onclick = () => { const x = L[+b.dataset.cp]; navigator.clipboard && navigator.clipboard.writeText(msg(x)); toast('Mensagem com o link copiada'); });
}

/* =========================== CONFIGURAÇÕES · Perfis e permissões =========================== */
async function pgPermissoes() {
  const v = $('#view'); v.innerHTML = sk(3);
  try { await tudo(); } catch (e) { return erroV(e); }
  const P = JSON.parse(JSON.stringify((S.cfg || {}).permissoes || {})), PT = Object.assign({}, PORTAL_DEF, (S.cfg || {}).portal || {}), ro = !pode('acessos', 2);
  ['DP', 'GERENCIA'].forEach(p => { P[p] = Object.assign({}, PERM_DEF[p], P[p] || {}); });
  acoes(ro ? '' : `<button class="btn" id="pad">${ic('refresh')} Voltar ao padrão</button><button class="btn primary" id="sv" data-busy="Salvando...">${ic('check')} Salvar permissões</button>`);
  const NIV = [[0, 'Sem acesso'], [1, 'Ver'], [2, 'Ver e editar']];
  const draw = () => {
    v.innerHTML = `<div class="note" style="margin-bottom:14px">${ic('shield')} Defina o que cada perfil pode fazer. O <b>Administrador</b> sempre tem acesso total. As regras valem no servidor: mesmo que alguém tente, o sistema não deixa ver ou alterar o que o perfil não permite.</div>
    <div class="card" style="padding:6px 8px;margin-bottom:14px"><div class="tblw"><table class="tbl perm"><thead><tr><th>Área do sistema</th><th>Administrador</th><th>Departamento Pessoal</th><th>Gerência</th></tr></thead><tbody>
      ${PERM_MODS.map(([k, t]) => `<tr><td><b>${t}</b></td><td><span class="badge b-ok">Ver e editar</span></td>${['DP', 'GERENCIA'].map(p => `<td><div class="seg3" data-p="${p}" data-k="${k}">${NIV.map(([n, l]) => `<button type="button" class="${+P[p][k] === n ? 'on n' + n : ''}" data-n="${n}" ${ro ? 'disabled' : ''}>${l}</button>`).join('')}</div></td>`).join('')}</tr>`).join('')}
    </tbody></table></div></div>
    <div class="card"><div class="card-h">${ic('users')}<div><h3>Portal do colaborador</h3><div class="sub">o que cada colaborador vê sobre si mesmo (perfil “Colaborador”)</div></div></div>
      <div class="pgrid">${PORTAL_ITENS.map(([k, t]) => `<label class="chk pchk"><input type="checkbox" data-pt="${k}" ${PT[k] ? 'checked' : ''} ${ro ? 'disabled' : ''}> ${t}</label>`).join('')}</div>
      <div class="muted" style="font-size:12px;margin-top:8px">O colaborador nunca vê dados de outras pessoas: só nome, cargo e aniversário dos colegas (para as celebrações) e o mural de avisos.</div></div>`;
    $$('.seg3 button', v).forEach(b => b.onclick = () => { const g = b.parentElement; P[g.dataset.p][g.dataset.k] = +b.dataset.n; draw(); });
    $$('[data-pt]', v).forEach(i => i.onchange = () => { PT[i.dataset.pt] = i.checked ? 1 : 0; });
  };
  if (!ro) { $('#sv').onclick = e => rodar(e.currentTarget, async () => { const n = Object.assign({}, S.cfg, { permissoes: P, portal: PT }); await docPut('config', n); toast('Permissões salvas'); });
    $('#pad').onclick = () => { ['DP', 'GERENCIA'].forEach(p => { P[p] = Object.assign({}, PERM_DEF[p]); }); Object.assign(PT, PORTAL_DEF); draw(); toast('Padrão restaurado: clique em Salvar para aplicar'); }; }
  draw();
}

/* =========================== CANAL DE DENÚNCIAS =========================== */
const DEN_CATS = ['Assédio moral', 'Assédio sexual', 'Discriminação', 'Violência ou ameaça', 'Fraude, furto ou desvio', 'Conflito de interesses', 'Descumprimento de normas ou da lei', 'Segurança do trabalho', 'Outros'];
const DEN_ST = { 'Recebida': 'b-acc', 'Em apuração': 'b-info', 'Concluída': 'b-ok', 'Arquivada': '' };
function denunciaFormHTML() {
  return `<div class="den">
    <div class="note" style="margin-bottom:14px">${ic('shield')} Este é um canal seguro e confidencial da R Center Casa &amp; Construção para relatar situações de assédio, discriminação, violência, fraude ou qualquer conduta contrária às normas. <b>Você pode fazer a denúncia sem se identificar.</b> Ao enviar, você recebe um protocolo e uma chave para acompanhar a resposta. Retaliação contra quem denuncia de boa-fé não é tolerada.</div>
    <div class="grid2"><div class="field"><label>Tipo de situação</label><select class="input" id="dC"><option value="">Escolha</option>${DEN_CATS.map(c => `<option>${c}</option>`).join('')}</select></div><div class="field"><label>Setor onde aconteceu</label><select class="input" id="dS"><option value="">Não sei / prefiro não dizer</option>${['Loja', 'Caixa', 'Administrativo', 'Logística', 'Gerência', 'Outro'].map(c => `<option>${c}</option>`).join('')}</select></div></div>
    <div class="grid2"><div class="field"><label>Quando aconteceu</label><input class="input" type="date" id="dD"></div><div class="field"><label>Local</label><input class="input" id="dL" placeholder="Ex.: estoque, frente de loja, entrega"></div></div>
    <div class="field"><label>Pessoas envolvidas (opcional)</label><input class="input" id="dE" placeholder="Nomes ou cargos"></div>
    <div class="field"><label>Testemunhas (opcional)</label><input class="input" id="dT"></div>
    <div class="field"><label>O que aconteceu</label><textarea class="input" id="dX" rows="7" placeholder="Descreva os fatos com o máximo de detalhes que puder: o que, quando, onde, quem e como."></textarea></div>
    <div class="field"><label>Prova ou anexo (opcional · foto, áudio, PDF · até 6 MB)</label><input class="input" type="file" id="dF" accept="image/*,.pdf,audio/*,video/*"></div>
    <label class="chk"><input type="checkbox" id="dI"> Quero me identificar</label>
    <div class="grid2" id="dIB" style="display:none"><div class="field"><label>Seu nome</label><input class="input" id="dN"></div><div class="field"><label>Telefone ou e-mail para contato</label><input class="input" id="dCt"></div></div>
    <button class="btn primary block" id="dOk" data-busy="Enviando..." style="margin-top:8px">${ic('shield')} Enviar denúncia</button></div>`;
}
function denunciaLigar(el, pronto) {
  $('#dI', el).onchange = e => { $('#dIB', el).style.display = e.target.checked ? '' : 'none'; };
  $('#dOk', el).onclick = e => rodar(e.currentTarget, async () => {
    const d = { categoria: $('#dC', el).value, setor: $('#dS', el).value, dataFato: $('#dD', el).value, local: $('#dL', el).value.trim(), envolvidos: $('#dE', el).value.trim(), testemunhas: $('#dT', el).value.trim(), descricao: $('#dX', el).value.trim(), identificado: $('#dI', el).checked, nome: $('#dN', el).value.trim(), contato: $('#dCt', el).value.trim() };
    if (!d.categoria) throw new Error('Escolha o tipo de situação.'); if (d.descricao.length < 20) throw new Error('Descreva o que aconteceu com mais detalhes.');
    const p = { denuncia: d }, f = $('#dF', el).files[0];
    if (f) { if (f.size > 6 * 1048576) throw new Error('Anexo maior que 6 MB.'); p.b64 = await lerB64(f); p.nomeArq = f.name; p.tipoArq = f.type || 'application/octet-stream'; }
    const j = await apiPub('ccDenunciaEnviar', p); pronto(j);
  });
}
const recibo = j => `<div class="card recibo"><div class="ok">${ic('check')}</div><h2>Denúncia enviada</h2><p>Guarde estes dados: só com eles é possível acompanhar a resposta. Eles não ficam salvos em lugar nenhum com o seu nome.</p><div class="rc"><div><span>Protocolo</span><b class="mono">${h(j.protocolo)}</b></div><div><span>Chave de acesso</span><b class="mono">${h(j.chave)}</b></div></div><button class="btn" id="cpR">${ic('file')} Copiar protocolo e chave</button></div>`;
async function apiPub(action, payload) { // chamadas sem login (convite e canal de denúncias)
  const r = await fetch(CFG.API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action }, payload || {})) }); const j = JSON.parse(await r.text()); if (!j.ok) throw new Error(j.error || 'Não foi possível concluir.'); return j;
}
function pgDenunciaNova() { const v = $('#view'); acoes(''); v.innerHTML = `<div style="max-width:760px">${denunciaFormHTML()}</div>`; denunciaLigar(v, j => { v.innerHTML = `<div style="max-width:620px">${recibo(j)}</div>`; $('#cpR').onclick = () => { navigator.clipboard && navigator.clipboard.writeText('Protocolo: ' + j.protocolo + ' · Chave: ' + j.chave); toast('Copiado'); }; }); }
function acompanharHTML() { return `<div class="card" style="max-width:520px"><div class="card-h">${ic('search')}<h3>Acompanhar denúncia</h3></div><div class="field"><label>Protocolo</label><input class="input mono" id="aP" placeholder="CD-AAAAMMDD-XXXX"></div><div class="field"><label>Chave de acesso</label><input class="input mono" id="aK"></div><button class="btn primary block" id="aOk" data-busy="Consultando...">Consultar</button><div id="aR" style="margin-top:14px"></div></div>`; }
function acompanharLigar(el) { $('#aOk', el).onclick = e => rodar(e.currentTarget, async () => { const j = await apiPub('ccDenunciaConsultar', { protocolo: $('#aP', el).value, chave: $('#aK', el).value });
  $('#aR', el).innerHTML = `<div class="chips"><span class="badge ${DEN_ST[j.status] || ''}">${h(j.status)}</span><span class="badge">${h(j.categoria)}</span><span class="badge">enviada em ${new Date(j.criadoEm).toLocaleDateString('pt-BR')}</span></div>${(j.respostas || []).length ? j.respostas.map(r => `<div class="aviso"><small>${new Date(r.em).toLocaleString('pt-BR').slice(0, 17)} · Comitê de ética</small><p style="white-space:pre-wrap">${h(r.t)}</p></div>`).join('') : '<div class="muted">Ainda sem resposta. A denúncia está sendo analisada.</div>'}`; }); }
function pgDenunciaAcompanhar() { const v = $('#view'); acoes(''); v.innerHTML = acompanharHTML(); acompanharLigar(v); }
async function pgDenuncias() {
  const v = $('#view'); v.innerHTML = sk(3);
  let L; try { L = (await api('ccDenuncias')).denuncias || []; } catch (e) { return erroV(e); }
  const link = location.origin + location.pathname + '#/denuncia';
  acoes(`<button class="btn" id="cpL">${ic('file')} Copiar link público</button>`); $('#cpL').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(link); toast('Link do canal copiado'); };
  const f = { st: 'abertas' };
  v.innerHTML = `<div class="note" style="margin-bottom:12px">${ic('shield')} Link público do canal (funciona sem login, pode ir em cartaz com QR code): <b class="mono">${h(link)}</b>. Só quem tem a permissão “Canal de denúncias” vê esta tela.</div>
    <div class="chips">${Object.keys(DEN_ST).map(s => `<span class="badge ${DEN_ST[s]}" style="font-size:12.5px;padding:6px 11px">${s}: <b>${L.filter(x => x.status === s).length}</b></span>`).join('')}</div>
    <div class="toolbar"><select class="input" id="fs"><option value="abertas">Em aberto</option>${Object.keys(DEN_ST).map(s => `<option>${s}</option>`).join('')}<option value="todas">Todas</option></select></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Protocolo</th><th>Tipo</th><th>Setor</th><th>Data do fato</th><th>Denunciante</th><th>Situação</th><th>Recebida em</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => { const R = L.filter(x => f.st === 'todas' || (f.st === 'abertas' ? ['Recebida', 'Em apuração'].includes(x.status) : x.status === f.st));
    $('#tb').innerHTML = R.length ? R.map(x => `<tr class="click" data-id="${h(x.id)}"><td class="mono"><b>${h(x.protocolo)}</b></td><td>${h(x.categoria)}</td><td>${h(x.setor || '—')}</td><td>${br(x.dataFato)}</td><td>${x.identificado ? h(x.nome) : '<span class="muted">anônimo</span>'}</td><td><span class="badge ${DEN_ST[x.status] || ''}">${h(x.status)}</span></td><td>${new Date(x.criadoEm).toLocaleString('pt-BR').slice(0, 17)}</td></tr>`).join('') : '<tr><td colspan="7" class="empty">Nenhuma denúncia.</td></tr>';
    $$('#tb tr[data-id]').forEach(tr => tr.onclick = () => verDenuncia(L.find(x => x.id === tr.dataset.id), n => { L[L.findIndex(y => y.id === n.id)] = n; draw(); })); };
  $('#fs').onchange = e => { f.st = e.target.value; draw(); }; draw();
}
function verDenuncia(x, atualizado) {
  const it = (t, v) => v ? `<div><span>${t}</span><b>${h(v)}</b></div>` : '';
  const m = modal('Denúncia ' + x.protocolo, `<div class="chips"><span class="badge ${DEN_ST[x.status] || ''}">${h(x.status)}</span><span class="badge">${h(x.categoria)}</span></div>
    <div class="view" style="margin-bottom:12px">${it('Setor', x.setor)}${it('Data do fato', br(x.dataFato))}${it('Local', x.local)}${it('Envolvidos', x.envolvidos)}${it('Testemunhas', x.testemunhas)}${it('Denunciante', x.identificado ? x.nome + (x.contato ? ' · ' + x.contato : '') : 'Anônimo')}</div>
    <div class="aviso" style="cursor:default"><p style="white-space:pre-wrap;margin:0">${h(x.descricao)}</p></div>
    ${(x.anexos || []).map(a => `<button class="btn sm" data-anx="${h(a.id)}" data-busy="Abrindo...">${ic('eye')} ${h(a.nome)}</button>`).join(' ')}
    <div class="thread">${(x.respostas || []).map(r => `<div class="msg"><div><b>Resposta ao denunciante</b><small>${new Date(r.em).toLocaleString('pt-BR').slice(0, 17)}</small><p>${h(r.t)}</p></div></div>`).join('')}${(x.notas || []).map(r => `<div class="msg"><div style="background:#fff8e6"><b>Nota interna · ${h(titulo(r.por))}</b><small>${new Date(r.em).toLocaleString('pt-BR').slice(0, 17)}</small><p>${h(r.t)}</p></div></div>`).join('')}</div>
    <div class="grid2" style="margin-top:12px"><div class="field"><label>Situação</label><select class="input" id="xS">${Object.keys(DEN_ST).map(s => `<option ${x.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <div class="field"><label>Resposta ao denunciante (ele vê ao consultar com protocolo e chave)</label><textarea class="input" id="xR" rows="3"></textarea></div>
    <div class="field"><label>Nota interna (só quem trata as denúncias vê)</label><textarea class="input" id="xN" rows="2"></textarea></div>`, 'Salvar', async () => {
      const j = await api('ccDenunciaAtualizar', { id: x.id, status: $('#xS', m).value, resposta: $('#xR', m).value, nota: $('#xN', m).value }); toast('Denúncia atualizada'); atualizado(j.denuncia); });
  $$('[data-anx]', m).forEach(b => b.onclick = () => abrirArq(b, b.dataset.anx, false));
}

/* =========================== páginas públicas (sem login) =========================== */
function telaPublica(titulo_, corpo) {
  $('#app').innerHTML = `<div class="pub"><header><a href="${location.origin}/#/" class="pl"><img src="logo-r.png" alt=""><div><b>RH Construções</b><small>R Center Casa &amp; Construção</small></div></a><span class="spacer"></span><a class="btn sm" href="${location.origin}/#/">Entrar no sistema</a></header><main><h1>${titulo_}</h1><div id="view">${corpo}</div></main></div>`;
}
async function rotaPublica() {
  const [r, a] = location.hash.replace(/^#\/?/, '').split('/');
  if (r === 'denuncia') { telaPublica('Canal de denúncias', `<div style="max-width:760px">${denunciaFormHTML()}<p style="margin-top:16px"><a href="#/acompanhar">Já fez uma denúncia? Acompanhe aqui</a></p></div>`);
    denunciaLigar($('#view'), j => { $('#view').innerHTML = `<div style="max-width:620px">${recibo(j)}<p><a href="#/acompanhar">Acompanhar denúncia</a></p></div>`; $('#cpR').onclick = () => { navigator.clipboard && navigator.clipboard.writeText('Protocolo: ' + j.protocolo + ' · Chave: ' + j.chave); toast('Copiado'); }; }); return true; }
  if (r === 'vagas') { portalVagasPublico(a ? decodeURIComponent(a) : ''); return true; }
  if (r === 'candidatura' && a) { candidaturaPublica(a); return true; }
  if (r === 'admissao' && a) { admissaoPublica(a); return true; }
  if (r === 'acompanhar') { telaPublica('Acompanhar denúncia', acompanharHTML()); acompanharLigar($('#view')); return true; }
  if (r === 'convite' && a) {
    telaPublica('Seu acesso ao portal do colaborador', sk(2));
    let j; try { j = await apiPub('ccConvite', { token: a }); } catch (e) { $('#view').innerHTML = `<div class="card empty">${h(e.message)}</div>`; return true; }
    $('#view').innerHTML = `<form class="card" id="fC" style="max-width:460px"><p style="margin-top:0">Olá, <b>${h(titulo(j.nome))}</b>! Crie sua senha para acessar o portal do colaborador.</p>
      <div class="field"><label>Seu login</label><input class="input mono" name="login" value="${h(j.login)}" autocomplete="username"></div>
      <div class="field"><label>Crie uma senha</label><input class="input" type="password" name="senha" autocomplete="new-password" placeholder="mínimo 6 caracteres"></div>
      <div class="field"><label>Repita a senha</label><input class="input" type="password" name="senha2" autocomplete="new-password"></div>
      <button class="btn primary block" data-busy="Criando...">Criar acesso e entrar</button><p class="muted" style="font-size:12px">Guarde o seu login. A senha é só sua: o DP não tem acesso a ela.</p></form>`;
    $('#fC').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); rodar($('button', e.target), async () => {
      if (fd.get('senha') !== fd.get('senha2')) throw new Error('As senhas não são iguais.');
      const k = await apiPub('ccConviteAceitar', { token: a, login: fd.get('login'), senha: fd.get('senha') });
      S.token = k.token; S.user = k.user; ls.set('rhc_token', k.token); ls.set('rhc_user', JSON.stringify(k.user)); location.hash = '#/inicio'; route(); }); };
    return true;
  }
  return false;
}

/* =========================== RECRUTAMENTO (ATS) =========================== */
const ETAPAS = ['Novos', 'Triagem', 'Testes', 'Entrevista RH', 'Entrevista com o gestor', 'Pré-admissão', 'Contratado', 'Reprovado', 'Desistiu'];
const ETAPA_COR = { 'Novos': '#2563eb', 'Triagem': '#0ea5e9', 'Entrevista RH': '#8b5cf6', 'Entrevista com o gestor': '#a855f7', 'Testes': '#f59e0b', 'Pré-admissão': '#ff6a13', 'Contratado': '#14935a', 'Reprovado': '#d1343f', 'Desistiu': '#64748b' };
const VAGA_ST = { 'Aguardando aprovação': 'b-warn', 'Rascunho': '', 'Publicada': 'b-ok', 'Pausada': 'b-info', 'Fechada': 'b-bad' };
const MOTIVOS_REP = ['Sem perfil para a vaga', 'Não compareceu', 'Reprovado na entrevista', 'Reprovado no teste', 'Distância', 'Salário', 'Vaga encerrada', 'Outros'];
let REC_EM = 0;
async function carregarRec(forcar) {
  if (!forcar && S.vagas && Date.now() - REC_EM < 20000) return;
  if (!S.vagas) { try { const c = JSON.parse(ls.get('rhc_rec_' + String(S.user.login).toLowerCase()) || 'null'); if (c) { S.vagas = c.v; S.cands = c.c; } } catch (e) {} }
  const p = api('ccVagas').then(j => { S.vagas = j.vagas || []; S.cands = j.cands || []; REC_EM = Date.now(); try { ls.set('rhc_rec_' + String(S.user.login).toLowerCase(), JSON.stringify({ v: S.vagas, c: S.cands })); } catch (e) {} notifUI(); return true; });
  if (S.vagas && !forcar) { p.then(() => { if (location.hash.startsWith('#/recrutamento')) reRender(); }).catch(() => {}); return; }
  await p;
}
const candsDe = id => (S.cands || []).filter(c => c.vaga === id);
const linkVaga = id => location.origin + '/vagas.html' + (id ? '?id=' + encodeURIComponent(id) : '');
const NA_VAGAS = () => /\/vagas\.html$/.test(location.pathname) && !/^#\/(candidatura|admissao|denuncia|acompanhar|convite)/.test(location.hash);
function salvarVagaBg(v) { const i = S.vagas.findIndex(x => x.id === v.id); if (i >= 0) S.vagas[i] = v; else S.vagas.push(v); recAtualiza(); bg(async () => { const j = await api('ccVagaSalvar', { vaga: v }); const k = S.vagas.findIndex(x => x.id === j.vaga.id); if (k >= 0) S.vagas[k] = j.vaga; }, 'vaga'); }
const recAtualiza = () => setTimeout(() => { if ($('.modal-bg') || !location.hash.startsWith('#/recrutamento')) return; const y = window.scrollY; route(); setTimeout(() => window.scrollTo(0, y), 0); }, 50);
function salvarCandBg(c) { const i = S.cands.findIndex(x => x.id === c.id); if (i >= 0) S.cands[i] = c; else S.cands.push(c); recAtualiza(); bg(async () => { const j = await api('ccCandSalvar', { cand: c }); const k = S.cands.findIndex(x => x.id === j.cand.id); if (k >= 0) S.cands[k] = j.cand; }, 'candidato'); }
async function pgVagas() {
  const v = $('#view'); if (!S.vagas) v.innerHTML = sk(3);
  try { await tudo(); await carregarRec(); } catch (e) { return erroV(e); }
  const ed = pode('recrutamento', 2), f = JSON.parse(ls.get('rhc_fv') || '{"st":"ativas","q":""}');
  acoes(`<button class="btn" id="rq">${ic('chat')} Requisitar vaga</button>${ed ? `<button class="btn primary" id="nv">${ic('plus')} Nova vaga</button>` : ''}`);
  $('#rq').onclick = () => formRequisicao(); if ($('#nv')) $('#nv').onclick = () => formVaga(null);
  const V = S.vagas || [], n = s => V.filter(x => x.status === s).length;
  v.innerHTML = `<div class="kpis k6">${Object.keys(VAGA_ST).map(s => `<div class="kpi"><div class="ic">${ic(s === 'Publicada' ? 'check' : s === 'Aguardando aprovação' ? 'clock' : s === 'Fechada' ? 'bad' : 'list')}</div><div><b>${n(s)}</b><span>${s.toLowerCase()}</span></div></div>`).join('')}<div class="kpi o"><div class="ic">${ic('users')}</div><div><b>${(S.cands || []).filter(c => c.etapa === 'Novos').length}</b><span>candidatos novos</span></div></div></div>
    <div class="toolbar"><input class="input search" id="q" placeholder="Buscar vaga..." value="${h(f.q)}"><select class="input" id="st"><option value="ativas">Em andamento</option>${Object.keys(VAGA_ST).map(s => `<option>${s}</option>`).join('')}<option value="todas">Todas</option></select></div><div id="lv" class="vgrid"></div>`;
  $('#st').value = f.st;
  const draw = () => { const q = norm(f.q), L = V.filter(x => (f.st === 'todas' || (f.st === 'ativas' ? !['Fechada'].includes(x.status) : x.status === f.st)) && (!q || norm([x.titulo, x.cargo, x.setor].join(' ')).includes(q))).sort((a, b) => String(b.atualizadoEm || b.criadoEm).localeCompare(String(a.atualizadoEm || a.criadoEm)));
    $('#lv').innerHTML = L.length ? L.map(x => { const C = candsDe(x.id), nov = C.filter(c => c.etapa === 'Novos').length, proc = C.filter(c => !['Contratado', 'Reprovado', 'Desistiu', 'Novos'].includes(c.etapa)).length, con = C.filter(c => c.etapa === 'Contratado').length;
      return `<div class="card vcard"><div class="vh"><span class="badge ${VAGA_ST[x.status] || ''}">${h(x.status)}</span>${x.status === 'Publicada' && ((S.cfg || {}).indeed || {}).ativo ? '<span class="badge b-info" title="Também enviada ao Indeed">Indeed</span>' : ''}<span class="spacer"></span>${ed ? `<button class="btn ghost sm" data-ev="${h(x.id)}" title="Editar">${ic('edit')}</button>` : ''}</div>
        <a href="#/recrutamento/vaga/${h(x.id)}" class="vt"><b>${h(x.titulo)}</b><span>${h(titulo(x.setor || ''))}${x.qtd > 1 ? ' · ' + x.qtd + ' vagas' : ''} · ${h(x.contrato || 'CLT')}</span></a>
        ${x.status === 'Aguardando aprovação' ? `<div class="muted" style="font-size:12.5px">Pedida por ${h(titulo(x.solicitanteNome || ''))} · ${h(x.motivo || '')}${x.substituido ? ' (' + h(x.substituido) + ')' : ''}</div>` : ''}
        <div class="vn"><div><b>${C.length}</b><span>candidatos</span></div><div><b style="color:var(--info)">${nov}</b><span>novos</span></div><div><b style="color:#8b5cf6">${proc}</b><span>em processo</span></div><div><b style="color:var(--ok)">${con}</b><span>contratados</span></div></div>
        <div class="va"><a class="btn sm" href="#/recrutamento/vaga/${h(x.id)}">${ic('users')} Ver candidatos</a>${ed && x.status === 'Aguardando aprovação' ? `<button class="btn sm primary" data-ap="${h(x.id)}">${ic('check')} Aprovar</button>` : ''}${x.status === 'Publicada' ? `<button class="btn sm" data-cp="${h(x.id)}">${ic('copy')} Link</button><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Vaga: ' + x.titulo + ' na R Center Casa & Construção. Candidate-se: ' + linkVaga(x.id))}">${ic('chat')} WhatsApp</a>` : ''}</div></div>`; }).join('') : '<div class="card empty" style="grid-column:1/-1">Nenhuma vaga com esses filtros.</div>';
    $$('[data-ev]').forEach(b => b.onclick = () => formVaga(V.find(x => x.id === b.dataset.ev)));
    $$('[data-ap]').forEach(b => b.onclick = () => formVaga(Object.assign({}, V.find(x => x.id === b.dataset.ap), { status: 'Publicada' }), true));
    $$('[data-cp]').forEach(b => b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkVaga(b.dataset.cp)); toast('Link da vaga copiado'); }); };
  const sv = () => ls.set('rhc_fv', JSON.stringify(f));
  $('#q').oninput = e => { f.q = e.target.value; sv(); draw(); }; $('#st').onchange = e => { f.st = e.target.value; sv(); draw(); }; draw();
}
function formRequisicao() {
  const setores = [...new Set((S.colabs || []).map(c => ct(c).setor).filter(Boolean))].sort();
  const m = modal('Requisitar vaga ao RH', `<div class="grid2"><div class="field"><label>Cargo</label><input class="input" id="qC" placeholder="Ex.: Operador de caixa"></div><div class="field"><label>Setor</label><select class="input" id="qS">${setores.map(s => `<option>${h(titulo(s))}</option>`).join('')}</select></div></div>
    <div class="grid3"><div class="field"><label>Quantidade</label><input class="input" type="number" min="1" id="qQ" value="1"></div><div class="field"><label>Motivo</label><select class="input" id="qM"><option>Substituição</option><option>Aumento de quadro</option><option>Temporário / sazonal</option></select></div><div class="field"><label>Contrato</label><select class="input" id="qK"><option>CLT</option><option>Jovem aprendiz</option><option>Temporário</option></select></div></div>
    <div class="field" id="qSb"><label>Quem será substituído</label>${colabSel('qSu', '', false).replace('Escolha o colaborador', 'Escolha')}</div>
    <div class="field"><label>Horário / escala</label><input class="input" id="qH"></div>
    <div class="field"><label>Perfil desejado e observações</label><textarea class="input" id="qO" rows="3"></textarea></div>
    <div class="muted" style="font-size:12px">A requisição vai para o RH aprovar. Você acompanha em Recrutamento e pelo chamado que é aberto junto.</div>`, 'Enviar requisição', async () => {
      const sub = $('#qSu', m).value ? cBy($('#qSu', m).value).nome : '', d = { cargo: $('#qC', m).value.trim(), setor: $('#qS', m).value, qtd: +$('#qQ', m).value || 1, motivo: $('#qM', m).value, contrato: $('#qK', m).value, substituido: $('#qM', m).value === 'Substituição' ? sub : '', horario: $('#qH', m).value.trim(), obs: $('#qO', m).value.trim() };
      if (!d.cargo) throw new Error('Informe o cargo.'); const j = await api('ccVagaRequisitar', { vaga: d }); (S.vagas = S.vagas || []).push(j.vaga);
      await salvarItem({ k: 'chamado', para: 'RH', tipo: 'Requisição de vaga', prio: 'Normal', status: 'Aberto', msgs: [], titulo: 'Vaga: ' + d.cargo + (d.qtd > 1 ? ' (' + d.qtd + ')' : ''), texto: [d.motivo + (d.substituido ? ' de ' + titulo(d.substituido) : ''), 'Setor: ' + d.setor, d.horario ? 'Horário: ' + d.horario : '', d.obs].filter(Boolean).join('\n'), vaga: j.vaga.id });
      toast('Requisição enviada ao RH'); route();
    });
  $('#qM', m).onchange = e => { $('#qSb', m).style.display = e.target.value === 'Substituição' ? '' : 'none'; };
}
async function pgVagaPipeline(id) {
  const v = $('#view'); if (!S.vagas) v.innerHTML = sk(3);
  try { await tudo(); await carregarRec(); } catch (e) { return erroV(e); }
  const x = (S.vagas || []).find(y => y.id === id); if (!x) { v.innerHTML = '<div class="card empty">Vaga não encontrada. <a href="#/recrutamento">Voltar</a></div>'; return; }
  const ed = pode('recrutamento', 2);
  acoes(`<a class="btn ghost" href="#/recrutamento">${ic('back')} Vagas</a>${ed ? `<button class="btn" id="ev">${ic('edit')} Editar vaga</button><button class="btn primary" id="nc">${ic('plus')} Adicionar candidato</button>` : ''}`);
  if ($('#ev')) { $('#ev').onclick = () => formVaga(x); $('#nc').onclick = () => formCand({ vaga: x.id }); }
  const C = candsDe(x.id);
  v.innerHTML = `<div class="card vtop"><div><span class="badge ${VAGA_ST[x.status] || ''}">${h(x.status)}</span><h2>${h(x.titulo)}</h2><div class="muted">${h(titulo(x.setor || ''))} · ${h(x.contrato || '')}${x.qtd > 1 ? ' · ' + x.qtd + ' vagas' : ''}${x.horario ? ' · ' + h(x.horario) : ''}</div></div><span class="spacer"></span>${x.status === 'Publicada' ? `<button class="btn sm" id="cpl">${ic('copy')} Copiar link da vaga</button>` : ''}</div>
    <div class="kanban">${ETAPAS.map(e => { const L = C.filter(c => (c.etapa || 'Novos') === e).sort((a, b) => String(b.atualizadoEm || b.criadoEm).localeCompare(String(a.atualizadoEm || a.criadoEm)));
      return `<div class="kcol" data-et="${h(e)}"><div class="kh" style="--kc:${ETAPA_COR[e]}"><b>${e}</b><span>${L.length}</span></div><div class="kb">${L.map(c => `<div class="kc" draggable="${ed}" data-cd="${h(c.id)}"><b>${h(titulo(c.nome))}</b><span>${h(c.cidade || '')}${c.bairro ? ' · ' + h(c.bairro) : ''}</span><small>${h(c.origem || '')} · ${new Date(c.criadoEm).toLocaleDateString('pt-BR')}${c.cv ? ' · ' + ic('file') : ''}</small>${c.admEnviadaEm ? `<em class="kok">${ic('check')} dados enviados · ${(c.admDocs || []).length} doc.</em>` : c.etapa === 'Pré-admissão' ? '<em class="kw">aguardando dados</em>' : ''}</div>`).join('') || '<div class="kz">—</div>'}</div></div>`; }).join('')}</div>`;
  if ($('#cpl')) $('#cpl').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkVaga(x.id)); toast('Link copiado'); };
  let arr = null;
  $$('.kc').forEach(k => { k.onclick = () => pode('recrutamento', 2) ? abrirFicha(S.cands.find(c => c.id === k.dataset.cd)) : verCand(S.cands.find(c => c.id === k.dataset.cd)); k.addEventListener('dragstart', e => { arr = k.dataset.cd; k.classList.add('arrastando'); try { e.dataTransfer.setData('text/plain', arr); } catch (er) {} }); k.addEventListener('dragend', () => k.classList.remove('arrastando')); });
  if (ed) $$('.kcol').forEach(col => { col.addEventListener('dragover', e => { if (arr) { e.preventDefault(); col.classList.add('alvo'); } }); col.addEventListener('dragleave', () => col.classList.remove('alvo'));
    col.addEventListener('drop', e => { e.preventDefault(); col.classList.remove('alvo'); const c = S.cands.find(y => y.id === arr); arr = null; if (!c || c.etapa === col.dataset.et) return; moverCand(c, col.dataset.et); }); });
}
function formCand(c) {
  c = Object.assign({ etapa: 'Novos', origem: 'Indicação' }, c);
  const m = modal(c.id ? 'Editar candidato' : 'Adicionar candidato', `<div class="field"><label>Nome completo</label><input class="input" id="cN" value="${h(c.nome ? titulo(c.nome) : '')}"></div>
    <div class="grid3"><div class="field"><label>Telefone</label><input class="input" id="cT" value="${h(c.telefone)}"></div><div class="field"><label>E-mail</label><input class="input" id="cE" value="${h(c.email)}"></div><div class="field"><label>Nascimento</label><input class="input" type="date" id="cNs" value="${h(c.nasc)}"></div></div>
    <div class="grid3"><div class="field"><label>Cidade</label><input class="input" id="cCi" value="${h(c.cidade)}"></div><div class="field"><label>Bairro</label><input class="input" id="cB" value="${h(c.bairro)}"></div><div class="field"><label>Origem</label><select class="input" id="cO">${['Indicação', 'Portal de vagas', 'WhatsApp', 'Banco de currículos', 'Sine', 'Indeed', 'Redes sociais', 'Outros'].map(o => `<option ${c.origem === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div>
    <div class="field"><label>Vaga</label><select class="input" id="cV">${(S.vagas || []).filter(v => v.status !== 'Fechada' || v.id === c.vaga).map(v => `<option value="${h(v.id)}" ${c.vaga === v.id ? 'selected' : ''}>${h(v.titulo)}</option>`).join('')}</select></div>
    <div class="field"><label>Experiência / observações</label><textarea class="input" id="cX" rows="3">${h(c.experiencia)}</textarea></div>`, 'Salvar', async () => {
      const o = Object.assign({}, c, { nome: $('#cN', m).value.trim().toUpperCase(), telefone: $('#cT', m).value.trim(), email: $('#cE', m).value.trim(), nasc: $('#cNs', m).value, cidade: $('#cCi', m).value.trim(), bairro: $('#cB', m).value.trim(), origem: $('#cO', m).value, vaga: $('#cV', m).value, experiencia: $('#cX', m).value.trim() });
      if (o.nome.split(' ').length < 2) throw new Error('Informe o nome completo.'); if (!o.id) { o.id = novoId(); o.criadoEm = new Date().toISOString(); o.historico = [{ em: o.criadoEm, por: S.user.nome, t: 'Cadastrado por ' + titulo(S.user.nome) }]; }
      o.atualizadoEm = new Date().toISOString(); salvarCandBg(o); toast('Candidato salvo'); reRender() || route();
    });
}
async function pgCandidatos() {
  const v = $('#view'); if (!S.vagas) v.innerHTML = sk(3);
  try { await tudo(); await carregarRec(); } catch (e) { return erroV(e); }
  acoes(pode('recrutamento', 2) ? `<button class="btn primary" id="nc">${ic('plus')} Adicionar candidato</button>` : ''); if ($('#nc')) $('#nc').onclick = () => formCand({ vaga: ((S.vagas || []).find(x => x.status === 'Publicada') || {}).id });
  const f = { q: '', vg: '', et: '' };
  v.innerHTML = `<div class="toolbar"><input class="input search" id="q" placeholder="Buscar por nome, telefone, cidade..."><select class="input" id="vg"><option value="">Todas as vagas</option>${(S.vagas || []).map(x => `<option value="${h(x.id)}">${h(x.titulo)}</option>`).join('')}</select><select class="input" id="et"><option value="">Todas as etapas</option>${ETAPAS.map(e => `<option>${e}</option>`).join('')}</select><span class="badge" id="n"></span></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Candidato</th><th>Vaga</th><th>Etapa</th><th>Cidade</th><th>Telefone</th><th>Origem</th><th>Inscrição</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  const draw = () => { const q = norm(f.q), R = (S.cands || []).filter(c => (!f.vg || c.vaga === f.vg) && (!f.et || c.etapa === f.et) && (!q || norm([c.nome, c.telefone, c.cidade, c.bairro].join(' ')).includes(q))).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
    $('#n').textContent = R.length + ' candidato(s)';
    $('#tb').innerHTML = R.length ? R.slice(0, 500).map(c => `<tr class="click" data-cd="${h(c.id)}"><td><b>${h(titulo(c.nome))}</b>${c.cv ? ` <span class="muted">${ic('file')}</span>` : ''}</td><td>${h(((S.vagas || []).find(x => x.id === c.vaga) || {}).titulo || '—')}</td><td><span class="badge" style="background:${ETAPA_COR[c.etapa] || '#888'};color:#fff;border:0">${h(c.etapa)}</span></td><td>${h([c.cidade, c.bairro].filter(Boolean).join(' · '))}</td><td>${h(c.telefone || '')}</td><td>${h(c.origem || '')}</td><td>${new Date(c.criadoEm).toLocaleDateString('pt-BR')}</td></tr>`).join('') : '<tr><td colspan="7" class="empty">Nenhum candidato.</td></tr>';
    $$('#tb tr[data-cd]').forEach(tr => tr.onclick = () => abrirFicha(S.cands.find(c => c.id === tr.dataset.cd))); };
  $('#q').oninput = e => { f.q = e.target.value; draw(); }; $('#vg').onchange = e => { f.vg = e.target.value; draw(); }; $('#et').onchange = e => { f.et = e.target.value; draw(); }; draw();
}
async function pgPortalVagas() {
  const v = $('#view'); try { await tudo(); await carregarRec(); } catch (e) { return erroV(e); }
  const link = linkVaga(''), P = (S.vagas || []).filter(x => x.status === 'Publicada');
  acoes(`<button class="btn" id="cp">${ic('copy')} Copiar link</button><a class="btn primary" target="_blank" rel="noopener" href="${h(link)}">${ic('eye')} Abrir o portal</a>`); $('#cp').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(link); toast('Link do portal copiado'); };
  v.innerHTML = `<div class="card" style="margin-bottom:14px"><div class="card-h">${ic('home')}<div><h3>Portal de vagas</h3><div class="sub">página pública, sem login, onde o candidato vê as vagas e se candidata com currículo</div></div></div><div class="note"><b class="mono">${h(link)}</b><br>Divulgue no WhatsApp, Instagram ou em cartaz com QR code. Cada vaga também tem link próprio.</div></div>
    <div class="card"><div class="card-h">${ic('check')}<h3>No ar agora</h3><span class="spacer"></span><span class="badge">${P.length}</span></div>${P.length ? P.map(x => `<div class="li"><div class="t"><b>${h(x.titulo)}</b><span>${h(titulo(x.setor || ''))} · publicada em ${x.publicadaEm ? new Date(x.publicadaEm).toLocaleDateString('pt-BR') : '—'} · ${candsDe(x.id).length} candidato(s)</span></div><a class="btn sm" href="#/recrutamento/vaga/${h(x.id)}">Candidatos</a></div>`).join('') : '<div class="vz">Nenhuma vaga publicada. Em Vagas, mude a situação para “Publicada”.</div>'}</div>`;
  const I = Object.assign({ ativo: false, email: '', cep: '', endereco: '', empresa: 'R Center Casa & Construção' }, (S.cfg || {}).indeed || {}), feed = CFG.API_URL + '?feed=indeed', ed = pode('config', 2) || ADM();
  v.insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:14px"><div class="card-h"><span class="indlogo">indeed</span><div><h3>Integração com o Indeed</h3><div class="sub">as vagas publicadas aqui vão sozinhas para o Indeed; pausou ou fechou, saem de lá</div></div><span class="spacer"></span><span class="badge ${I.ativo ? 'b-ok' : ''}">${I.ativo ? 'ligada' : 'desligada'}</span></div>
    <label class="chk" style="margin-bottom:10px"><input type="checkbox" id="iA" ${I.ativo ? 'checked' : ''} ${ed ? '' : 'disabled'}> Enviar as vagas publicadas para o Indeed</label>
    <div class="grid2"><div class="field"><label>E-mail da conta do Indeed (obrigatório)</label><input class="input" id="iE" type="email" value="${h(I.email)}" ${ed ? '' : 'disabled'}></div><div class="field"><label>Nome da empresa no anúncio</label><input class="input" id="iN" value="${h(I.empresa)}" ${ed ? '' : 'disabled'}></div></div>
    <div class="grid2"><div class="field"><label>CEP da loja</label><input class="input" id="iC" value="${h(I.cep)}" ${ed ? '' : 'disabled'}></div><div class="field"><label>Endereço da loja</label><input class="input" id="iR" value="${h(I.endereco)}" placeholder="Rua, número, Parque Santa Rosa, Fortaleza - CE" ${ed ? '' : 'disabled'}></div></div>
    ${ed ? `<button class="btn primary" id="iS" data-busy="Salvando...">${ic('check')} Salvar integração</button>` : ''}
    <div class="note" style="margin-top:12px"><b>Endereço do feed (é este que o Indeed lê):</b><br><span class="mono" style="word-break:break-all">${h(feed)}</span><div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" id="iCp">${ic('copy')} Copiar endereço</button><a class="btn sm" target="_blank" rel="noopener" href="${h(feed)}">${ic('eye')} Ver o feed</a></div></div>
    <div class="muted" style="font-size:12.5px;margin-top:10px;line-height:1.6"><b>Para ativar (uma vez só):</b> 1) preencha o e-mail da conta do Indeed da empresa e salve; 2) envie o endereço do feed ao Indeed pelo atendimento ao empregador, pedindo o cadastro de um <i>feed XML de empregador direto</i> da R Center Casa &amp; Construção; 3) depois de aprovado, o Indeed lê o feed algumas vezes por dia. Quem se candidatar vindo do Indeed aparece com a origem “Indeed”.</div></div>`);
  $('#iCp').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(feed); toast('Endereço do feed copiado'); };
  if ($('#iS')) $('#iS').onclick = e => rodar(e.currentTarget, async () => { const n = { ativo: $('#iA').checked, email: $('#iE').value.trim(), empresa: $('#iN').value.trim() || 'R Center Casa & Construção', cep: $('#iC').value.trim(), endereco: $('#iR').value.trim() };
    if (n.ativo && !/^\S+@\S+\.\S+$/.test(n.email)) throw new Error('Informe o e-mail da conta do Indeed.'); await docPut('config', Object.assign({}, S.cfg || {}, { indeed: n })); toast(n.ativo ? 'Integração com o Indeed ligada' : 'Integração salva'); pgPortalVagas(); });
}
/* ---------- editor de texto (negrito, itálico, sublinhado, listas) ---------- */
const RTE_OK = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, BR: 1, P: 1, DIV: 1, UL: 1, OL: 1, LI: 1, A: 1, H3: 1, H4: 1, SPAN: 1 };
function limparHTML(html) { // deixa só formatação simples (evita scripts e estilos colados de outros sites)
  if (!html) return ''; if (!/<[a-z]/i.test(html)) return h(html).replace(/\n/g, '<br>');
  const d = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'), raiz = d.body.firstChild;
  const andar = el => { [...el.childNodes].forEach(n => { if (n.nodeType === 3) return; if (n.nodeType !== 1 || !RTE_OK[n.tagName]) { if (n.nodeType === 1 && !/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|IMG|SVG)$/.test(n.tagName)) { andar(n); n.replaceWith(...n.childNodes); } else n.remove(); return; }
    [...n.attributes].forEach(a => { if (!(n.tagName === 'A' && a.name === 'href' && /^https?:\/\//i.test(a.value))) n.removeAttribute(a.name); }); if (n.tagName === 'A') { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener'); } andar(n); }); };
  andar(raiz); raiz.querySelectorAll('li').forEach(li => { if (!li.textContent.trim()) li.remove(); }); raiz.querySelectorAll('ul,ol').forEach(l => { if (!l.children.length) l.remove(); }); return raiz.innerHTML.replace(/(<br>\s*){3,}/g, '<br><br>').trim();
}
const rte = (id, html, ph) => `<div class="rte"><div class="rtb">${[['bold', '<b>N</b>', 'Negrito'], ['italic', '<i>I</i>', 'Itálico'], ['underline', '<u>S</u>', 'Sublinhado'], ['insertUnorderedList', '•&nbsp;Lista', 'Lista com marcadores'], ['insertOrderedList', '1.&nbsp;Lista', 'Lista numerada'], ['link', '🔗', 'Link'], ['removeFormat', '✕', 'Limpar formatação']].map(([c, t, tt]) => `<button type="button" data-cmd="${c}" title="${tt}">${t}</button>`).join('')}</div><div class="rta" contenteditable="true" id="${id}" data-ph="${h(ph || '')}">${limparHTML(html)}</div></div>`;
function rteLigar(el) {
  $$('.rtb button', el).forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => { const c = b.dataset.cmd; if (c === 'link') { const u = prompt('Endereço do link (https://...)'); if (u && /^https?:\/\//i.test(u)) document.execCommand('createLink', false, u); return; } document.execCommand(c, false, null); }; });
  $$('.rta', el).forEach(a => a.addEventListener('paste', e => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData); const ht = t.getData('text/html'); document.execCommand('insertHTML', false, ht ? limparHTML(ht) : h(t.getData('text/plain')).replace(/\n/g, '<br>')); }));
}
const rteVal = (el, id) => { const v = limparHTML($('#' + id, el).innerHTML); return /^(<br>|\s|<div><br><\/div>|<p><br><\/p>)*$/.test(v) ? '' : v; };
const SAL_PER = ['por hora', 'por dia', 'por semana', 'por quinzena', 'por mês', 'por ano'];
const brl = v => { const n = parseFloat(String(v || '').replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) || n <= 0 ? '' : 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const salTexto = (a, b, per) => { const x = brl(a), y = brl(b); return x ? (y && y !== x ? x + ' - ' + y : x) + ' ' + per : ''; };
const PROC = ['Cadastro', 'Testes de seleção', 'Entrevista com o RH', 'Entrevista com a gestão', 'Dados pré-contratação', 'Contratação'];
const PROC_DE = { 'Novos': 0, 'Triagem': 0, 'Testes': 1, 'Entrevista RH': 2, 'Entrevista com o gestor': 3, 'Pré-admissão': 4, 'Contratado': 5 };
const TXT_PADRAO = '<b>Por que trabalhar na R Center Casa &amp; Construção?</b><br>Porque aqui você encontra oportunidade real de crescimento, reconhecimento pelo seu desempenho e estabilidade em uma empresa do Grupo R Center, que valoriza pessoas e desenvolve talentos.<br><br><b>O que você vai fazer no dia a dia:</b><ul><li></li></ul>';
const BEN_PADRAO = '<ul><li>Plano de saúde e odontológico (adesão)</li><li>Alimentação fornecida na empresa</li><li>Convênio com o Sesc</li><li>Descontos em óticas</li><li>Parcerias com faculdades</li><li>Compras facilitadas com desconto em folha</li><li>Kit gestante</li><li>Plano de carreira estruturado</li></ul>';
function formVaga(x, aprovando) {
  const novo = !x || !x.id; x = Object.assign({ status: 'Rascunho', qtd: 1, contrato: 'CLT', local: 'R Center Casa & Construção', cidade: 'Fortaleza', modalidade: 'Presencial', jornada: 'Integral', perguntas: [], etapasProc: PROC.slice() }, x || {});
  if (novo && !x.descricao) x.descricao = TXT_PADRAO; if (novo && !x.beneficios) x.beneficios = BEN_PADRAO; const EP = x.etapasProc || PROC;
  const setores = [...new Set((S.colabs || []).map(c => ct(c).setor).filter(Boolean))].sort(), cargos = [...new Set((S.colabs || []).map(c => ct(c).cargo).filter(Boolean))].sort();
  const m = modal(novo ? 'Nova vaga' : aprovando ? 'Aprovar e publicar vaga' : 'Editar vaga', `<datalist id="dlCg">${cargos.map(c => `<option>${h(titulo(c))}</option>`).join('')}</datalist><datalist id="dlSt">${setores.map(c => `<option>${h(titulo(c))}</option>`).join('')}</datalist>
    <div class="field"><label>Título da vaga (como aparece no portal)</label><input class="input" id="vT" value="${h(x.titulo)}" placeholder="Ex.: Operador de Loja"></div>
    <div class="grid3"><div class="field"><label>Cargo</label><input class="input" id="vC" list="dlCg" value="${h(x.cargo)}"></div><div class="field"><label>Setor</label><input class="input" id="vS" list="dlSt" value="${h(x.setor)}"></div><div class="field"><label>Quantidade</label><input class="input" type="number" min="1" id="vQ" value="${h(x.qtd)}"></div></div>
    <div class="grid3"><div class="field"><label>Contrato</label><select class="input" id="vK">${['CLT', 'CLT - experiência', 'Jovem aprendiz', 'Estágio', 'Temporário', 'Intermitente'].map(o => `<option ${x.contrato === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><label class="chk" style="margin-top:22px"><input type="checkbox" id="vMs" ${x.mostrarSalario ? 'checked' : ''}> Mostrar salário no portal e no Indeed</label></div>
    <div class="grid3"><div class="field"><label>Salário mínimo (R$)</label><input class="input" id="vSmin" inputmode="decimal" value="${h(x.salMin || '')}" placeholder="Ex.: 1772"></div><div class="field"><label>Salário máximo (R$ · opcional)</label><input class="input" id="vSmax" inputmode="decimal" value="${h(x.salMax || '')}" placeholder="Ex.: 1949"></div><div class="field"><label>Período</label><select class="input" id="vSp">${SAL_PER.map(o => `<option ${(x.salPer || 'por mês') === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div>
    ${x.salario && !x.salMin ? `<div class="muted" style="font-size:12px;margin:-6px 0 8px">Salário anterior: ${h(x.salario)}. Preencha os campos acima para atualizar.</div>` : ''}
    <div class="grid4"><div class="field"><label>Cidade</label><input class="input" id="vCi" value="${h(x.cidade)}"></div><div class="field"><label>Modalidade</label><select class="input" id="vMo">${['Presencial', 'Híbrido', 'Remoto'].map(o => `<option ${x.modalidade === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="field"><label>Jornada</label><select class="input" id="vJ">${['Integral', 'Meio período', 'Escala 12x36', 'Intermitente'].map(o => `<option ${x.jornada === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="field"><label>Horário / escala</label><input class="input" id="vH" value="${h(x.horario)}" placeholder="Ex.: seg. a sáb., horário comercial"></div></div>
    <div class="field"><label>Descrição e atividades</label>${rte('vD', x.descricao, 'Apresente a empresa e as atividades do dia a dia')}</div>
    <div class="field"><label>Requisitos</label>${rte('vR', x.requisitos, 'Ex.: ensino médio completo; experiência com caixa')}</div>
    <div class="field"><label>Benefícios</label>${rte('vB', x.beneficios)}</div>
    <div class="field"><label>Etapas do processo (aparecem para o candidato, que acompanha em qual está)</label><div class="etpck">${PROC.map((p, i) => `<label class="chk"><input type="checkbox" data-pe="${h(p)}" ${EP.includes(p) ? 'checked' : ''} ${i === 0 || i === 5 ? 'disabled checked' : ''}> <span>Etapa: ${h(p)}</span></label>`).join('')}</div></div>
    <div class="field"><label>Perguntas para o candidato (uma por linha · opcional)</label><textarea class="input" id="vP" rows="3" placeholder="Ex.: Tem disponibilidade para trabalhar aos sábados?">${h((x.perguntas || []).join('\n'))}</textarea></div>
    <div class="grid2"><div class="field"><label>Situação</label><select class="input" id="vSt">${Object.keys(VAGA_ST).map(o => `<option ${x.status === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="field"><label>Encerrar inscrições em (opcional)</label><input class="input" type="date" id="vF" value="${h(x.fim)}"></div></div>
    <div class="muted" style="font-size:12px">Publicada = aparece no portal de vagas · Pausada = sai do portal, mas o processo continua · Fechada = processo encerrado.</div>
    ${novo ? '' : `<div style="margin-top:12px"><button class="btn sm danger" id="vDel">${ic('trash')} Excluir vaga</button></div>`}`, aprovando ? 'Aprovar e publicar' : 'Salvar', async () => {
      const o = Object.assign({}, x, { titulo: $('#vT', m).value.trim(), cargo: $('#vC', m).value.trim(), setor: $('#vS', m).value.trim(), qtd: Math.max(1, +$('#vQ', m).value || 1), contrato: $('#vK', m).value, salMin: $('#vSmin', m).value.trim(), salMax: $('#vSmax', m).value.trim(), salPer: $('#vSp', m).value, salario: salTexto($('#vSmin', m).value, $('#vSmax', m).value, $('#vSp', m).value) || (x.salMin ? '' : x.salario || ''), mostrarSalario: $('#vMs', m).checked, cidade: $('#vCi', m).value.trim(), modalidade: $('#vMo', m).value, jornada: $('#vJ', m).value, horario: $('#vH', m).value.trim(), descricao: rteVal(m, 'vD'), requisitos: rteVal(m, 'vR'), beneficios: rteVal(m, 'vB'), etapasProc: PROC.filter(p => $(`[data-pe="${p}"]`, m).checked), perguntas: $('#vP', m).value.split('\n').map(s => s.trim()).filter(Boolean), status: $('#vSt', m).value, fim: $('#vF', m).value });
      if (!o.titulo) throw new Error('Informe o título da vaga.'); if (!o.id) { o.id = novoId(); o.criadoEm = new Date().toISOString(); }
      o.atualizadoEm = new Date().toISOString(); if (o.status === 'Publicada' && !o.publicadaEm) o.publicadaEm = o.atualizadoEm;
      salvarVagaBg(o); toast(o.status === 'Publicada' ? 'Vaga publicada no portal' : 'Vaga salva'); route();
    });
  m.querySelector('.modal').classList.add('lg'); rteLigar(m);
  if ($('#vDel', m)) $('#vDel', m).onclick = () => { m.remove(); modal('Excluir vaga', `<p>Excluir a vaga <b>${h(x.titulo)}</b> e os <b>${candsDe(x.id).length}</b> candidato(s) dela? Para só tirar do portal, prefira “Pausada” ou “Fechada”.</p>`, 'Excluir', async () => { S.vagas = S.vagas.filter(y => y.id !== x.id); S.cands = S.cands.filter(c => c.vaga !== x.id); bg(() => api('ccVagaExcluir', { id: x.id }), 'exclusão'); toast('Vaga excluída'); if (location.hash === '#/recrutamento') recAtualiza(); else location.hash = '#/recrutamento'; }, true); };
}
const BASE = () => location.origin + '/';
const linkCand = c => c.chave ? BASE() + '#/candidatura/' + c.id + '.' + c.chave : '';
const linkAdm = c => c.chave ? BASE() + '#/admissao/' + c.id + '.' + c.chave : '';
function msgEtapa(c, etapa) { // mensagem formal ao candidato a cada mudança de etapa
  const n = titulo(String(c.nome || '').split(' ')[0]), v = ((S.vagas || []).find(x => x.id === c.vaga) || {}).titulo || 'a vaga', em = 'R Center Casa & Construção';
  const T = {
    'Triagem': `Olá, ${n}! Recebemos a sua candidatura para a vaga de ${v} na ${em}. O seu perfil está em análise pela nossa equipe de Recursos Humanos.`,
    'Testes': `Olá, ${n}! Temos uma boa notícia: você avançou no processo seletivo para a vaga de ${v} e agora está na etapa de Testes de seleção. Em breve enviaremos as orientações.`,
    'Entrevista RH': `Olá, ${n}! Você foi selecionado(a) para a etapa de Entrevista com o RH no processo da vaga de ${v}. Em breve entraremos em contato para confirmar a data e o horário.`,
    'Entrevista com o gestor': `Olá, ${n}! Parabéns, você avançou para a etapa de Entrevista com a gestão no processo da vaga de ${v}. Em breve confirmaremos a data e o horário.`,
    'Pré-admissão': `Olá, ${n}! Parabéns, você foi aprovado(a) no processo seletivo para a vaga de ${v} na ${em}! O próximo passo é enviar os seus dados e documentos para a admissão pelo link abaixo:\n${linkAdm(c)}`,
    'Contratado': `Olá, ${n}! Seja muito bem-vindo(a) à equipe da ${em}! A sua admissão para a vaga de ${v} foi concluída. O nosso Departamento Pessoal entrará em contato com as orientações do primeiro dia.`,
    'Reprovado': `Olá, ${n}! Agradecemos a sua participação no processo seletivo para a vaga de ${v} na ${em}. Neste momento, não seguiremos com a sua candidatura. O seu currículo permanecerá em nosso banco de talentos para futuras oportunidades. Desejamos sucesso!`,
    'Desistiu': `Olá, ${n}! Registramos a sua desistência do processo seletivo para a vaga de ${v}. Agradecemos o interesse e ficamos à disposição para futuras oportunidades.`,
    'Novos': `Olá, ${n}! Recebemos a sua candidatura para a vaga de ${v} na ${em}.` };
  return (T[etapa] || T.Novos) + (etapa !== 'Pré-admissão' && linkCand(c) ? `\n\nAcompanhe o seu processo: ${linkCand(c)}` : '') + '\n\nAtenciosamente,\nRecursos Humanos · ' + em;
}
function avisarCand(c, etapa) {
  const tel = String(c.telefone || '').replace(/\D/g, ''), txt = msgEtapa(c, etapa);
  const m = modal('Avisar o candidato', `<p style="margin-top:0">${h(titulo(c.nome))} já vê a nova etapa (<b>${h(etapa)}</b>) na página de acompanhamento. Envie também a mensagem pelo WhatsApp:</p><div class="field"><label>Mensagem</label><textarea class="input" id="aM" rows="8">${h(txt)}</textarea></div>
    <label class="chk" style="white-space:normal"><input type="checkbox" id="aP" checked> Mostrar esta mensagem também na página de acompanhamento do candidato</label>`, tel ? 'Abrir WhatsApp' : 'Salvar', async () => {
      const t = $('#aM', m).value.trim(); if ($('#aP', m).checked && t) { const o = Object.assign({}, S.cands.find(y => y.id === c.id)); o.msgsCand = (o.msgsCand || []).concat([{ em: new Date().toISOString(), t: t.replace(/\n\n(Acompanhe o seu processo|Atenciosamente)[\s\S]*$/, '') }]); salvarCandBg(o); }
      if (tel) window.open('https://wa.me/55' + tel.replace(/^55(?=\d{10,11}$)/, '') + '?text=' + encodeURIComponent(t), '_blank'); setTimeout(reRender, 60); });
}
function moverCand(c, etapa) {
  const go = motivo => { const o = Object.assign({}, c, { etapa, motivo: motivo || '', atualizadoEm: new Date().toISOString() }); (o.historico = (o.historico || []).slice()).push({ em: o.atualizadoEm, por: S.user.nome, t: 'Etapa: ' + c.etapa + ' → ' + etapa + (motivo ? ' (' + motivo + ')' : '') }); salvarCandBg(o); reRender(); setTimeout(() => etapa === 'Contratado' ? contratar(o) : avisarCand(o, etapa), 80); };
  if (etapa === 'Reprovado' || etapa === 'Desistiu') { const m = modal('Motivo', `<div class="field"><label>Motivo (uso interno, o candidato não vê)</label><select class="input" id="mm">${(etapa === 'Desistiu' ? ['Desistiu do processo', 'Aceitou outra proposta', 'Distância', 'Salário', 'Não respondeu'] : MOTIVOS_REP).map(o => `<option>${o}</option>`).join('')}</select></div>`, 'Confirmar', async () => { const v = $('#mm', m).value; setTimeout(() => go(v), 0); }); return; }
  go('');
}
function contratar(c) { modal('Contratar ' + titulo(c.nome), `<p>${c.colab ? 'O cadastro que o candidato preencheu na pré-admissão passa para “Em experiência”.' : `Isso cria o cadastro de <b>${h(titulo(c.nome))}</b> em Pessoas (com o currículo na pasta) para o DP seguir com a admissão.`}</p><div class="field"><label>Data de admissão</label><input class="input" type="date" id="ad"></div>`, 'Confirmar contratação', async m => { const j = await api('ccCandContratar', { id: c.id, admissao: $('#ad', m).value }); S.cands[S.cands.findIndex(x => x.id === c.id)] = j.cand; const k = (S.colabs = S.colabs || []).findIndex(x => x.id === j.colab.id); if (k >= 0) S.colabs[k] = j.colab; else S.colabs.push(j.colab); cacheGravar(); toast('Contratado: cadastro em Pessoas'); setTimeout(() => avisarCand(j.cand, 'Contratado'), 0); }); }
function verCand(c) {
  if (!c) return; const x = (S.vagas || []).find(v => v.id === c.vaga) || {}, ed = pode('recrutamento', 2), tel = String(c.telefone || '').replace(/\D/g, '');
  const m = modal(titulo(c.nome), `<div class="chips"><span class="badge" style="background:${ETAPA_COR[c.etapa] || '#888'};color:#fff;border:0">${h(c.etapa)}</span><span class="badge">${h(x.titulo || '')}</span><span class="badge">${h(c.origem || '')}</span>${c.motivo ? `<span class="badge b-bad">${h(c.motivo)}</span>` : ''}${c.admEnviadaEm ? `<span class="badge b-ok">dados de admissão enviados · ${(c.admDocs || []).length} doc.</span>` : ''}</div>
    <div class="view">${[['Telefone', c.telefone], ['E-mail', c.email], ['Cidade', [c.cidade, c.bairro].filter(Boolean).join(' · ')], ['Nascimento', c.nasc ? br(c.nasc) + ' (' + idade(c.nasc) + ' anos)' : ''], ['Inscrição', new Date(c.criadoEm).toLocaleDateString('pt-BR')]].map(([t, v]) => `<div><span>${t}</span><b>${h(v || '—')}</b></div>`).join('')}</div>
    ${c.experiencia ? `<div class="aviso" style="cursor:default;margin-top:10px"><b>Experiência</b><p style="white-space:pre-wrap">${h(c.experiencia)}</p></div>` : ''}
    ${(x.perguntas || []).length && (c.respostas || []).length ? `<div class="aviso" style="cursor:default"><b>Respostas</b>${x.perguntas.map((p, i) => `<p><small>${h(p)}</small><br>${h(c.respostas[i] || '—')}</p>`).join('')}</div>` : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">${c.cv ? `<button class="btn sm" id="cv" data-busy="Abrindo...">${ic('file')} Currículo</button>` : ''}${tel ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/55${tel}">${ic('chat')} WhatsApp</a>` : ''}${c.chave ? `<button class="btn sm" id="cl">${ic('copy')} Link de acompanhamento</button>` : ''}${c.chave && c.etapa === 'Pré-admissão' ? `<button class="btn sm" id="cla">${ic('copy')} Link da pré-admissão</button>` : ''}${c.colab ? `<a class="btn sm" href="#/colaborador/${h(c.colab)}">${ic('users')} Cadastro e documentos</a>` : ''}${ed ? `<button class="btn sm" id="cav">${ic('bell')} Avisar candidato</button><button class="btn sm" id="ce">${ic('edit')} Editar</button><button class="btn sm danger" id="cx">${ic('trash')}</button>` : ''}</div>
    ${ed ? `<div class="field"><label>Mover para a etapa</label><div class="etps">${ETAPAS.map(e => `<button type="button" class="btn sm ${c.etapa === e ? 'on' : ''}" data-et="${h(e)}" style="--kc:${ETAPA_COR[e]}">${e}</button>`).join('')}</div></div>
    <div class="field"><label>Anotação interna (entrevista, teste, retorno)</label><textarea class="input" id="cn" rows="2"></textarea></div>` : ''}
    ${!ed && ehLider() ? `<div class="field"><label>Parecer do gestor (o RH vê na ficha do candidato)</label><textarea class="input" id="cnG" rows="2" placeholder="Ex.: perfil bom para a vaga; prefiro entrevistar"></textarea></div>` : ''}
    <div class="thread">${[...(c.notas || []).map(n => ({ em: n.em, t: n.t, por: n.por + (n.gestor ? ' (gestor)' : ''), k: 'n' })), ...(c.msgsCand || []).map(n => ({ em: n.em, t: n.t, k: 'm' })), ...(c.historico || [])].sort((a, b) => String(b.em).localeCompare(String(a.em))).map(n => `<div class="msg"><div ${n.k ? '' : 'style="background:#f3f5fa"'}><b>${n.k === 'n' ? h(titulo(n.por || '')) : n.k === 'm' ? 'Mensagem ao candidato' : 'Histórico'}</b><small>${new Date(n.em).toLocaleString('pt-BR').slice(0, 17)}</small><p style="white-space:pre-wrap">${h(n.t)}</p></div></div>`).join('')}</div>`, ed ? 'Salvar anotação' : ehLider() ? 'Salvar parecer' : 'Fechar', async () => {
      if (!ed) { const t = $('#cnG', m) ? $('#cnG', m).value.trim() : ''; if (!t) return; const j = await api('ccCandNota', { id: c.id, t }); const k = S.cands.findIndex(y => y.id === c.id); if (k >= 0) S.cands[k] = j.cand; toast('Parecer enviado ao RH'); return; } const t = $('#cn', m).value.trim(); if (!t) return; const o = Object.assign({}, c, { notas: (c.notas || []).concat([{ em: new Date().toISOString(), por: S.user.nome, t }]), atualizadoEm: new Date().toISOString() }); salvarCandBg(o); toast('Anotação salva'); });
  if ($('#cv', m)) $('#cv', m).onclick = e => { const w = window.open('', '_blank'); rodar(e.currentTarget, async () => { const j = await api('ccCandCv', { id: c.id }), bin = atob(j.b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); const url = URL.createObjectURL(new Blob([u8], { type: j.arquivo.tipo })); if (w) w.location = url; }); };
  if ($('#cl', m)) $('#cl', m).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkCand(c)); toast('Link de acompanhamento copiado'); };
  if ($('#cla', m)) $('#cla', m).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkAdm(c)); toast('Link da pré-admissão copiado'); };
  if ($('#cav', m)) $('#cav', m).onclick = () => { m.remove(); avisarCand(c, c.etapa); };
  $$('[data-et]', m).forEach(b => b.onclick = () => { if (b.dataset.et === c.etapa) return; m.remove(); moverCand(c, b.dataset.et); });
  if ($('#ce', m)) $('#ce', m).onclick = () => { m.remove(); formCand(c); };
  if ($('#cx', m)) $('#cx', m).onclick = () => { m.remove(); modal('Excluir candidato', `<p>Excluir <b>${h(titulo(c.nome))}</b> e o currículo dele?</p>`, 'Excluir', async () => { S.cands = S.cands.filter(y => y.id !== c.id); bg(() => api('ccCandExcluir', { id: c.id }), 'exclusão'); toast('Candidato excluído'); setTimeout(reRender, 60); }, true); };
}
/* ---------- portal público de vagas ---------- */
const heroVagas = t => `<div class="vhero"><div class="vht"><img class="vlogo" src="logo.png" alt="R Center Casa &amp; Construção"><small>#VemSerRCenter</small><h1>${t || 'Vem ser R Center'}</h1><p>+ oportunidade · Casa &amp; Construção</p></div><img class="veq" src="equipe.webp" alt="Equipe da R Center Casa &amp; Construção"></div>`;
const DIA_PT = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }); };
async function portalVagasPublico(id) {
  try { const src = new URLSearchParams(location.search).get('source') || new URLSearchParams(location.search).get('utm_source'); if (src) sessionStorage.setItem('rhc_src', src); } catch (e) {}
  telaPublica('', sk(3)); $('.pub main h1').remove();
  let V, LOJA = {}; try { const jv = await apiPub('ccVagasPub'); V = jv.vagas || []; LOJA = jv.loja || {}; } catch (e) { $('#view').innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const x = id && V.find(y => y.id === id);
  if (!id) { seoVaga(null, V);
    const f = { q: '', s: '' }, setores = [...new Set(V.map(y => titulo(y.setor || '')).filter(Boolean))].sort();
    $('#view').innerHTML = `${heroVagas()}<div class="card vint"><h2>Trabalhe conosco</h2><p>A <b>R Center Casa &amp; Construção</b> é a home center do Grupo R Center, localizada no <b>Parque Santa Rosa</b>, em Fortaleza. Há mais de 40 anos, fazemos parte da história de quem constrói, reforma e cuida do próprio lar, com variedade em materiais de construção, acabamentos e utilidades, e um atendimento próximo e de confiança.</p><p>Esse crescimento é feito por pessoas. Por isso, buscamos talentos com vontade de aprender, crescer e construir essa história com a gente. Aqui você encontra oportunidade real de desenvolvimento, reconhecimento pelo seu trabalho e a estabilidade de um dos maiores grupos de varejo do Ceará.</p></div>
      <div class="toolbar" style="margin-top:16px"><input class="input search" id="pq" placeholder="Buscar vaga..."><select class="input" id="ps"><option value="">Todas as áreas</option>${setores.map(s => `<option>${h(s)}</option>`).join('')}</select><span class="badge" id="pn"></span></div><div class="vgrid" id="pl"></div>`;
    const draw = () => { const q = norm(f.q), L = V.filter(y => (!f.s || titulo(y.setor || '') === f.s) && (!q || norm(y.titulo + ' ' + y.setor).includes(q))); $('#pn').textContent = L.length + ' vaga(s)';
      $('#pl').innerHTML = L.length ? L.map(y => `<a class="card vcard pubv" href="${h(linkVaga(y.id))}"><span class="muted" style="font-size:12px">${ic('clock')} Publicada em ${DIA_PT(y.publicadaEm)}</span><b>${h(y.titulo)}</b><div class="vmeta"><span>${ic('pin')} ${h(y.cidade || 'Fortaleza')}</span><span>${ic('home')} ${h(y.modalidade || 'Presencial')}</span>${y.setor ? `<span>${ic('folder')} ${h(titulo(y.setor))}</span>` : ''}</div>${y.salario ? `<span class="badge b-ok">${h(y.salario)}</span>` : ''}<span class="btn sm primary" style="margin-top:auto">Ver vaga e candidatar-se</span></a>`).join('') : '<div class="card empty" style="grid-column:1/-1">Nenhuma vaga aberta no momento. Volte em breve!</div>'; };
    $('#pq').oninput = e => { f.q = e.target.value; draw(); }; $('#ps').onchange = e => { f.s = e.target.value; draw(); }; draw(); return;
  }
  if (!x) { $('#view').innerHTML = '<div class="card empty">Esta vaga não está mais aberta. <a href="vagas.html">Ver outras vagas</a></div>'; seoVaga(null); return; }
  const sec = (t, s) => s ? `<h3 class="vsec">${t}</h3><div class="rtv">${limparHTML(s)}</div>` : '', EP = (x.etapasProc || PROC);
  const info = [['pin', x.cidade || 'Fortaleza'], ['money', x.salario], ['folder', titulo(x.setor || '')], ['list', x.contrato], ['clock', [x.jornada, x.horario].filter(Boolean).join(' · ')], ['home', x.modalidade || 'Presencial'], ['users', x.qtd > 1 ? x.qtd + ' vagas' : '']].filter(i => i[1]);
  $('#view').innerHTML = `<p style="margin:0 0 10px"><a href="vagas.html">← todas as vagas</a></p>${heroVagas()}<a class="btn primary block vcta" href="#fCand">${ic('file')} Candidate-se agora!</a>
    <div class="vjob"><div class="card vinfo">${info.map(([i, t]) => `<div>${ic(i)}<b>${h(t)}</b></div>`).join('')}</div>
    <div class="card"><h2 style="margin:0 0 6px">${h(x.titulo)}</h2><span class="badge">${ic('clock')} Publicada em ${DIA_PT(x.publicadaEm)}</span>${sec('Sobre a vaga', x.descricao)}${sec('Benefícios', x.beneficios)}
      <h3 class="vsec">Etapas do processo</h3><ol class="vproc">${EP.map((p, i) => `<li><span>${i + 1}</span>Etapa ${i + 1}: ${h(p)}</li>`).join('')}</ol>${sec('Requisitos', x.requisitos)}</div></div>
    <form class="card" id="fCand" style="margin-top:14px"><h3 style="margin-top:0">Candidate-se</h3>
      <div class="field"><label>Nome completo</label><input class="input" name="nome" required autocomplete="name"></div>
      <div class="grid3"><div class="field"><label>WhatsApp</label><input class="input" name="telefone" inputmode="tel" required placeholder="(85) 9...."></div><div class="field"><label>E-mail</label><input class="input" type="email" name="email"></div><div class="field"><label>Data de nascimento</label><input class="input" type="date" name="nasc"></div></div>
      <div class="grid2"><div class="field"><label>Cidade</label><input class="input" name="cidade"></div><div class="field"><label>Bairro</label><input class="input" name="bairro"></div></div>
      ${(x.perguntas || []).map((p, i) => `<div class="field"><label>${h(p)}</label><input class="input" name="r${i}"></div>`).join('')}
      <div class="field"><label>Experiências anteriores</label><textarea class="input" name="experiencia" rows="3"></textarea></div>
      <div class="field"><label>Currículo (opcional · PDF, Word ou foto · até 5 MB)</label><input class="input" type="file" name="cv" accept=".pdf,.doc,.docx,image/*"></div>
      <label class="chk" style="white-space:normal;align-items:flex-start"><input type="checkbox" name="lgpd" required> Autorizo o uso dos meus dados pela R Center Casa &amp; Construção somente para este e outros processos seletivos, conforme a LGPD.</label>
      <button class="btn primary block" data-busy="Enviando..." style="margin-top:10px">Enviar candidatura</button></form>`;
  seoVaga(x, null, LOJA);
  $('.vcta').onclick = e => { e.preventDefault(); $('#fCand').scrollIntoView({ behavior: 'smooth' }); };
  $('#fCand').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target); rodar($('button', e.target), async () => {
    const p = { vaga: x.id, origem: (() => { try { return sessionStorage.getItem('rhc_src') || ''; } catch (er) { return ''; } })(), cand: { nome: fd.get('nome'), telefone: fd.get('telefone'), email: fd.get('email'), nasc: fd.get('nasc'), cidade: fd.get('cidade'), bairro: fd.get('bairro'), experiencia: fd.get('experiencia'), lgpd: !!fd.get('lgpd'), respostas: (x.perguntas || []).map((q, i) => fd.get('r' + i) || '') } }, f = fd.get('cv');
    if (f && f.size) { if (f.size > 5 * 1048576) throw new Error('Currículo maior que 5 MB.'); const a = await prepararArq(f); p.b64 = a.b64; p.nomeArq = a.nome; p.tipoArq = a.tipo; }
    const j = await apiPub('ccCandidatar', p), lk = j.id ? BASE() + '#/candidatura/' + j.id + '.' + j.chave : '';
    try { if (lk) ls.set('rhc_cand_' + x.id, lk); } catch (er) {}
    $('#view').innerHTML = `<div class="card recibo" style="max-width:640px;margin:0 auto"><div class="ok">${ic('check')}</div><h2>${j.repetida ? 'Você já se candidatou a esta vaga' : 'Candidatura enviada!'}</h2><p>Obrigado pelo interesse em trabalhar na R Center Casa &amp; Construção. Avisaremos você pelo WhatsApp a cada etapa do processo.</p>
      ${lk ? `<div class="note" style="text-align:left"><b>Acompanhe o seu processo por este link (guarde-o):</b><br><a class="mono" href="${h(lk)}">${h(lk)}</a></div><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px"><button class="btn" id="cpL">${ic('copy')} Copiar link</button><a class="btn primary" href="${h(lk)}">Acompanhar agora</a></div>` : j.repetida && ls.get('rhc_cand_' + x.id) ? `<a class="btn primary" href="${h(ls.get('rhc_cand_' + x.id))}">Acompanhar minha candidatura</a>` : ''}
      <p><a href="vagas.html">Ver outras vagas</a></p></div>`;
    if ($('#cpL')) $('#cpL').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(lk); toast('Link copiado'); }; window.scrollTo(0, 0); }); };
}
function seoVaga(x, lista, loja) { // dados para o Google Vagas (JobPosting) e título da página
  if (!NA_VAGAS()) return; let el = document.getElementById('ldjob'); if (el) el.remove();
  const meta = (n, c) => { let m = document.querySelector(`meta[name="${n}"]`); if (!m) { m = document.createElement('meta'); m.name = n; document.head.appendChild(m); } m.content = c; };
  let can = document.querySelector('link[rel=canonical]'); if (!can) { can = document.createElement('link'); can.rel = 'canonical'; document.head.appendChild(can); }
  if (!x) { document.title = 'Trabalhe conosco · R Center Casa & Construção'; can.href = linkVaga(''); meta('description', 'Vagas de emprego na R Center Casa & Construção, home center do Grupo R Center no Parque Santa Rosa, em Fortaleza. Candidate-se pelo nosso portal.'); return; }
  const tx = s => { const d = document.createElement('div'); d.innerHTML = limparHTML(s || ''); return d.textContent.replace(/\s+/g, ' ').trim(); };
  document.title = x.titulo + ' · Vaga na R Center Casa & Construção'; can.href = linkVaga(x.id); meta('description', ('Vaga de ' + x.titulo + ' em ' + (x.cidade || 'Fortaleza') + '. ' + tx(x.descricao)).slice(0, 155));
  const UN = { 'por hora': 'HOUR', 'por dia': 'DAY', 'por semana': 'WEEK', 'por mês': 'MONTH', 'por ano': 'YEAR' }, num = v => { const n = parseFloat(String(v || '').replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(n) ? null : n; };
  const desc = ['<p><b>Sobre a vaga</b></p>' + limparHTML(x.descricao || ''), x.beneficios ? '<p><b>Benefícios</b></p>' + limparHTML(x.beneficios) : '', '<p><b>Etapas do processo</b></p><ul>' + (x.etapasProc || PROC).map((p, i) => `<li>Etapa ${i + 1}: ${h(p)}</li>`).join('') + '</ul>', x.requisitos ? '<p><b>Requisitos</b></p>' + limparHTML(x.requisitos) : ''].join('');
  const J = { '@context': 'https://schema.org/', '@type': 'JobPosting', title: x.titulo, description: desc, identifier: { '@type': 'PropertyValue', name: 'R Center Casa & Construção', value: x.id }, datePosted: String(x.publicadaEm || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
    employmentType: /aprendiz|estágio/i.test(x.contrato || '') ? 'INTERN' : /temporário/i.test(x.contrato || '') ? 'TEMPORARY' : /meio/i.test(x.jornada || '') ? 'PART_TIME' : 'FULL_TIME',
    hiringOrganization: { '@type': 'Organization', name: 'R Center Casa & Construção', sameAs: location.origin + '/vagas.html', logo: location.origin + '/logo-r.png' },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: (loja && loja.endereco || '').split(',').slice(0, 2).join(',') || 'Parque Santa Rosa', addressLocality: x.cidade || 'Fortaleza', addressRegion: 'CE', postalCode: (loja && loja.cep) || '', addressCountry: 'BR' } }, directApply: true };
  if (x.fim) J.validThrough = x.fim + 'T23:59';
  const a = num(x.salMin), b = num(x.salMax), u = UN[x.salPer || ''];
  if (a && u) J.baseSalary = { '@type': 'MonetaryAmount', currency: 'BRL', value: b && b > a ? { '@type': 'QuantitativeValue', minValue: a, maxValue: b, unitText: u } : { '@type': 'QuantitativeValue', value: a, unitText: u } };
  el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'ldjob'; el.textContent = JSON.stringify(J); document.head.appendChild(el);
}
const credCand = a => { const [id, chave] = String(a || '').split('.'); return { id, chave }; };
async function candidaturaPublica(a) {
  telaPublica('Minha candidatura', sk(2)); const k = credCand(a);
  let j; try { j = await apiPub('ccCandStatus', k); } catch (e) { $('#view').innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const EP = (j.etapasProc || PROC), pos = j.pos == null ? -1 : j.pos, n = titulo(String(j.nome).split(' ')[0]);
  const st = p => { const i = PROC.indexOf(p); return j.encerrado ? (i === 0 || (j.movs.length && PROC_DE[j.movs.map(m => m.para).filter(x => PROC_DE[x] != null).slice(-1)[0]] >= i) ? 'ok' : 'off') : i < pos ? 'ok' : i === pos ? 'now' : 'off'; };
  const quando = p => { const m = j.movs.filter(x => PROC[PROC_DE[x.para]] === p).slice(-1)[0]; return m ? new Date(m.em).toLocaleDateString('pt-BR') : p === 'Cadastro' ? new Date(j.criadoEm).toLocaleDateString('pt-BR') : ''; };
  $('#view').innerHTML = `<div style="max-width:720px"><p class="muted" style="margin-top:-8px">Olá, <b>${h(n)}</b>! Aqui você acompanha o seu processo seletivo para a vaga de <b>${h(j.vaga)}</b>.</p>
    ${j.encerrado ? `<div class="card" style="border-left:4px solid var(--muted)"><b>Processo encerrado</b><p style="margin:6px 0 0">${j.etapa === 'Desistiu' ? 'Registramos a sua desistência deste processo seletivo. Agradecemos o interesse.' : 'Agradecemos a sua participação. Neste momento, não seguiremos com a sua candidatura para esta vaga. O seu currículo permanece em nosso banco de talentos para futuras oportunidades.'}</p><p style="margin:10px 0 0"><a href="#/vagas">Ver outras vagas abertas</a></p></div>` : j.etapa === 'Contratado' ? `<div class="card" style="border-left:4px solid var(--ok)"><b>Parabéns, você foi contratado(a)!</b><p style="margin:6px 0 0">Seja bem-vindo(a) à equipe da R Center Casa &amp; Construção.</p></div>` : ''}
    ${j.adm.liberada ? `<div class="card admcall"><div><b>${ic('check')} Você foi aprovado(a)!</b><p>${j.adm.enviada ? 'Recebemos os seus dados. Você ainda pode enviar ou completar os documentos.' : 'Agora preencha os seus dados e envie os documentos para a admissão.'}</p></div><a class="btn primary" href="#/admissao/${h(a)}">${j.adm.enviada ? 'Enviar documentos' : 'Preencher dados de admissão'}</a></div>` : ''}
    ${(j.entrevistas || []).filter(e => e.data >= new Date().toLocaleDateString('sv-SE') && e.status !== 'Cancelada').map(e => `<div class="card admcall" style="border-color:var(--info);background:#eff5ff"><div><b style="color:var(--info)">${ic('cal')} ${h(e.tipo)} agendada</b><p><b>${h(fmtEnt(e))}</b><br>${e.modo === 'Online' ? 'On-line' + (e.link ? ` · <a href="${h(e.link)}" target="_blank" rel="noopener">entrar na chamada</a>` : ' · o link será enviado') : e.modo === 'Telefone' ? 'Por telefone/WhatsApp' : 'Presencial · ' + h(e.local || '')}</p></div></div>`).join('')}
    <div class="card"><h3 style="margin-top:0">Etapas do processo</h3><ol class="vtl">${EP.map((p, i) => { const s = st(p); return `<li class="${s}"><i>${s === 'ok' ? ic('check') : i + 1}</i><div><b>${h(p)}</b><span>${s === 'ok' ? 'Concluída' + (quando(p) ? ' · ' + quando(p) : '') : s === 'now' ? 'Etapa atual' + (quando(p) ? ' · desde ' + quando(p) : '') : 'Próxima etapa'}</span></div></li>`; }).join('')}</ol></div>
    ${(j.msgs || []).length ? `<div class="card" style="margin-top:14px"><h3 style="margin-top:0">Mensagens do RH</h3>${j.msgs.slice().reverse().map(m => `<div class="aviso" style="cursor:default"><small>${new Date(m.em).toLocaleString('pt-BR').slice(0, 17)}</small><p style="white-space:pre-wrap;margin:4px 0 0">${h(m.t)}</p></div>`).join('')}</div>` : ''}
    <p class="muted" style="font-size:12px">Guarde este link. Ele é pessoal: só quem tem o link vê a sua candidatura.</p></div>`;
}
const DOCS_ADM = ['Foto 3x4', 'RG (frente e verso)', 'CPF', 'CTPS digital (print da tela com os dados)', 'PIS / NIS', 'Título de eleitor', 'Comprovante de residência', 'Comprovante de escolaridade', 'Certidão de nascimento ou casamento', 'Certificado de reservista (homens)', 'CNH (se tiver)', 'Certidão de nascimento dos filhos menores de 14 anos', 'Cartão de vacinação dos filhos menores de 7 anos', 'Comprovante da conta bancária', 'Outro documento'];
const DOCS_OBRIG = ['Foto 3x4', 'RG (frente e verso)', 'CPF', 'CTPS digital (print da tela com os dados)', 'Comprovante de residência'];
async function admissaoPublica(a) {
  telaPublica('Dados para admissão', sk(3)); const k = credCand(a);
  let j; try { j = await apiPub('ccCandStatus', k); } catch (e) { $('#view').innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  if (!j.adm.liberada) { $('#view').innerHTML = `<div class="card empty">O envio de dados ainda não está liberado para esta candidatura. <a href="#/candidatura/${h(a)}">Acompanhar candidatura</a></div>`; return; }
  const P = j.pre || {}, pre = { pessoal: { nasc: P.nasc }, contato: { celular: P.telefone, email: P.email, cidade: P.cidade, bairro: P.bairro } };
  const UNI = [['camisa', 'Tamanho da camisa', ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG']], ['calca', 'Tamanho da calça'], ['calcado', 'Número do calçado'], ['vt', 'Vai usar vale-transporte?', SIM_NAO]];
  const blocos = [['pessoal', SECOES.pessoal.grupos], ['docs', SECOES.docs.grupos], ['contato', SECOES.contato.grupos], ['banco', SECOES.banco.grupos], ['contrato', [['Uniforme e transporte', UNI]]]];
  const passo2 = () => { const env = {}; (j.adm.docs || []).forEach(d => { env[d.doc] = (env[d.doc] || 0) + 1; });
    $('#view').innerHTML = `<div style="max-width:820px"><div class="steps"><span class="ok">${ic('check')} 1. Dados</span><span class="on">2. Documentos</span></div>
      <div class="card"><h3 style="margin-top:0">Envie os seus documentos</h3><p class="muted" style="margin-top:0">Pode ser foto do celular ou PDF, até 8 MB cada. Os itens com * são obrigatórios. Os arquivos vão direto para a sua pasta no Departamento Pessoal.</p>
      <div class="admdocs">${DOCS_ADM.map(d => `<div class="admdoc ${env[d] ? 'feito' : ''}"><div><b>${h(d)}${DOCS_OBRIG.includes(d) ? ' *' : ''}</b><span data-st="${h(d)}">${env[d] ? env[d] + ' arquivo(s) enviado(s)' : 'pendente'}</span></div><label class="btn sm">${ic('upload')} ${env[d] ? 'Enviar mais' : 'Enviar'}<input type="file" multiple accept="image/*,.pdf" data-doc="${h(d)}" hidden></label></div>`).join('')}</div></div>
      <div class="card" style="margin-top:14px;text-align:center"><p style="margin-top:0">Quando terminar, é só fechar esta página. O RH confere tudo e entra em contato pelo WhatsApp.</p><a class="btn" href="#/candidatura/${h(a)}">Voltar para a minha candidatura</a> <button class="btn ghost" id="corr">Corrigir meus dados</button></div></div>`;
    $('#corr').onclick = () => passo1(true);
    $$('[data-doc]').forEach(inp => inp.onchange = async () => { const d = inp.dataset.doc, st = $(`[data-st="${d}"]`), lb = inp.closest('.admdoc'); const fs = [...inp.files]; let i = 0;
      for (const f of fs) { i++; st.innerHTML = `<span class="spin"></span> enviando ${i} de ${fs.length}...`;
        try { const x = await prepararArq(f); const r = await apiPub('ccCandAdmArq', Object.assign({ doc: d, nome: x.nome, tipo: x.tipo, b64: x.b64 }, k)); j.adm.docs = r.docs; env[d] = (env[d] || 0) + 1; } catch (e) { toast(f.name + ': ' + e.message, true); } }
      st.textContent = env[d] ? env[d] + ' arquivo(s) enviado(s)' : 'pendente'; lb.classList.toggle('feito', !!env[d]); inp.value = ''; if (env[d]) toast('Documento enviado'); }); };
  const passo1 = corr => {
    $('#view').innerHTML = `<div style="max-width:820px"><div class="steps"><span class="on">1. Dados</span><span>2. Documentos</span></div>
      <p class="muted">Parabéns pela aprovação, <b>${h(titulo(String(j.nome).split(' ')[0]))}</b>! Preencha os seus dados com atenção, exatamente como estão nos seus documentos.${corr ? ' <b>Preencha só o que deseja corrigir; o que ficar em branco não será alterado.</b>' : ''}</p>
      <form id="fAdm"><div class="fsec card"><h4>Nome</h4><div class="grid2"><div class="field"><label>Nome completo</label><input class="input" id="aNome" value="${corr ? '' : h(titulo(j.nome))}" autocomplete="name"></div></div></div>
      ${blocos.map(([sec, gr]) => gr.map(([g, campos]) => `<div class="fsec card" data-sec="${sec}"><h4>${g}</h4><div class="grid${campos.length >= 4 ? 4 : campos.length}">${campos.map(x => campoHTML(sec, x, corr ? '' : ((pre[sec] || {})[x[0]] || ''))).join('')}</div></div>`).join('')).join('')}
      <div class="fsec card"><h4>Dependentes (filhos, cônjuge) · opcional</h4><div id="deps"></div><button type="button" class="btn sm" id="addD">${ic('plus')} Adicionar dependente</button></div>
      <label class="chk" style="white-space:normal;align-items:flex-start;margin:10px 0"><input type="checkbox" id="aOk" required> Declaro que as informações são verdadeiras e autorizo o seu uso pela R Center Casa &amp; Construção para a minha admissão, conforme a LGPD.</label>
      <button class="btn primary block" data-busy="Enviando..." id="aEnv">Enviar dados e seguir para os documentos</button></form>
      ${j.adm.enviada ? `<p style="text-align:center"><a href="#" id="pul">Já enviei os dados · ir para os documentos</a></p>` : ''}</div>`;
    const f = $('#fAdm');
    $$('input[data-m]', f).forEach(i => { const mk = masks[i.dataset.m]; if (mk) i.addEventListener('input', () => { i.value = mk(i.value); }); });
    const cep = $('#f_cep', f); if (cep) cep.addEventListener('input', async () => { const d = cep.value.replace(/\D/g, ''); if (d.length !== 8) return; try { const r = await (await fetch('https://viacep.com.br/ws/' + d + '/json/')).json(); if (r.erro) return; [['logradouro', r.logradouro], ['bairro', r.bairro], ['cidade', r.localidade], ['uf', r.uf]].forEach(([kk, v]) => { const i = $('#f_' + kk, f); if (i && v) i.value = v; }); $('#f_numero', f).focus(); } catch (e) {} });
    const addDep = () => { const r = document.createElement('div'); r.className = 'grid4 dep1'; r.innerHTML = `<div class="field"><label>Nome</label><input class="input" data-dk="nome"></div><div class="field"><label>Parentesco</label><select class="input" data-dk="parentesco">${['Filho(a)', 'Enteado(a)', 'Cônjuge', 'Companheiro(a)', 'Outro'].map(o => `<option>${o}</option>`).join('')}</select></div><div class="field"><label>Nascimento</label><input class="input" type="date" data-dk="nasc"></div><div class="field"><label>CPF</label><input class="input" data-dk="cpf" inputmode="numeric"></div>`; $('[data-dk="cpf"]', r).oninput = e => { e.target.value = masks.cpf(e.target.value); }; $('#deps').appendChild(r); };
    $('#addD').onclick = addDep; if ($('#pul')) $('#pul').onclick = e => { e.preventDefault(); passo2(); };
    f.onsubmit = e => { e.preventDefault(); rodar($('#aEnv'), async () => {
      const dados = { nome: $('#aNome').value.trim() }; $$('[data-sec]', f).forEach(b => { const o = dados[b.dataset.sec] = dados[b.dataset.sec] || {}; $$('[data-k]', b).forEach(i => { if (i.value.trim()) o[i.dataset.k] = i.value.trim(); }); });
      dados.deps = $$('.dep1', f).map(r => { const o = {}; $$('[data-dk]', r).forEach(i => { o[i.dataset.dk] = i.value.trim(); }); return o; }).filter(o => o.nome);
      const cpf = (dados.docs || {}).cpf; if (!corr || cpf) { if (!cpf || !cpfOk(cpf)) throw new Error('Informe um CPF válido.'); }
      if (!corr) { const falta = [['pessoal', 'nasc', 'data de nascimento'], ['pessoal', 'mae', 'nome da mãe'], ['docs', 'rg', 'RG'], ['contato', 'celular', 'celular'], ['contato', 'cep', 'CEP'], ['contato', 'logradouro', 'endereço'], ['contato', 'numero', 'número da casa']].filter(([s, kk]) => !(dados[s] || {})[kk]).map(x => x[2]); if (falta.length) throw new Error('Preencha: ' + falta.join(', ') + '.'); if (dados.nome.split(' ').length < 2) throw new Error('Informe o nome completo.'); }
      if (corr && !cpf) throw new Error('Para corrigir, informe também o seu CPF.');
      await apiPub('ccCandAdmEnviar', Object.assign({ dados }, k)); j.adm.enviada = new Date().toISOString(); toast('Dados recebidos!'); window.scrollTo(0, 0); passo2(); }); };
  };
  if (j.adm.enviada) passo2(); else passo1(false);
}

/* =========================== FICHA DO CANDIDATO E AGENDA =========================== */
const ENT_TIPOS = ['Entrevista RH', 'Entrevista com o gestor', 'Testes de seleção', 'Entrevista técnica', 'Integração', 'Outro'];
const ENT_MODOS = { 'Online': ['Google Meet, Zoom ou Teams', '#2563eb'], 'Presencial': ['Na loja ou no escritório', '#14935a'], 'Telefone': ['Ligação ou WhatsApp', '#a855f7'] };
const ENT_ST = { 'Agendada': 'b-info', 'Confirmada': 'b-ok', 'Realizada': 'b-ok', 'Faltou': 'b-bad', 'Cancelada': '' };
const CRIT = ['Comunicação', 'Experiência na função', 'Postura e apresentação', 'Disponibilidade', 'Alinhamento com a cultura'];
const todasEnt = () => { if (!S.cands && S.user) { try { const c = JSON.parse(ls.get('rhc_rec_' + String(S.user.login).toLowerCase()) || 'null'); if (c) { S.vagas = c.v; S.cands = c.c; } } catch (e) {} } return (S.cands || []).flatMap(c => (c.entrevistas || []).map(e => Object.assign({}, e, { _c: c }))); };
const fmtEnt = e => `${new Date(e.data + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}, das ${e.ini} às ${e.fim}`;
function gcalLink(e, c) {
  const z = s => s.replace(/[-:]/g, ''), d = e.data.replace(/-/g, ''), v = ((S.vagas || []).find(x => x.id === c.vaga) || {}).titulo || '';
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.tipo + ' · ' + titulo(c.nome) + (v ? ' · ' + v : '')) + '&dates=' + d + 'T' + z(e.ini) + '00/' + d + 'T' + z(e.fim) + '00&ctz=America/Fortaleza&details=' + encodeURIComponent([e.modo, e.link, 'Candidato: ' + titulo(c.nome) + ' · ' + (c.telefone || ''), e.obs].filter(Boolean).join('\n')) + '&location=' + encodeURIComponent(e.modo === 'Online' ? e.link || '' : e.local || '');
}
function msgEnt(e, c) {
  const n = titulo(String(c.nome || '').split(' ')[0]), v = ((S.vagas || []).find(x => x.id === c.vaga) || {}).titulo || 'a vaga';
  const onde = e.modo === 'Online' ? `A entrevista será on-line${e.link ? ', pelo link: ' + e.link : '. Enviaremos o link de acesso em breve.'}` : e.modo === 'Telefone' ? 'A entrevista será por telefone/WhatsApp, neste mesmo número.' : `A entrevista será presencial, no endereço: ${e.local || 'R Center Casa & Construção'}. Leve um documento com foto (RG ou CNH) e caneta.`;
  return `Olá, ${n}! Gostaríamos de convidar você para a etapa de ${e.tipo} do processo seletivo para a vaga de ${v} na R Center Casa & Construção.\n\nData: ${fmtEnt(e)}\n${onde}${e.obs ? '\n\n' + e.obs : ''}\n\nPor gentileza, confirme a sua presença respondendo esta mensagem.${linkCand(c) ? '\n\nAcompanhe o seu processo: ' + linkCand(c) : ''}\n\nAtenciosamente,\nRecursos Humanos · R Center Casa & Construção`;
}
function formEntrevista(c, e) {
  const novo = !e; e = Object.assign({ tipo: c.etapa === 'Entrevista com o gestor' ? 'Entrevista com o gestor' : 'Entrevista RH', modo: 'Online', data: hoje(), ini: '09:00', fim: '09:30', local: (S.cfg || {}).enderecoEntrevista || 'R Center Casa & Construção', entrevistadores: titulo(S.user.nome), status: 'Agendada' }, e || {});
  const m = modal(novo ? 'Agendar entrevista · ' + titulo(c.nome) : 'Entrevista · ' + titulo(c.nome), `<div class="field"><label>Modo</label><div class="modos">${Object.entries(ENT_MODOS).map(([k, [d, cor]]) => `<button type="button" class="modo ${e.modo === k ? 'on' : ''}" data-mo="${k}" style="--mc:${cor}"><b>${k}</b><span>${d}</span></button>`).join('')}</div></div>
    <div class="grid2"><div class="field"><label>Etapa</label><select class="input" id="eT">${ENT_TIPOS.map(o => `<option ${e.tipo === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div><div class="field"><label>Situação</label><select class="input" id="eS">${Object.keys(ENT_ST).map(o => `<option ${e.status === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div></div>
    <div class="grid3"><div class="field"><label>Data</label><input class="input" type="date" id="eD" value="${h(e.data)}"></div><div class="field"><label>Início</label><input class="input" type="time" id="eI" value="${h(e.ini)}"></div><div class="field"><label>Fim</label><input class="input" type="time" id="eF" value="${h(e.fim)}"></div></div>
    <div class="field" id="bOn"><label>Link da chamada</label><div style="display:flex;gap:6px"><input class="input" id="eL" value="${h(e.link)}" placeholder="https://meet.google.com/..."><a class="btn" href="https://meet.google.com/new" target="_blank" rel="noopener" title="Abre o Google Meet para gerar um link novo; depois cole aqui">${ic('plus')} Criar no Meet</a></div></div>
    <div class="field" id="bPr"><label>Local</label><input class="input" id="eLo" value="${h(e.local)}"></div>
    <div class="field"><label>Entrevistador(es)</label><input class="input" id="eE" value="${h(e.entrevistadores)}"></div>
    <div class="field"><label>Orientações ao candidato (opcional)</label><textarea class="input" id="eO" rows="2" placeholder="Ex.: chegar 10 minutos antes; usar calça e sapato fechado">${h(e.obs)}</textarea></div>
    ${novo ? `<label class="chk" style="white-space:normal"><input type="checkbox" id="eW" checked> Avisar o candidato (mensagem pronta no WhatsApp e na página de acompanhamento)</label>` : `<div><button class="btn sm danger" id="eX">${ic('trash')} Excluir entrevista</button></div>`}`, novo ? 'Agendar' : 'Salvar', async () => {
      const o = Object.assign({}, e, { modo: $('.modo.on', m).dataset.mo, tipo: $('#eT', m).value, status: $('#eS', m).value, data: $('#eD', m).value, ini: $('#eI', m).value, fim: $('#eF', m).value, link: $('#eL', m).value.trim(), local: $('#eLo', m).value.trim(), entrevistadores: $('#eE', m).value.trim(), obs: $('#eO', m).value.trim() });
      if (!o.data || !o.ini) throw new Error('Informe a data e o horário.'); if (o.fim <= o.ini) throw new Error('O horário de fim deve ser depois do início.');
      if (!o.id) { o.id = novoId(); o.criadoEm = new Date().toISOString(); o.por = S.user.nome; }
      const C = Object.assign({}, S.cands.find(y => y.id === c.id)); C.entrevistas = (C.entrevistas || []).filter(y => y.id !== o.id).concat([o]);
      (C.historico = (C.historico || []).slice()).push({ em: new Date().toISOString(), por: S.user.nome, t: (novo ? 'Entrevista agendada: ' : 'Entrevista atualizada: ') + o.tipo + ' (' + o.modo + ') em ' + br(o.data) + ' às ' + o.ini + (novo ? '' : ' · ' + o.status) });
      if (novo && /^Entrevista (RH|com o gestor)$/.test(o.tipo) && PROC_DE[C.etapa] < PROC_DE[o.tipo]) { C.etapa = o.tipo; C.historico.push({ em: new Date().toISOString(), por: S.user.nome, t: 'Etapa: ' + c.etapa + ' → ' + o.tipo }); }
      if (novo && $('#eW', m).checked) { const t = msgEnt(o, C); C.msgsCand = (C.msgsCand || []).concat([{ em: new Date().toISOString(), t: t.replace(/\n\n(Por gentileza|Acompanhe o seu processo|Atenciosamente)[\s\S]*$/, '') }]); const tel = String(C.telefone || '').replace(/\D/g, ''); if (tel) window.open('https://wa.me/55' + tel.replace(/^55(?=\d{10,11}$)/, '') + '?text=' + encodeURIComponent(t), '_blank'); }
      salvarCandBg(C); toast(novo ? 'Entrevista agendada' : 'Entrevista salva'); setTimeout(reRender, 60);
    });
  const modo = () => { const k = $('.modo.on', m).dataset.mo; $('#bOn', m).style.display = k === 'Online' ? '' : 'none'; $('#bPr', m).style.display = k === 'Presencial' ? '' : 'none'; };
  $$('.modo', m).forEach(b => b.onclick = () => { $$('.modo', m).forEach(y => y.classList.remove('on')); b.classList.add('on'); modo(); }); modo();
  $('#eI', m).onchange = () => { const [hh, mm] = $('#eI', m).value.split(':').map(Number); if (isNaN(hh)) return; const t = hh * 60 + mm + 30; $('#eF', m).value = String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  if ($('#eX', m)) $('#eX', m).onclick = () => { const C = Object.assign({}, S.cands.find(y => y.id === c.id)); C.entrevistas = (C.entrevistas || []).filter(y => y.id !== e.id); salvarCandBg(C); m.remove(); toast('Entrevista excluída'); setTimeout(reRender, 60); };
}
function verEntrevista(e, c) {
  const tel = String(c.telefone || '').replace(/\D/g, '');
  const m = modal(e.tipo + ' · ' + titulo(c.nome), `<div class="chips"><span class="badge ${ENT_ST[e.status] || ''}">${h(e.status)}</span><span class="badge" style="color:${ENT_MODOS[e.modo][1]}">${h(e.modo)}</span><span class="badge">${h(((S.vagas || []).find(x => x.id === c.vaga) || {}).titulo || '')}</span></div>
    <div class="view"><div><span>Quando</span><b>${h(fmtEnt(e))}</b></div><div><span>${e.modo === 'Online' ? 'Link' : e.modo === 'Presencial' ? 'Local' : 'Telefone'}</span><b>${e.modo === 'Online' ? (e.link ? `<a href="${h(e.link)}" target="_blank" rel="noopener">${h(e.link)}</a>` : '—') : h(e.modo === 'Presencial' ? e.local : c.telefone)}</b></div><div><span>Entrevistador(es)</span><b>${h(e.entrevistadores || '—')}</b></div></div>${e.obs ? `<p class="muted">${h(e.obs)}</p>` : ''}
    <div class="etps" style="margin:12px 0">${['Confirmada', 'Realizada', 'Faltou', 'Cancelada'].map(s => `<button type="button" class="btn sm ${e.status === s ? 'on' : ''}" data-es="${s}">${s}</button>`).join('')}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/recrutamento/candidato/${h(c.id)}">${ic('users')} Ficha do candidato</a>${e.modo === 'Online' && e.link ? `<a class="btn sm primary" href="${h(e.link)}" target="_blank" rel="noopener">${ic('camera')} Entrar na chamada</a>` : ''}<a class="btn sm" target="_blank" rel="noopener" href="${h(gcalLink(e, c))}">${ic('cal')} Google Agenda</a>${tel ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/55${tel}?text=${encodeURIComponent(msgEnt(e, c))}">${ic('chat')} Reenviar convite</a>` : ''}<button class="btn sm" id="eEd">${ic('edit')} Editar / reagendar</button></div>`, 'Fechar', async () => {});
  $$('[data-es]', m).forEach(b => b.onclick = () => { const C = Object.assign({}, S.cands.find(y => y.id === c.id)); C.entrevistas = (C.entrevistas || []).map(y => y.id === e.id ? Object.assign({}, y, { status: b.dataset.es }) : y); (C.historico = (C.historico || []).slice()).push({ em: new Date().toISOString(), por: S.user.nome, t: e.tipo + ' de ' + br(e.data) + ': ' + b.dataset.es }); salvarCandBg(C); m.remove(); toast('Entrevista: ' + b.dataset.es.toLowerCase()); setTimeout(reRender, 60); });
  $('#eEd', m).onclick = () => { m.remove(); formEntrevista(c, e); };
}
function abrirFicha(c) { if (c) location.hash = '#/recrutamento/candidato/' + c.id; }
async function pgFichaCand(id) {
  const v = $('#view'); if (!S.vagas) v.innerHTML = sk(3);
  try { await tudo(); await carregarRec(); } catch (e) { return erroV(e); }
  const c = (S.cands || []).find(y => y.id === id); if (!c) { v.innerHTML = '<div class="card empty">Candidato não encontrado. <a href="#/recrutamento/candidatos">Voltar</a></div>'; return; }
  const x = (S.vagas || []).find(y => y.id === c.vaga) || {}, ed = pode('recrutamento', 2), tel = String(c.telefone || '').replace(/\D/g, ''), E = (c.entrevistas || []).slice().sort((a, b) => (b.data + b.ini).localeCompare(a.data + a.ini));
  const L = (S.cands || []).filter(y => y.vaga === c.vaga), i = L.findIndex(y => y.id === c.id), ab = ls.get('rhc_fab') || 'perfil';
  acoes(`<a class="btn ghost" href="#/recrutamento/vaga/${h(c.vaga)}">${ic('back')} Vaga</a>${L.length > 1 ? `<span class="muted" style="font-size:13px">${i + 1}/${L.length}</span><a class="btn ghost sm" href="#/recrutamento/candidato/${h(L[(i - 1 + L.length) % L.length].id)}">${ic('left')}</a><a class="btn ghost sm" href="#/recrutamento/candidato/${h(L[(i + 1) % L.length].id)}">${ic('right')}</a>` : ''}${ed ? `<button class="btn primary" id="agE">${ic('cal')} Marcar entrevista</button>` : ''}`);
  if ($('#agE')) $('#agE').onclick = () => formEntrevista(c);
  const pr = PROC_DE[c.etapa], P = x.etapasProc || PROC, aval = c.avaliacoes || [], media = aval.length ? (aval.reduce((s, a) => s + CRIT.reduce((t, k) => t + (+a.notas[k] || 0), 0) / CRIT.length, 0) / aval.length).toFixed(1) : '';
  v.innerHTML = `<div class="ficha"><div class="fl">
    <div class="card fhead">${avt(c.nome, 'cand:' + c.id)}<div class="fh"><h2>${h(titulo(c.nome))}</h2><div class="fmeta">${c.email ? `<a href="mailto:${h(c.email)}">${ic('chat')} ${h(c.email)}</a>` : ''}${tel ? `<a target="_blank" rel="noopener" href="https://wa.me/55${tel}">${ic('chat')} ${h(c.telefone)}</a>` : ''}${c.nasc ? `<span>${idade(c.nasc)} anos</span>` : ''}${c.cidade ? `<span>${ic('pin')} ${h([c.cidade, c.bairro].filter(Boolean).join(' · '))}</span>` : ''}</div>
      <div class="fmeta"><span>${ic('shield')} LGPD: ${c.origem === 'Portal de vagas' ? 'aceito em ' + new Date(c.criadoEm).toLocaleDateString('pt-BR') : 'cadastro interno'}</span>${media ? `<span class="badge b-acc">nota ${media} / 5</span>` : ''}${c.admEnviadaEm ? `<span class="badge b-ok">pré-admissão enviada · ${(c.admDocs || []).length} doc.</span>` : ''}</div></div>${ed ? `<button class="btn ghost sm" id="fEd" title="Editar">${ic('edit')}</button>` : ''}</div>
    <div class="tabs2">${[['perfil', 'Perfil'], ['cv', 'Currículo'], ['entrevistas', 'Entrevistas', E.length], ['avaliacao', 'Avaliação', aval.length], ['comunicacoes', 'Comunicações', (c.msgsCand || []).length], ['atividade', 'Atividade']].map(([k, t, n]) => `<button class="${ab === k ? 'on' : ''}" data-ab="${k}">${t}${n ? ` <em>${n}</em>` : ''}</button>`).join('')}</div><div id="fab"></div></div>
    <div class="fr"><div class="card"><div class="card-h">${ic('folder')}<h3>Candidatura</h3></div>
      <div><span class="badge ${VAGA_ST[x.status] || ''}">${h(x.status || '')}</span> <b>${h(x.titulo || '—')}</b></div><div class="muted" style="font-size:13px;margin:6px 0">Registro: ${new Date(c.criadoEm).toLocaleDateString('pt-BR')} · Fonte: ${h(c.origem || '—')}</div>
      <div style="font-size:13.5px">Fase: <b style="color:${ETAPA_COR[c.etapa]}">${h(c.etapa)}</b>${c.motivo ? ` · <span class="muted">${h(c.motivo)}</span>` : ''}</div>
      <div class="fbar">${P.map(p => `<i class="${pr != null && PROC.indexOf(p) <= pr ? 'ok' : ''} ${['Reprovado', 'Desistiu'].includes(c.etapa) ? 'x' : ''}" title="${h(p)}"></i>`).join('')}</div>
      ${ed ? `<div style="display:flex;gap:6px;margin-top:10px"><button class="btn sm danger" id="fRp">${ic('bad')} Reprovar</button><select class="input" id="fEt" style="flex:1">${ETAPAS.map(e => `<option ${c.etapa === e ? 'selected' : ''}>${e}</option>`).join('')}</select></div>` : ''}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${c.chave ? `<button class="btn sm" id="cl">${ic('copy')} Link do candidato</button>` : ''}${c.chave && c.etapa === 'Pré-admissão' ? `<button class="btn sm" id="cla">${ic('copy')} Link pré-admissão</button>` : ''}${ed ? `<button class="btn sm" id="cav">${ic('bell')} Avisar</button>` : ''}${c.colab ? `<a class="btn sm" href="#/colaborador/${h(c.colab)}">${ic('users')} Cadastro no DP</a>` : ''}</div></div>
      ${E.filter(e => e.data >= hoje() && !['Cancelada', 'Realizada', 'Faltou'].includes(e.status)).slice(-1).map(e => `<div class="card prox" data-ent="${h(e.id)}"><small>Próxima entrevista</small><b>${h(e.tipo)} · ${h(e.modo)}</b><span>${h(fmtEnt(e))}</span></div>`).join('')}
      <div class="card"><div class="card-h">${ic('note')}<h3>Notas</h3><span class="spacer"></span><span class="badge">${(c.notas || []).length}</span></div>${ed ? `<textarea class="input" id="nT" rows="2" placeholder="Escreva uma nota interna..."></textarea><button class="btn sm block" id="nA" style="margin:6px 0 10px">${ic('plus')} Adicionar nota</button>` : ''}
      ${(c.notas || []).slice().reverse().map(n => `<div class="nota ${n.gestor ? 'ng' : ''}"><b>${h(titulo(n.por || ''))}${n.gestor ? ' · parecer do gestor' : ''}</b><small>${new Date(n.em).toLocaleString('pt-BR').slice(0, 17)}</small><p>${h(n.t)}</p></div>`).join('') || '<div class="vz">Sem notas.</div>'}</div></div></div>`;
  const aba = k => { ls.set('rhc_fab', k); $$('.tabs2 button').forEach(b => b.classList.toggle('on', b.dataset.ab === k)); const el = $('#fab');
    if (k === 'perfil') { el.innerHTML = `<div class="card"><h3 style="margin-top:0">Dados de base</h3><div class="view">${[['Nome', titulo(c.nome)], ['Data de nascimento', c.nasc ? br(c.nasc) : ''], ['Telefone', c.telefone], ['E-mail', c.email], ['Cidade', c.cidade], ['Bairro', c.bairro], ['Fonte', c.origem], ['Inscrição', new Date(c.criadoEm).toLocaleString('pt-BR').slice(0, 17)]].map(([t, v]) => `<div><span>${t}</span><b>${h(v || '—')}</b></div>`).join('')}</div>
      ${c.experiencia ? `<h3>Experiência</h3><p style="white-space:pre-wrap">${h(c.experiencia)}</p>` : ''}${(x.perguntas || []).length ? `<h3>Perguntas da vaga</h3>${x.perguntas.map((p, j) => `<div class="qa"><span>${h(p)}</span><b>${h((c.respostas || [])[j] || '—')}</b></div>`).join('')}` : ''}
      <h3>Pré-admissão</h3>${c.admEnviadaEm ? `<p>Dados enviados em ${new Date(c.admEnviadaEm).toLocaleString('pt-BR').slice(0, 17)}. Documentos: ${(c.admDocs || []).map(d => h(d.doc)).join(', ') || 'nenhum ainda'}.</p><a class="btn sm" href="#/colaborador/${h(c.colab)}">${ic('folder')} Ver cadastro e pasta de documentos</a>` : `<p class="muted">${c.etapa === 'Pré-admissão' ? 'Aguardando o candidato preencher os dados e enviar os documentos.' : 'Liberada quando o candidato for para a etapa “Pré-admissão”.'}</p>`}</div>`; return; }
    if (k === 'cv') { if (!c.cv) { el.innerHTML = '<div class="card empty">Este candidato não enviou currículo.</div>'; return; } el.innerHTML = `<div class="card">${sk(2)}</div>`;
      api('ccCandCv', { id: c.id }).then(j => { const bin = atob(j.b64), u8 = new Uint8Array(bin.length); for (let q = 0; q < bin.length; q++) u8[q] = bin.charCodeAt(q); const url = URL.createObjectURL(new Blob([u8], { type: j.arquivo.tipo }));
        el.innerHTML = `<div class="card"><div class="card-h">${ic('file')}<h3>${h(j.arquivo.nome)}</h3><span class="spacer"></span><a class="btn sm" href="${url}" download="${h(j.arquivo.nome)}">${ic('down')} Baixar</a></div>${/pdf/.test(j.arquivo.tipo) ? `<iframe class="cvf" src="${url}"></iframe>` : /^image/.test(j.arquivo.tipo) ? `<img src="${url}" style="max-width:100%;border-radius:10px">` : '<div class="vz">Pré-visualização indisponível para este formato. Use “Baixar”.</div>'}</div>`; }).catch(e => { el.innerHTML = `<div class="card empty">${h(e.message)}</div>`; }); return; }
    if (k === 'entrevistas') { el.innerHTML = `<div class="card"><div class="card-h">${ic('cal')}<h3>Entrevistas</h3><span class="spacer"></span>${ed ? `<button class="btn sm primary" id="agE2">${ic('plus')} Marcar entrevista</button>` : ''}</div>${E.length ? E.map(e => `<div class="ent" data-ent="${h(e.id)}" style="--mc:${ENT_MODOS[e.modo][1]}"><div class="ed"><b>${new Date(e.data + 'T12:00').getDate()}</b><span>${new Date(e.data + 'T12:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div><div class="et"><b>${h(e.tipo)}</b><span>${e.ini}–${e.fim} · ${h(e.modo)} · ${h(e.entrevistadores || '')}</span></div><span class="badge ${ENT_ST[e.status] || ''}">${h(e.status)}</span></div>`).join('') : '<div class="vz">Nenhuma entrevista marcada.</div>'}</div>`; if ($('#agE2')) $('#agE2').onclick = () => formEntrevista(c); $$('[data-ent]', el).forEach(d => d.onclick = () => verEntrevista(E.find(e => e.id === d.dataset.ent), c)); return; }
    if (k === 'avaliacao') { el.innerHTML = `<div class="card"><div class="card-h">${ic('check')}<h3>Avaliação (scorecard)</h3><span class="spacer"></span>${ed ? `<button class="btn sm primary" id="avN">${ic('plus')} Avaliar</button>` : ''}</div>${aval.length ? aval.slice().reverse().map(a => `<div class="aval"><div><b>${h(titulo(a.por))}</b> · ${h(a.etapa || '')} · <small>${new Date(a.em).toLocaleDateString('pt-BR')}</small> <span class="badge ${a.rec === 'Recomendo' ? 'b-ok' : a.rec === 'Não recomendo' ? 'b-bad' : 'b-warn'}">${h(a.rec)}</span></div><div class="crit">${CRIT.map(k2 => `<span>${h(k2)} <b>${'★'.repeat(+a.notas[k2] || 0)}${'☆'.repeat(5 - (+a.notas[k2] || 0))}</b></span>`).join('')}</div>${a.parecer ? `<p>${h(a.parecer)}</p>` : ''}</div>`).join('') : '<div class="vz">Nenhuma avaliação ainda.</div>'}</div>`;
      if ($('#avN')) $('#avN').onclick = () => { const mm = modal('Avaliar ' + titulo(c.nome), `${CRIT.map(k2 => `<div class="field"><label>${k2}</label><div class="stars" data-cr="${k2}">${[1, 2, 3, 4, 5].map(s => `<button type="button" data-s="${s}">★</button>`).join('')}</div></div>`).join('')}<div class="field"><label>Recomendação</label><select class="input" id="aR"><option>Recomendo</option><option>Recomendo com ressalvas</option><option>Não recomendo</option></select></div><div class="field"><label>Parecer</label><textarea class="input" id="aP" rows="3"></textarea></div>`, 'Salvar avaliação', async () => {
          const notas = {}; $$('.stars', mm).forEach(s => { notas[s.dataset.cr] = +(s.dataset.v || 0); }); if (Object.values(notas).some(n => !n)) throw new Error('Dê uma nota de 1 a 5 em todos os critérios.');
          const C = Object.assign({}, S.cands.find(y => y.id === c.id)); C.avaliacoes = (C.avaliacoes || []).concat([{ em: new Date().toISOString(), por: S.user.nome, etapa: c.etapa, notas, rec: $('#aR', mm).value, parecer: $('#aP', mm).value.trim() }]); salvarCandBg(C); toast('Avaliação salva'); setTimeout(reRender, 60); });
        $$('.stars', mm).forEach(s => $$('button', s).forEach(b => b.onclick = () => { s.dataset.v = b.dataset.s; $$('button', s).forEach(y => y.classList.toggle('on', +y.dataset.s <= +b.dataset.s)); })); }; return; }
    if (k === 'comunicacoes') { el.innerHTML = `<div class="card"><div class="card-h">${ic('chat')}<h3>Mensagens ao candidato</h3><span class="spacer"></span>${ed ? `<button class="btn sm" id="cav2">${ic('plus')} Nova mensagem</button>` : ''}</div><div class="muted" style="font-size:12.5px;margin-bottom:8px">Estas mensagens aparecem na página de acompanhamento do candidato.</div>${(c.msgsCand || []).slice().reverse().map(n => `<div class="aviso" style="cursor:default"><small>${new Date(n.em).toLocaleString('pt-BR').slice(0, 17)}</small><p style="white-space:pre-wrap;margin:4px 0 0">${h(n.t)}</p></div>`).join('') || '<div class="vz">Nenhuma mensagem enviada.</div>'}</div>`; if ($('#cav2')) $('#cav2').onclick = () => avisarCand(c, c.etapa); return; }
    el.innerHTML = `<div class="card"><div class="thread">${(c.historico || []).slice().reverse().map(n => `<div class="msg"><div style="background:#f3f5fa"><b>${h(titulo(n.por || 'Sistema'))}</b><small>${new Date(n.em).toLocaleString('pt-BR').slice(0, 17)}</small><p>${h(n.t)}</p></div></div>`).join('')}</div></div>`;
  };
  $$('.tabs2 button').forEach(b => b.onclick = () => aba(b.dataset.ab)); aba(ab);
  $$('.prox').forEach(d => d.onclick = () => verEntrevista(E.find(e => e.id === d.dataset.ent), c));
  if ($('#fEd')) $('#fEd').onclick = () => formCand(c);
  if ($('#fRp')) $('#fRp').onclick = () => moverCand(c, 'Reprovado');
  if ($('#fEt')) $('#fEt').onchange = e => moverCand(c, e.target.value);
  if ($('#cl')) $('#cl').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkCand(c)); toast('Link de acompanhamento copiado'); };
  if ($('#cla')) $('#cla').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(linkAdm(c)); toast('Link da pré-admissão copiado'); };
  if ($('#cav')) $('#cav').onclick = () => avisarCand(c, c.etapa);
  if ($('#nA')) $('#nA').onclick = () => { const t = $('#nT').value.trim(); if (!t) return; const C = Object.assign({}, c, { notas: (c.notas || []).concat([{ em: new Date().toISOString(), por: S.user.nome, t }]) }); salvarCandBg(C); toast('Nota adicionada'); setTimeout(reRender, 60); };
}
let AG_INI = null;
async function pgAgenda() {
  const v = $('#view'); if (!S.vagas) v.innerHTML = sk(3);
  try { await tudo(); await carregarRec(); } catch (e) { return erroV(e); }
  const segunda = d => { const x = pD(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toLocaleDateString('sv-SE'); };
  AG_INI = AG_INI || segunda(hoje()); const f = JSON.parse(ls.get('rhc_agf') || '{"modo":"","ver":"semana"}');
  acoes(`<button class="btn primary" id="agN">${ic('plus')} Marcar entrevista</button>`);
  $('#agN').onclick = () => { const L = (S.cands || []).filter(c => !['Reprovado', 'Desistiu', 'Contratado'].includes(c.etapa)).sort((a, b) => a.nome.localeCompare(b.nome)); const m = modal('Marcar entrevista', `<div class="field"><label>Candidato</label><select class="input" id="sc">${L.map(c => `<option value="${h(c.id)}">${h(titulo(c.nome))} · ${h(((S.vagas || []).find(x => x.id === c.vaga) || {}).titulo || '')}</option>`).join('')}</select></div>`, 'Continuar', async () => { const c = S.cands.find(y => y.id === $('#sc', m).value); if (c) setTimeout(() => formEntrevista(c), 0); }); };
  const A = todasEnt().filter(e => (!f.modo || e.modo === f.modo) && e.status !== 'Cancelada'), dias = Array.from({ length: 7 }, (_, i) => addD(AG_INI, i)), hj = hoje();
  const card = e => `<div class="agc" data-ent="${h(e.id)}" data-cd="${h(e._c.id)}" style="--mc:${ENT_MODOS[e.modo][1]}"><b>${e.ini} · ${h(titulo(e._c.nome).split(' ').slice(0, 2).join(' '))}</b><span>${h(e.tipo)} · ${h(e.modo)}</span>${e.status !== 'Agendada' ? `<em class="badge ${ENT_ST[e.status]}">${h(e.status)}</em>` : ''}</div>`;
  const prox = todasEnt().filter(e => e.data >= hj && ['Agendada', 'Confirmada'].includes(e.status)).sort((a, b) => (a.data + a.ini).localeCompare(b.data + b.ini));
  v.innerHTML = `<div class="kpis"><div class="kpi"><div class="ic">${ic('cal')}</div><div><b>${prox.filter(e => e.data === hj).length}</b><span>entrevistas hoje</span></div></div><div class="kpi"><div class="ic">${ic('clock')}</div><div><b>${prox.length}</b><span>agendadas a partir de hoje</span></div></div><div class="kpi"><div class="ic">${ic('camera')}</div><div><b>${prox.filter(e => e.modo === 'Online').length}</b><span>on-line</span></div></div><div class="kpi o"><div class="ic">${ic('pin')}</div><div><b>${prox.filter(e => e.modo === 'Presencial').length}</b><span>presenciais</span></div></div></div>
    <div class="toolbar"><div class="mesnav"><button class="btn ghost sm" id="agP">${ic('left')}</button><b>${br(dias[0])} a ${br(dias[6])}</b><button class="btn ghost sm" id="agX">${ic('right')}</button></div><button class="btn sm" id="agH">Hoje</button><span class="spacer"></span><select class="input" id="agM" style="max-width:200px"><option value="">Todos os modos</option>${Object.keys(ENT_MODOS).map(k => `<option ${f.modo === k ? 'selected' : ''}>${k}</option>`).join('')}</select><div class="seg3" id="agV">${[['semana', 'Semana'], ['lista', 'Lista']].map(([k, t]) => `<button type="button" class="${f.ver === k ? 'on n2' : ''}" data-v="${k}">${t}</button>`).join('')}</div></div>
    ${f.ver === 'lista' ? `<div class="card">${prox.filter(e => !f.modo || e.modo === f.modo).length ? prox.filter(e => !f.modo || e.modo === f.modo).map(e => `<div class="ent" data-ent="${h(e.id)}" data-cd="${h(e._c.id)}" style="--mc:${ENT_MODOS[e.modo][1]}"><div class="ed"><b>${new Date(e.data + 'T12:00').getDate()}</b><span>${new Date(e.data + 'T12:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div><div class="et"><b>${h(titulo(e._c.nome))} · ${h(e.tipo)}</b><span>${e.ini}–${e.fim} · ${h(e.modo)} · ${h(((S.vagas || []).find(x => x.id === e._c.vaga) || {}).titulo || '')}</span></div><span class="badge ${ENT_ST[e.status]}">${h(e.status)}</span></div>`).join('') : '<div class="vz">Nenhuma entrevista agendada.</div>'}</div>`
    : `<div class="agw">${dias.map(d => { const L = A.filter(e => e.data === d).sort((a, b) => a.ini.localeCompare(b.ini)); return `<div class="agd ${d === hj ? 'hj' : ''}"><div class="agh"><span>${DIAS_SEM[dow(d)].slice(0, 3)}</span><b>${+d.slice(8)}</b></div>${L.map(card).join('') || '<div class="kz">—</div>'}</div>`; }).join('')}</div>`}
    <div class="muted" style="font-size:12px;margin-top:10px">${Object.entries(ENT_MODOS).map(([k, [, c]]) => `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:14px"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i>${k}</span>`).join('')}</div>`;
  $('#agP').onclick = () => { AG_INI = addD(AG_INI, -7); pgAgenda(); }; $('#agX').onclick = () => { AG_INI = addD(AG_INI, 7); pgAgenda(); }; $('#agH').onclick = () => { AG_INI = segunda(hoje()); pgAgenda(); };
  $('#agM').onchange = e => { f.modo = e.target.value; ls.set('rhc_agf', JSON.stringify(f)); pgAgenda(); };
  $$('#agV button').forEach(b => b.onclick = () => { f.ver = b.dataset.v; ls.set('rhc_agf', JSON.stringify(f)); pgAgenda(); });
  $$('[data-ent]', v).forEach(d => d.onclick = () => { const c = S.cands.find(y => y.id === d.dataset.cd); verEntrevista((c.entrevistas || []).find(e => e.id === d.dataset.ent), c); });
}

/* =========================== LÍDERES, SOLICITAÇÕES E FÉRIAS LANÇADAS =========================== */
const meusSetores = () => (((S.cfg || {}).lideres || {})[String(S.user.login).toLowerCase()] || []);
const ehLider = () => meusSetores().length > 0;
const doMeuSetor = c => { const M = meusSetores().map(norm); return !M.length || M.includes(norm(ct(c).setor)); };
const visAus = c => S.user.perfil !== 'GERENCIA' || doMeuSetor(c);
const SOL_ST = { 'Pendente': 'b-warn', 'Aprovada': 'b-ok', 'Recusada': 'b-bad', 'Cancelada': '' };
function formSolic(tipo, x) {
  x = Object.assign({ k: 'solic', tipo, status: 'Pendente', ini: '', dias: 30, abono: 0, sub: 'Folga compensatória' }, x || {});
  const L = ativos(S.colabs || []).filter(visAus).sort((a, b) => a.nome.localeCompare(b.nome)), fe = x.tipo === 'Férias';
  const m = modal(fe ? 'Solicitar férias' : 'Solicitar ausência / folga', `<div class="field"><label>Colaborador</label><select class="input" id="sC"><option value="">Escolha o colaborador</option>${L.map(c => `<option value="${h(c.id)}" ${x.colab === c.id ? 'selected' : ''}>${h(titulo(c.nome))} · ${h(titulo(ct(c).setor || ''))}</option>`).join('')}</select></div>
    ${fe ? `<div class="grid3"><div class="field"><label>Início das férias</label><input class="input" type="date" id="sI" value="${h(x.ini)}"></div><div class="field"><label>Dias de gozo</label><input class="input" type="number" min="5" max="30" id="sD" value="${h(x.dias)}"></div><div class="field"><label>Abono (dias vendidos)</label><input class="input" type="number" min="0" max="10" id="sA" value="${h(x.abono || 0)}"></div></div><label class="chk"><input type="checkbox" id="s13" ${x.adiant13 ? 'checked' : ''}> Adiantar a 1ª parcela do 13º salário</label>`
    : `<div class="field"><label>Tipo</label><select class="input" id="sT">${TIPOS_AUS.map(([t]) => `<option ${x.sub === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="grid2"><div class="field"><label>De</label><input class="input" type="date" id="sI" value="${h(x.ini)}"></div><div class="field"><label>Até</label><input class="input" type="date" id="sF" value="${h(x.fim || x.ini)}"></div></div>`}
    <div class="field" style="margin-top:8px"><label>Justificativa / observação</label><textarea class="input" id="sO" rows="2">${h(x.obs)}</textarea></div>
    <div class="muted" id="sInfo" style="font-size:12.5px">A solicitação vai para aprovação do Departamento Pessoal. Você recebe a resposta nas notificações.</div>`, 'Enviar para aprovação', async () => {
      const o = Object.assign({}, x, { colab: $('#sC', m).value, ini: $('#sI', m).value, obs: $('#sO', m).value.trim() });
      if (!o.colab) throw new Error('Escolha o colaborador.'); if (!o.ini) throw new Error('Informe a data de início.');
      if (fe) { o.dias = +$('#sD', m).value || 0; o.abono = +$('#sA', m).value || 0; o.adiant13 = $('#s13', m).checked; o.fim = addD(o.ini, o.dias - 1); if (o.dias < 5 || o.dias > 30) throw new Error('As férias devem ter de 5 a 30 dias (art. 134 da CLT).'); if (o.abono > 10) throw new Error('O abono é de no máximo 10 dias.'); }
      else { o.sub = $('#sT', m).value; o.fim = $('#sF', m).value || o.ini; if (o.fim < o.ini) throw new Error('A data final é antes da inicial.'); o.dias = nDias(o.ini, o.fim); }
      o.titulo = o.tipo + ': ' + titulo(cBy(o.colab).nome); await salvarItem(o); toast('Solicitação enviada para aprovação'); setTimeout(route, 60);
    });
  const info = () => { if (!fe) return; const ini = $('#sI', m).value, d = +$('#sD', m).value || 0; if (!ini) return; $('#sInfo', m).innerHTML = `${br(ini)} a ${br(addD(ini, d - 1))} · retorno em <b>${br(addD(ini, d))}</b>${diasAte(ini) < 30 ? '<br><b style="color:var(--warn)">Atenção: o aviso de férias deve ser dado com 30 dias de antecedência (art. 135 da CLT).</b>' : ''}<br>A solicitação vai para aprovação do Departamento Pessoal.`; };
  if (fe) ['#sI', '#sD'].forEach(s => $(s, m).addEventListener('change', info));
}
function analisarSolic(x) {
  const c = cBy(x.colab), dp = pode('ausencias', 2), meu = x.dono === String(S.user.login).toLowerCase();
  const m = modal(x.tipo + ' · ' + titulo(c.nome), `<div class="chips"><span class="badge ${SOL_ST[x.status] || ''}">${h(x.status)}</span><span class="badge">${h(x.tipo === 'Férias' ? 'Férias' : x.sub)}</span><span class="badge">${h(titulo(ct(c).setor || ''))}</span></div>
    <div class="view"><div><span>Período</span><b>${br(x.ini)}${x.fim && x.fim !== x.ini ? ' a ' + br(x.fim) : ''}</b></div><div><span>Dias</span><b>${x.dias || 1}${x.abono ? ' + ' + x.abono + ' de abono' : ''}</b></div><div><span>Solicitado por</span><b>${h(titulo(x.donoNome || ''))}</b></div><div><span>Em</span><b>${new Date(x.criadoEm).toLocaleString('pt-BR').slice(0, 17)}</b></div></div>
    ${x.obs ? `<div class="aviso" style="cursor:default"><b>Justificativa</b><p>${h(x.obs)}</p></div>` : ''}
    ${x.decisao ? `<div class="aviso" style="cursor:default"><b>${x.status === 'Aprovada' ? 'Aprovada' : 'Recusada'} por ${h(titulo(x.decisao.por))}</b><small> · ${new Date(x.decisao.em).toLocaleString('pt-BR').slice(0, 17)}</small>${x.decisao.obs ? `<p>${h(x.decisao.obs)}</p>` : ''}</div>` : ''}
    ${dp && x.status === 'Pendente' ? `<div class="field"><label>Observação da análise (opcional; obrigatória para recusar)</label><textarea class="input" id="dO" rows="2"></textarea></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="dAp">${ic('check')} Aprovar e lançar</button><button class="btn danger" id="dRe">${ic('bad')} Recusar</button></div>` : ''}
    ${meu && x.status === 'Pendente' ? `<div style="margin-top:12px"><button class="btn sm danger" id="dCa">${ic('trash')} Cancelar solicitação</button></div>` : ''}`, 'Fechar', async () => {});
  const decidir = (st, extra) => salvarItem(Object.assign({}, x, { status: st, decisao: { por: S.user.nome, em: new Date().toISOString(), obs: ($('#dO', m) || {}).value ? $('#dO', m).value.trim() : '' } }, extra || {}));
  if ($('#dRe', m)) $('#dRe', m).onclick = () => { if (!$('#dO', m).value.trim()) return toast('Escreva o motivo da recusa.', true); decidir('Recusada'); m.remove(); toast('Solicitação recusada'); setTimeout(route, 60); };
  if ($('#dAp', m)) $('#dAp', m).onclick = () => { const obs = $('#dO', m).value.trim(); m.remove(); const cb = r => { salvarItem(Object.assign({}, x, { status: 'Aprovada', reg: r.id, decisao: { por: S.user.nome, em: new Date().toISOString(), obs } })); toast('Solicitação aprovada e lançada'); };
    if (x.tipo === 'Férias') formFerias(null, { colab: x.colab, ini: x.ini, dias: x.dias, abono: x.abono || 0, adiant13: x.adiant13, obs: x.obs }, cb); else formAus(null, { colab: x.colab, sub: x.sub, ini: x.ini, fim: x.fim, obs: x.obs }, cb); };
  if ($('#dCa', m)) $('#dCa', m).onclick = () => { m.remove(); excluirItem(x.id); toast('Solicitação cancelada'); setTimeout(route, 60); };
}
async function pgSolicAus() {
  const v = $('#view'); v.innerHTML = sk(3); try { await tudo(); } catch (e) { return erroV(e); }
  const dp = pode('ausencias', 2), f = { st: 'Pendente' };
  acoes(`<button class="btn" id="nSA">${ic('plus')} Solicitar ausência / folga</button><button class="btn primary" id="nSF">${ic('plane')} Solicitar férias</button>`);
  $('#nSF').onclick = () => formSolic('Férias'); $('#nSA').onclick = () => formSolic('Ausência');
  const L = itens('solic'), n = s => L.filter(x => x.status === s).length;
  v.innerHTML = `${!dp && S.user.perfil === 'GERENCIA' && !ehLider() ? `<div class="note" style="margin-bottom:12px">${ic('alert')} Seu acesso ainda não está marcado como líder de um setor. Peça ao RH para marcar em Configurações › Usuários e acessos.</div>` : ''}
    <div class="chips">${Object.keys(SOL_ST).map(s => `<button class="badge ${SOL_ST[s]} ${f.st === s ? 'on' : ''}" data-fs="${s}" style="font-size:12.5px;padding:6px 11px;cursor:pointer">${s}: <b>${n(s)}</b></button>`).join('')}<button class="badge" data-fs="" style="font-size:12.5px;padding:6px 11px;cursor:pointer">Todas: <b>${L.length}</b></button></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Pedido</th><th>Período</th><th>Dias</th><th>Solicitado por</th><th>Situação</th><th></th></tr></thead><tbody id="tb"></tbody></table></div></div>
    <div class="muted" style="font-size:12px;margin-top:8px">${dp ? 'Ao aprovar, o sistema abre o lançamento já preenchido para você conferir o período aquisitivo e os prazos da CLT antes de salvar.' : 'As solicitações vão para aprovação do Departamento Pessoal (Aleff ou Jaiane). Pendentes podem ser canceladas.'}</div>`;
  const draw = () => { const R = L.filter(x => !f.st || x.status === f.st).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
    $('#tb').innerHTML = R.length ? R.map(x => `<tr class="click" data-s="${h(x.id)}"><td>${linkC(cBy(x.colab))}</td><td><b>${h(x.tipo === 'Férias' ? 'Férias' : x.sub)}</b>${x.obs ? `<div class="muted" style="font-size:12px;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h(x.obs)}</div>` : ''}</td><td>${br(x.ini)}${x.fim && x.fim !== x.ini ? ' a ' + br(x.fim) : ''}</td><td>${x.dias || 1}${x.abono ? ' + ' + x.abono : ''}</td><td>${h(titulo(x.donoNome || ''))}<div class="muted" style="font-size:12px">${new Date(x.criadoEm).toLocaleDateString('pt-BR')}</div></td><td><span class="badge ${SOL_ST[x.status] || ''}">${h(x.status)}</span></td><td>${dp && x.status === 'Pendente' ? `<button class="btn sm primary">Analisar</button>` : ic('right')}</td></tr>`).join('') : '<tr><td colspan="7" class="empty">Nenhuma solicitação.</td></tr>';
    $$('#tb tr[data-s]').forEach(tr => tr.onclick = e => { if (e.target.closest('a')) return; analisarSolic(L.find(x => x.id === tr.dataset.s)); });
    $$('[data-fs]').forEach(b => b.classList.toggle('on', b.dataset.fs === f.st)); };
  $$('[data-fs]').forEach(b => b.onclick = () => { f.st = b.dataset.fs; draw(); }); draw();
}
let FL_ANO = null;
async function pgFeriasLancadas() {
  const v = $('#view'); v.innerHTML = sk(4); try { await tudo(); } catch (e) { return erroV(e); }
  const hj = hoje(); FL_ANO = FL_ANO || +hj.slice(0, 4); const ano = FL_ANO, a0 = ano + '-01-01', a1 = ano + '-12-31', nd = nDias(a0, a1), dp = pode('ausencias', 2);
  const f = JSON.parse(ls.get('rhc_fl') || '{"s":"","st":""}');
  const stF = r => fimReg(r) < hj ? 'Concluída' : iniReg(r) > hj ? 'Programada' : 'Em gozo', COR = { 'Em gozo': '#ff6a13', 'Programada': '#2563eb', 'Concluída': '#94a3b8' };
  const ALL = (S.regs || []).filter(r => r.tipo === 'ferias' && !r.historico && r.ini && sobrepoe(iniReg(r), fimReg(r), a0, a1) && visAus(cBy(r.colab)));
  const setores = [...new Set(ALL.map(r => ct(cBy(r.colab)).setor).filter(Boolean))].sort();
  acoes(`<div class="mesnav"><button class="btn ghost sm" id="yP">${ic('left')}</button><b>${ano}</b><button class="btn ghost sm" id="yN">${ic('right')}</button></div><button class="btn" id="pr">${ic('print')} Imprimir</button>${dp ? `<button class="btn primary" id="nF">${ic('plane')} Programar férias</button>` : `<button class="btn primary" id="nF">${ic('plane')} Solicitar férias</button>`}`);
  $('#yP').onclick = () => { FL_ANO--; pgFeriasLancadas(); }; $('#yN').onclick = () => { FL_ANO++; pgFeriasLancadas(); }; $('#pr').onclick = () => window.print(); $('#nF').onclick = () => dp ? formFerias(null, {}) : formSolic('Férias');
  const pend = itens('solic').filter(x => x.tipo === 'Férias' && x.status === 'Pendente' && visAus(cBy(x.colab)) && x.ini <= a1 && x.fim >= a0);
  v.innerHTML = `<div class="kpis"><div class="kpi o"><div class="ic">${ic('plane')}</div><div><b>${ALL.filter(r => stF(r) === 'Em gozo').length}</b><span>de férias agora</span></div></div><div class="kpi"><div class="ic">${ic('cal')}</div><div><b>${ALL.filter(r => stF(r) === 'Programada').length}</b><span>programadas</span></div></div><div class="kpi"><div class="ic">${ic('check')}</div><div><b>${ALL.filter(r => stF(r) === 'Concluída').length}</b><span>concluídas em ${ano}</span></div></div><div class="kpi w"><div class="ic">${ic('clock')}</div><div><b>${pend.length}</b><span>solicitações pendentes</span></div></div></div>
    <div class="toolbar"><select class="input" id="fs"><option value="">Todos os setores</option>${setores.map(s => `<option ${f.s === s ? 'selected' : ''}>${h(s)}</option>`).join('')}</select><select class="input" id="fst"><option value="">Todas as situações</option>${Object.keys(COR).map(s => `<option ${f.st === s ? 'selected' : ''}>${s}</option>`).join('')}</select><span class="spacer"></span><span class="muted" style="font-size:12.5px">${Object.entries(COR).map(([k, c]) => `<span style="display:inline-flex;align-items:center;gap:5px;margin-left:12px"><i style="width:12px;height:12px;border-radius:3px;background:${c}"></i>${k}</span>`).join('')}<span style="display:inline-flex;align-items:center;gap:5px;margin-left:12px"><i style="width:12px;height:12px;border-radius:3px;border:2px dashed #c27a06"></i>Solicitada</span></span></div>
    <div class="card gantt" id="gt"></div><div id="lst"></div>`;
  const pos = (i, fm) => { const a = i < a0 ? a0 : i, b = fm > a1 ? a1 : fm; return { l: (nDias(a0, a) - 1) / nd * 100, w: nDias(a, b) / nd * 100 }; };
  const draw = () => { const R = ALL.filter(r => (!f.s || ct(cBy(r.colab)).setor === f.s) && (!f.st || stF(r) === f.st)).sort((a, b) => a.ini.localeCompare(b.ini)), P = f.st ? [] : pend.filter(x => !f.s || ct(cBy(x.colab)).setor === f.s);
    const pessoas = [...new Set(R.map(r => r.colab).concat(P.map(x => x.colab)))], hoj = hj >= a0 && hj <= a1 ? pos(hj, hj).l : -1;
    $('#gt').innerHTML = `<div class="gh2"><div></div><div class="gm">${Array.from({ length: 12 }, (_, i) => `<span>${mesNome(ano + '-' + String(i + 1).padStart(2, '0')).slice(0, 3)}</span>`).join('')}</div></div>
      ${pessoas.length ? pessoas.map(id => { const c = cBy(id); return `<div class="gr2"><div class="gn"><b>${h(titulo(c.nome).split(' ').slice(0, 2).join(' '))}</b><span>${h(titulo(ct(c).setor || ''))}</span></div><div class="gb">${hoj >= 0 ? `<i class="ghj" style="left:${hoj}%"></i>` : ''}${R.filter(r => r.colab === id).map(r => { const p = pos(iniReg(r), fimReg(r)); return `<em data-r="${h(r.id)}" style="left:${p.l}%;width:${Math.max(p.w, .8)}%;background:${COR[stF(r)]}" title="${h(br(iniReg(r)) + ' a ' + br(fimReg(r)) + ' · ' + r.dias + ' dias')}">${r.dias}d</em>`; }).join('')}${P.filter(x => x.colab === id).map(x => { const p = pos(x.ini, x.fim); return `<em class="sol" data-s="${h(x.id)}" style="left:${p.l}%;width:${Math.max(p.w, .8)}%" title="Solicitada: ${h(br(x.ini) + ' a ' + br(x.fim))}">${x.dias}d</em>`; }).join('')}</div></div>`; }).join('') : `<div class="vz">Nenhuma férias lançada em ${ano}${f.s || f.st ? ' com esses filtros' : ''}.</div>`}`;
    const meses = {}; R.forEach(r => { const k = iniReg(r).slice(0, 7); (meses[k] = meses[k] || []).push(r); });
    $('#lst').innerHTML = Object.keys(meses).sort().map(k => `<div class="card" style="margin-top:14px;padding:6px 8px"><div class="card-h" style="padding:8px 8px 4px">${ic('cal')}<h3>${mesNome(k)}</h3><span class="spacer"></span><span class="badge">${meses[k].length}</span></div><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Setor</th><th>Período aquisitivo</th><th>Saída</th><th>Retorno</th><th>Dias</th><th>Situação</th>${dp ? '<th></th>' : ''}</tr></thead><tbody>${meses[k].map(r => { const c = cBy(r.colab), pa = periodos(c).find(p => p.ini === r.periodo); return `<tr class="${dp ? 'click' : ''}" data-r="${h(r.id)}"><td>${linkC(c)}</td><td>${h(titulo(ct(c).setor || ''))}</td><td>${pa ? br(pa.ini) + ' a ' + br(pa.fim) : br(r.periodo)}</td><td><b>${br(iniReg(r))}</b></td><td>${br(addD(fimReg(r), 1))}</td><td>${r.dias}${r.abono ? ` <small class="muted">+ ${r.abono} abono</small>` : ''}</td><td><span class="badge" style="background:${COR[stF(r)]};color:#fff;border:0">${stF(r)}</span></td>${dp ? `<td><button class="btn sm ghost" data-av="${h(r.id)}" title="Aviso de férias">${ic('print')}</button></td>` : ''}</tr>`; }).join('')}</tbody></table></div></div>`).join('');
    if (dp) { $$('[data-r]').forEach(el => el.onclick = e => { if (e.target.closest('a,[data-av]')) return; abrirReg(S.regs.find(x => x.id === el.dataset.r)); }); $$('[data-av]').forEach(b => b.onclick = () => avisoFerias(S.regs.find(x => x.id === b.dataset.av))); }
    $$('[data-s]').forEach(el => el.onclick = () => analisarSolic(itens('solic').find(x => x.id === el.dataset.s))); };
  const sv = () => ls.set('rhc_fl', JSON.stringify(f)); $('#fs').onchange = e => { f.s = e.target.value; sv(); draw(); }; $('#fst').onchange = e => { f.st = e.target.value; sv(); draw(); }; draw();
}
function cardLideres(el) { // Configurações › Usuários: quem é líder de qual setor
  api('ccUsuarios').then(r => {
    const G = (r.usuarios || []).filter(u => u.perfil === 'GERENCIA' && u.ativo !== false), Lm = Object.assign({}, (S.cfg || {}).lideres || {}), setores = [...new Set((S.colabs || []).map(c => ct(c).setor).filter(Boolean))].sort();
    el.insertAdjacentHTML('beforeend', `<div class="card" style="margin-top:14px" id="lidC"><div class="card-h">${ic('users')}<div><h3>Líderes de setor</h3><div class="sub">o líder solicita férias e ausências da equipe dele e vê os candidatos das vagas do setor dele</div></div></div>
      ${G.length ? G.map(u => `<div class="lid"><div class="who">${avt(u.nome, 'u:' + u.login)}<div><b>${h(titulo(u.nome))}</b><span>${h(u.login)}</span></div></div><div class="lst">${setores.map(s => `<label class="chk"><input type="checkbox" data-u="${h(u.login)}" value="${h(s)}" ${(Lm[String(u.login).toLowerCase()] || []).map(norm).includes(norm(s)) ? 'checked' : ''}> ${h(titulo(s))}</label>`).join('')}</div></div>`).join('') + `<button class="btn primary" id="lidS" data-busy="Salvando..." style="margin-top:10px">${ic('check')} Salvar líderes</button>` : '<div class="vz">Nenhum acesso com perfil Gerência ainda.</div>'}</div>`);
    if ($('#lidS')) $('#lidS').onclick = e => rodar(e.currentTarget, async () => { const n = {}; $$('#lidC [data-u]').forEach(i => { if (i.checked) (n[i.dataset.u.toLowerCase()] = n[i.dataset.u.toLowerCase()] || []).push(i.value); }); await docPut('config', Object.assign({}, S.cfg || {}, { lideres: n })); toast('Líderes salvos'); });
  }).catch(() => {});
}

/* ---------- busca rápida no topo (pessoas, candidatos e vagas) ---------- */
function buscaGlobal() {
  const q = $('#gq'); if (!q) return; const box = $('#gres'); let sel = 0, itensR = [];
  const fechar = () => { box.classList.remove('on'); sel = 0; };
  const draw = () => { const t = norm(q.value), dig = q.value.replace(/\D/g, ''); if (!t) { fechar(); return; }
    const C = (S.colabs || []).filter(c => visAus(c) && (norm(c.nome).includes(t) || norm([ct(c).cargo, ct(c).setor, ct(c).matricula].join(' ')).includes(t) || (dig.length >= 4 && String((c.docs || {}).cpf || '').replace(/\D/g, '').includes(dig)))).sort((a, b) => (a.situacao === 'Desligado') - (b.situacao === 'Desligado') || (norm(a.nome).startsWith(t) ? 0 : 1) - (norm(b.nome).startsWith(t) ? 0 : 1) || a.nome.localeCompare(b.nome)).slice(0, 8);
    const K = pode('recrutamento', 2) ? (S.cands || []).filter(c => norm(c.nome).includes(t) || (dig.length >= 4 && String(c.telefone || '').replace(/\D/g, '').includes(dig))).slice(0, 4) : [];
    const V = pode('recrutamento', 1) ? (S.vagas || []).filter(v => norm(v.titulo).includes(t)).slice(0, 3) : [];
    itensR = C.map(c => ['#/colaborador/' + c.id, `${avt(c.nome, 'c:' + c.id)}<div><b>${h(titulo(c.nome))}</b><span>${h(titulo([ct(c).cargo, ct(c).setor].filter(Boolean).join(' · ')))}</span></div>${c.situacao && c.situacao !== 'Ativo' ? sitBadge(c.situacao) : ''}`])
      .concat(K.map(c => ['#/recrutamento/candidato/' + c.id, `<i class="gi">${ic('search')}</i><div><b>${h(titulo(c.nome))}</b><span>Candidato · ${h(c.etapa || '')} · ${h(((S.vagas || []).find(v => v.id === c.vaga) || {}).titulo || '')}</span></div>`]))
      .concat(V.map(v => ['#/recrutamento/vaga/' + v.id, `<i class="gi">${ic('folder')}</i><div><b>${h(v.titulo)}</b><span>Vaga · ${h(v.status)}</span></div>`]));
    box.innerHTML = itensR.length ? itensR.map(([hr, x], i) => `<a href="${hr}" class="${i === sel ? 'on' : ''}" data-i="${i}">${x}</a>`).join('') : '<div class="vz" style="padding:14px">Ninguém encontrado.</div>';
    box.classList.add('on'); $$('a', box).forEach(a => a.onmouseenter = () => { sel = +a.dataset.i; $$('a', box).forEach(y => y.classList.toggle('on', y === a)); }); };
  q.oninput = () => { sel = 0; draw(); };
  q.onfocus = () => { if (q.value) draw(); };
  q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!itensR.length) return; sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + itensR.length) % itensR.length; $$('a', box).forEach((a, i) => a.classList.toggle('on', i === sel)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (itensR[sel]) { location.hash = itensR[sel][0]; q.value = ''; fechar(); q.blur(); } } else if (e.key === 'Escape') { q.value = ''; fechar(); q.blur(); } };
  box.onclick = e => { if (e.target.closest('a')) { q.value = ''; fechar(); } };
}
document.addEventListener('click', e => { const b = $('#gres'); if (b && !e.target.closest('#gsw')) b.classList.remove('on'); });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && $('#gq')) { e.preventDefault(); $('#gq').focus(); $('#gq').select(); } });
/* =========================== CENTRAL DE RELATÓRIOS =========================== */
const REL_GRUPOS = [['Pessoas', ['painel', 'nominal', 'contatos', 'aniversarios', 'pendencias']], ['Ausências', ['ausencias', 'atestados', 'faltas', 'absenteismo']], ['Férias', ['ferias', 'feriasvenc']], ['Movimentação', ['movimentacao', 'experiencia']], ['Disciplina e ponto', ['medidas', 'ponto']]];
const nomeCol = ['Colaborador', r => titulo(r.c.nome), 'c'], setorCol = ['Setor', r => titulo(ct(r.c).setor || '')], cargoCol = ['Cargo', r => titulo(ct(r.c).cargo || '')];
const regsPeriodo = (tipos, f) => (S.regs || []).filter(r => tipos.includes(r.tipo) && !r.historico && sobrepoe(iniReg(r) || r.data, fimReg(r) || r.data, f.de, f.ate));
const diasUteis = (a, b) => { let n = 0; for (let d = a; d <= b; d = addD(d, 1)) if (dow(d) !== 0 && !feriado(d)) n++; return n; };
const RELS = {
  painel: { t: 'Painel geral', d: 'Distribuição por setor, cargo, tempo de casa, idade e contratos; admissões e desligamentos em 12 meses.', f: ['setor'] },
  nominal: { t: 'Lista nominal (quadro de pessoal)', d: 'Todos os colaboradores com cargo, setor, gestor, admissão e horário.', f: ['setor', 'sit'], run: (f, C) => ({ kpis: [['colaboradores', C.length]], cols: [nomeCol, cargoCol, setorCol, ['Gestor', r => titulo(ct(r.c).gestor || '')], ['Admissão', r => br(ct(r.c).admissao)], ['Tempo de casa', r => tempoCasa(ct(r.c).admissao) || ''], ['Contrato', r => ct(r.c).tipo || ''], ['Horário', r => horarioTxt(r.c) || ''], ['Folga', r => ct(r.c).folga || ''], ['Situação', r => r.c.situacao || 'Ativo']], rows: C.map(c => ({ c })) }) },
  contatos: { t: 'Contatos e emergência', d: 'Celular, e-mail e contato de emergência de cada colaborador.', f: ['setor', 'sit'], run: (f, C) => ({ kpis: [['colaboradores', C.length], ['sem contato de emergência', C.filter(c => !(c.contato || {}).emgTel).length]], cols: [nomeCol, setorCol, ['Celular', r => (r.c.contato || {}).celular || ''], ['E-mail', r => (r.c.contato || {}).email || ''], ['Contato de emergência', r => titulo((r.c.contato || {}).emgNome || '')], ['Parentesco', r => (r.c.contato || {}).emgParentesco || ''], ['Telefone de emergência', r => (r.c.contato || {}).emgTel || '']], rows: C.map(c => ({ c })) }) },
  aniversarios: { t: 'Aniversariantes e tempo de casa', d: 'Quem faz aniversário ou completa ano de empresa no período.', f: ['periodo', 'setor'], run: (f, C) => { const R = []; const anos = [...new Set([f.de.slice(0, 4), f.ate.slice(0, 4)])];
      C.forEach(c => anos.forEach(y => { const n = (c.pessoal || {}).nasc, a = ct(c).admissao; if (n) { const d = y + n.slice(4); if (d >= f.de && d <= f.ate) R.push({ c, d, tipo: 'Aniversário', q: (+y - +n.slice(0, 4)) + ' anos' }); } if (a) { const d = y + a.slice(4); if (d >= f.de && d <= f.ate && d > a) R.push({ c, d, tipo: 'Tempo de casa', q: (+y - +a.slice(0, 4)) + ' ano(s) de empresa' }); } }));
      R.sort((a, b) => a.d.slice(5).localeCompare(b.d.slice(5))); return { kpis: [['aniversários', R.filter(r => r.tipo === 'Aniversário').length], ['anos de empresa', R.filter(r => r.tipo !== 'Aniversário').length]], cols: [['Data', r => br(r.d).slice(0, 5)], nomeCol, setorCol, ['Comemoração', r => r.tipo], ['Detalhe', r => r.q]], rows: R }; } },
  pendencias: { t: 'Cadastros incompletos', d: 'Quem está com dados obrigatórios faltando (eSocial e DP).', f: ['setor'], run: (f, C) => { const R = C.map(c => ({ c, p: completo(c), falta: faltando(c) })).filter(r => r.p < 100).sort((a, b) => a.p - b.p); return { kpis: [['incompletos', R.length], ['completos', C.length - R.length]], cols: [nomeCol, setorCol, ['Preenchido', r => r.p + '%'], ['Falta', r => r.falta.join(', ')]], rows: R }; } },
  ausencias: { t: 'Ausências por período', d: 'Todos os lançamentos de ausência no período, com total por tipo e por colaborador.', f: ['periodo', 'setor', 'colab', 'tipo'], run: (f, C) => { const ids = new Set(C.map(c => c.id)), R = regsPeriodo(['ausencia'], f).filter(r => ids.has(r.colab) && (!f.tipo || r.sub === f.tipo)).map(r => ({ c: cBy(r.colab), r, n: sobrepoe(r.ini, r.fim || r.ini, f.de, f.ate) })).sort((a, b) => a.r.ini.localeCompare(b.r.ini));
      const porT = {}; R.forEach(x => { porT[x.r.sub] = (porT[x.r.sub] || 0) + x.n; });
      return { kpis: [['lançamentos', R.length], ['dias de ausência', R.reduce((s, x) => s + x.n, 0)], ['pessoas', new Set(R.map(x => x.c.id)).size]], resumo: resumoPor(R, x => x.c.id, 'Por colaborador', [nomeCol, setorCol, ['Ocorrências', g => g.L.length], ['Dias no período', g => g.L.reduce((s, x) => s + x.n, 0)], ['Tipos', g => [...new Set(g.L.map(x => x.r.sub))].join(', ')]]), chips: Object.entries(porT).map(([k, n]) => [k, n + ' dia(s)', (AUS[k] || AUS.Outros).c]),
        cols: [nomeCol, setorCol, ['Tipo', x => x.r.sub], ['De', x => br(x.r.ini)], ['Até', x => br(x.r.fim || x.r.ini)], ['Dias no período', x => x.r.horas ? x.r.horas + ' h' : x.n], ['Observação', x => x.r.obs || ''], ['Lançado por', x => titulo(x.r.criadoPor || '')]], rows: R }; } },
  atestados: { t: 'Atestados e declarações', d: 'Atestados médicos e declarações de horas no período. Sinaliza quem passou de 15 dias em 60 dias (encaminhar ao INSS).', f: ['periodo', 'setor', 'colab'], run: (f, C) => { const ids = new Set(C.map(c => c.id)), R = regsPeriodo(['ausencia'], f).filter(r => ids.has(r.colab) && /Atestado|Declaração/.test(r.sub)).map(r => ({ c: cBy(r.colab), r, n: r.sub === 'Atestado médico' ? sobrepoe(r.ini, r.fim || r.ini, f.de, f.ate) : 0 })).sort((a, b) => a.r.ini.localeCompare(b.r.ini));
      const inss = c => { const A = (S.regs || []).filter(r => r.colab === c && r.tipo === 'ausencia' && r.sub === 'Atestado médico'); return A.some(a => A.filter(b => b.ini >= addD(a.ini, -59) && b.ini <= a.ini).reduce((s, b) => s + nDias(b.ini, b.fim || b.ini), 0) > 15); };
      const G = resumoPor(R, x => x.c.id, 'Por colaborador', [nomeCol, setorCol, ['Atestados', g => g.L.filter(x => x.r.sub === 'Atestado médico').length], ['Dias de atestado', g => g.L.reduce((s, x) => s + x.n, 0)], ['Declarações de horas', g => g.L.filter(x => x.r.sub !== 'Atestado médico').length], ['Atenção', g => inss(g.k) ? 'Mais de 15 dias em 60 dias: verificar INSS' : '']]);
      return { kpis: [['atestados', R.filter(x => x.r.sub === 'Atestado médico').length], ['dias de atestado', R.reduce((s, x) => s + x.n, 0)], ['declarações de horas', R.filter(x => x.r.sub !== 'Atestado médico').length], ['pessoas', new Set(R.map(x => x.c.id)).size]], resumo: G,
        cols: [nomeCol, setorCol, ['Tipo', x => x.r.sub], ['De', x => br(x.r.ini)], ['Até', x => br(x.r.fim || x.r.ini)], ['Dias / horas', x => x.r.horas ? x.r.horas + ' h' : x.n]].concat(SENS() ? [['CID', x => x.r.cid || '']] : []).concat([['Observação', x => x.r.obs || '']]), rows: R }; } },
  faltas: { t: 'Faltas', d: 'Faltas justificadas e injustificadas no período. Faltas injustificadas descontam o DSR e reduzem as férias (art. 130 da CLT).', f: ['periodo', 'setor', 'colab'], run: (f, C) => { const ids = new Set(C.map(c => c.id)), R = regsPeriodo(['ausencia'], f).filter(r => ids.has(r.colab) && /^Falta/.test(r.sub)).map(r => ({ c: cBy(r.colab), r, n: sobrepoe(r.ini, r.fim || r.ini, f.de, f.ate) })).sort((a, b) => a.r.ini.localeCompare(b.r.ini));
      return { kpis: [['faltas injustificadas (dias)', R.filter(x => x.r.sub === 'Falta injustificada').reduce((s, x) => s + x.n, 0)], ['faltas justificadas (dias)', R.filter(x => x.r.sub !== 'Falta injustificada').reduce((s, x) => s + x.n, 0)], ['pessoas', new Set(R.map(x => x.c.id)).size]], resumo: resumoPor(R, x => x.c.id, 'Por colaborador', [nomeCol, setorCol, ['Injustificadas (dias)', g => g.L.filter(x => x.r.sub === 'Falta injustificada').reduce((s, x) => s + x.n, 0)], ['Justificadas (dias)', g => g.L.filter(x => x.r.sub !== 'Falta injustificada').reduce((s, x) => s + x.n, 0)]]),
        cols: [nomeCol, setorCol, ['Tipo', x => x.r.sub], ['De', x => br(x.r.ini)], ['Até', x => br(x.r.fim || x.r.ini)], ['Dias', x => x.n], ['Observação', x => x.r.obs || '']], rows: R }; } },
  absenteismo: { t: 'Absenteísmo por setor', d: 'Dias de ausência (faltas e atestados) em relação aos dias de trabalho previstos no período (segunda a sábado, sem feriados).', f: ['periodo'], run: (f, C) => { const du = diasUteis(f.de, f.ate), S2 = {};
      C.forEach(c => { const s = titulo(ct(c).setor || 'Sem setor'); const o = S2[s] = S2[s] || { s, n: 0, fi: 0, fj: 0, at: 0 }; o.n++; (S.regs || []).filter(r => r.colab === c.id && r.tipo === 'ausencia' && !r.horas).forEach(r => { const d = sobrepoe(r.ini, r.fim || r.ini, f.de, f.ate); if (!d) return; if (r.sub === 'Falta injustificada') o.fi += d; else if (r.sub === 'Atestado médico') o.at += d; else if (r.sub === 'Falta justificada') o.fj += d; }); });
      const R = Object.values(S2).map(o => Object.assign(o, { tot: o.fi + o.fj + o.at, pct: o.n && du ? (o.fi + o.fj + o.at) / (o.n * du) * 100 : 0 })).sort((a, b) => b.pct - a.pct), T = R.reduce((s, o) => s + o.tot, 0), N = R.reduce((s, o) => s + o.n, 0);
      return { kpis: [['absenteísmo geral', (N && du ? T / (N * du) * 100 : 0).toFixed(2).replace('.', ',') + '%'], ['dias de trabalho previstos', du + ' por pessoa'], ['dias de ausência', T]], cols: [['Setor', o => o.s], ['Colaboradores', o => o.n], ['Faltas injustificadas', o => o.fi], ['Faltas justificadas', o => o.fj], ['Atestados', o => o.at], ['Total de dias', o => o.tot], ['Absenteísmo', o => o.pct.toFixed(2).replace('.', ',') + '%']], rows: R }; } },
  ferias: { t: 'Férias no período', d: 'Quem está ou estará de férias no período, com saída, retorno e abono.', f: ['periodo', 'setor', 'colab'], run: (f, C) => { const ids = new Set(C.map(c => c.id)), R = regsPeriodo(['ferias'], f).filter(r => ids.has(r.colab)).map(r => ({ c: cBy(r.colab), r })).sort((a, b) => a.r.ini.localeCompare(b.r.ini));
      return { kpis: [['férias', R.length], ['dias de gozo', R.reduce((s, x) => s + (+x.r.dias || 0), 0)], ['dias de abono', R.reduce((s, x) => s + (+x.r.abono || 0), 0)]], cols: [nomeCol, setorCol, ['Período aquisitivo', x => { const p = periodos(x.c).find(p => p.ini === x.r.periodo); return p ? br(p.ini) + ' a ' + br(p.fim) : br(x.r.periodo); }], ['Saída', x => br(x.r.ini)], ['Retorno', x => br(addD(fimReg(x.r), 1))], ['Dias', x => x.r.dias], ['Abono', x => x.r.abono || 0], ['Adiantamento do 13º', x => x.r.adiant13 ? 'Sim' : 'Não']], rows: R }; } },
  feriasvenc: { t: 'Férias vencidas e a vencer', d: 'Períodos com saldo: vencidos (pagamento em dobro) e os que precisam começar até a data final do período.', f: ['periodo', 'setor'], run: (f, C) => { const R = []; C.forEach(c => periodos(c).forEach(p => { if (p.saldo > 0 && (p.st === 'vencida' || (p.st === 'concessivo' && p.inicioAte <= f.ate))) R.push({ c, p }); })); R.sort((a, b) => a.p.inicioAte.localeCompare(b.p.inicioAte));
      return { kpis: [['vencidas', R.filter(x => x.p.st === 'vencida').length], ['a vencer até ' + br(f.ate), R.filter(x => x.p.st !== 'vencida').length]], cols: [nomeCol, setorCol, ['Admissão', x => br(ct(x.c).admissao)], ['Período aquisitivo', x => br(x.p.ini) + ' a ' + br(x.p.fim)], ['Saldo (dias)', x => x.p.saldo], ['Sair até', x => br(x.p.inicioAte)], ['Situação', x => ST_PER[x.p.st][0]]], rows: R }; } },
  movimentacao: { t: 'Admissões e desligamentos', d: 'Entradas e saídas no período e a rotatividade (turnover).', f: ['periodo', 'setor'], run: (f, C, T) => { const R = T.filter(c => { const a = ct(c).admissao, d = ct(c).deslData; return (a && a >= f.de && a <= f.ate) || (d && d >= f.de && d <= f.ate); }).flatMap(c => { const o = [], a = ct(c).admissao, d = ct(c).deslData; if (a >= f.de && a <= f.ate) o.push({ c, t: 'Admissão', d: a, det: ct(c).tipo || '' }); if (d && d >= f.de && d <= f.ate) o.push({ c, t: 'Desligamento', d, det: [ct(c).deslTipo, ct(c).deslMotivo].filter(Boolean).join(' · ') }); return o; }).sort((a, b) => a.d.localeCompare(b.d));
      const ad = R.filter(x => x.t === 'Admissão').length, de = R.length - ad, at = T.filter(c => c.situacao !== 'Desligado').length;
      return { kpis: [['admissões', ad], ['desligamentos', de], ['rotatividade', (at ? (ad + de) / 2 / at * 100 : 0).toFixed(1).replace('.', ',') + '%']], cols: [['Data', x => br(x.d)], ['Movimento', x => x.t], nomeCol, cargoCol, setorCol, ['Detalhe', x => x.det]], rows: R }; } },
  experiencia: { t: 'Contratos de experiência', d: 'Vencimentos do 1º período e do fim da experiência dentro do período.', f: ['periodo', 'setor'], run: (f, C) => { const R = []; C.forEach(c => { const e = experiencia(c); if (!e) return; [['1º período', e.v1], ['Fim da experiência', e.v2]].forEach(([t, d]) => { if (d >= f.de && d <= f.ate) R.push({ c, t, d }); }); }); R.sort((a, b) => a.d.localeCompare(b.d));
      return { kpis: [['vencimentos', R.length]], cols: [['Vence em', x => br(x.d)], ['Etapa', x => x.t], nomeCol, cargoCol, setorCol, ['Admissão', x => br(ct(x.c).admissao)], ['Contrato', x => ct(x.c).experiencia || '45 + 45 dias'], ['Gestor', x => titulo(ct(x.c).gestor || '')]], rows: R }; } },
  medidas: { t: 'Medidas disciplinares', d: 'Advertências e suspensões aplicadas no período.', f: ['periodo', 'setor', 'colab'], run: (f, C) => { const ids = new Set(C.map(c => c.id)), R = (S.regs || []).filter(r => r.tipo === 'medida' && ids.has(r.colab) && r.data >= f.de && r.data <= f.ate).map(r => ({ c: cBy(r.colab), r })).sort((a, b) => a.r.data.localeCompare(b.r.data));
      return { kpis: MEDIDAS.map(m => [m.toLowerCase(), R.filter(x => x.r.sub === m).length]), resumo: resumoPor(R, x => x.c.id, 'Por colaborador', [nomeCol, setorCol].concat(MEDIDAS.map(m => [m, g => g.L.filter(x => x.r.sub === m).length]))), cols: [['Data', x => br(x.r.data)], nomeCol, setorCol, ['Medida', x => x.r.sub + (x.r.sub === 'Suspensão' ? ' (' + (x.r.dias || 1) + ' dia(s))' : '')], ['Motivo', x => x.r.motivo || ''], ['Ciência', x => x.r.ciencia || '']], rows: R }; } },
  ponto: { t: 'Ocorrências de ponto', d: 'Atrasos, saídas antecipadas, esquecimentos de marcação e horas extras no período.', f: ['periodo', 'setor', 'colab'], run: (f, C) => { const ids = new Set(C.map(c => c.id)), R = (S.regs || []).filter(r => r.tipo === 'ponto' && ids.has(r.colab) && r.data >= f.de && r.data <= f.ate).map(r => ({ c: cBy(r.colab), r })).sort((a, b) => a.r.data.localeCompare(b.r.data)), mm = n => { n = +n || 0; return Math.floor(n / 60) + 'h' + String(n % 60).padStart(2, '0'); };
      return { kpis: [['ocorrências', R.length], ['atrasos', R.filter(x => x.r.sub === 'Atraso').length], ['esquecimentos', R.filter(x => /Esquecimento/.test(x.r.sub)).length], ['não tratadas', R.filter(x => !x.r.tratado).length]], resumo: resumoPor(R, x => x.c.id, 'Por colaborador', [nomeCol, setorCol, ['Ocorrências', g => g.L.length], ['Atrasos', g => g.L.filter(x => x.r.sub === 'Atraso').length], ['Minutos de atraso', g => mm(g.L.filter(x => x.r.sub === 'Atraso').reduce((s, x) => s + (+x.r.minutos || 0), 0))]]), cols: [['Data', x => br(x.r.data)], nomeCol, setorCol, ['Ocorrência', x => x.r.sub], ['Tempo', x => x.r.minutos ? mm(x.r.minutos) : ''], ['Tratada', x => x.r.tratado ? 'Sim' : 'Não'], ['Observação', x => x.r.obs || '']], rows: R }; } }
};
function resumoPor(R, kf, t, cols) { const G = {}; R.forEach(x => { const k = kf(x); (G[k] = G[k] || { k, c: x.c, L: [] }).L.push(x); }); return { t, cols, rows: Object.values(G).sort((a, b) => b.L.length - a.L.length) }; }
function relTabela(cols, rows) { return `<div class="tblw"><table class="tbl"><thead><tr>${cols.map(c => `<th>${h(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${cols.map(c => `<td>${c[2] === 'c' && r.c ? linkC(r.c) : h(String(c[1](r) ?? ''))}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}" class="empty">Nada encontrado com esses filtros.</td></tr>`}</tbody></table></div>`; }
async function pgPessoasRel() {
  const v = $('#view'); v.innerHTML = sk(3);
  try { await tudo(); } catch (e) { return erroV(e); }
  const hj = hoje(), m0 = hj.slice(0, 7) + '-01', fimMes = m => addD(mesMais(m.slice(0, 7), 1) + '-01', -1);
  const f = Object.assign({ k: 'painel', de: m0, ate: fimMes(m0), setor: '', colab: '', tipo: '', sit: 'ativos', pre: 'mes' }, JSON.parse(ls.get('rhc_rel') || '{}'));
  if (!RELS[f.k]) f.k = 'painel';
  const PRE = { mes: ['Este mês', () => [m0, fimMes(m0)]], ant: ['Mês passado', () => { const a = mesMais(hj.slice(0, 7), -1) + '-01'; return [a, fimMes(a)]; }], tri: ['Últimos 3 meses', () => [mesMais(hj.slice(0, 7), -2) + '-01', fimMes(m0)]], ano: ['Este ano', () => [hj.slice(0, 4) + '-01-01', hj.slice(0, 4) + '-12-31']], doze: ['Últimos 12 meses', () => [mesMais(hj.slice(0, 7), -11) + '-01', fimMes(m0)]], prox: ['Próximos 30 dias', () => [hj, addD(hj, 30)]], pers: ['Personalizado', null] };
  const TODOS = (S.colabs || []).filter(visAus), setores = [...new Set(TODOS.map(c => ct(c).setor).filter(Boolean))].sort();
  acoes(`<button class="btn" id="rCsv">${ic('down')} Excel</button><button class="btn" id="rPr">${ic('print')} Imprimir</button>`);
  v.innerHTML = `<div class="relw"><nav class="card reln">${REL_GRUPOS.map(([g, ks]) => `<h5>${g}</h5>${ks.map(k => `<button data-rk="${k}" class="${f.k === k ? 'on' : ''}">${h(RELS[k].t)}</button>`).join('')}`).join('')}</nav><div class="relc" id="relc"></div></div>`;
  const draw = () => {
    ls.set('rhc_rel', JSON.stringify(f)); const R0 = RELS[f.k], F = R0.f;
    $$('.reln button').forEach(b => b.classList.toggle('on', b.dataset.rk === f.k));
    const sitOk = c => !F.includes('sit') ? c.situacao !== 'Desligado' : f.sit === 'todos' ? true : f.sit === 'desl' ? c.situacao === 'Desligado' : c.situacao !== 'Desligado';
    const C2 = TODOS.filter(c => sitOk(c) && (!F.includes('setor') || !f.setor || ct(c).setor === f.setor) && (!F.includes('colab') || !f.colab || c.id === f.colab)).sort((a, b) => a.nome.localeCompare(b.nome));
    const filt = `<div class="toolbar relf">${F.includes('periodo') ? `<select class="input" id="rPre">${Object.entries(PRE).map(([k, [t]]) => `<option value="${k}" ${f.pre === k ? 'selected' : ''}>${t}</option>`).join('')}</select><input class="input" type="date" id="rDe" value="${f.de}"><span class="muted">a</span><input class="input" type="date" id="rAte" value="${f.ate}">` : ''}
      ${F.includes('setor') ? `<select class="input" id="rSet"><option value="">Todos os setores</option>${setores.map(s => `<option value="${h(s)}" ${f.setor === s ? 'selected' : ''}>${h(titulo(s))}</option>`).join('')}</select>` : ''}
      ${F.includes('colab') ? `<select class="input" id="rCol"><option value="">Todos os colaboradores</option>${TODOS.filter(c => !f.setor || ct(c).setor === f.setor).sort((a, b) => a.nome.localeCompare(b.nome)).map(c => `<option value="${h(c.id)}" ${f.colab === c.id ? 'selected' : ''}>${h(titulo(c.nome))}</option>`).join('')}</select>` : ''}
      ${F.includes('tipo') ? `<select class="input" id="rTip"><option value="">Todos os tipos</option>${TIPOS_AUS.map(([t]) => `<option ${f.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}
      ${F.includes('sit') ? `<select class="input" id="rSit">${[['ativos', 'Ativos'], ['desl', 'Desligados'], ['todos', 'Todos']].map(([k, t]) => `<option value="${k}" ${f.sit === k ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}</div>`;
    const head = `<div class="relh"><div><h2>${h(R0.t)}</h2><p>${h(R0.d)}</p></div>${F.includes('periodo') ? `<span class="badge">${br(f.de)} a ${br(f.ate)}</span>` : ''}</div>`;
    if (f.k === 'painel') { $('#relc').innerHTML = head + filt + '<div id="painel"></div>'; relPainel($('#painel'), C2, TODOS); }
    else { const out = R0.run(f, C2, TODOS.filter(c => (!f.setor || ct(c).setor === f.setor)));
      $('#relc').innerHTML = head + filt + `<div class="relk">${(out.kpis || []).map(([t, n]) => `<div class="card"><b>${h(String(n))}</b><span>${h(t)}</span></div>`).join('')}</div>
        ${out.chips && out.chips.length ? `<div class="chips">${out.chips.map(([k, n, c]) => `<span class="badge" style="font-size:12.5px;padding:6px 11px"><i class="dot" style="background:${c}"></i>${h(k)}: <b>${h(n)}</b></span>`).join('')}</div>` : ''}
        ${out.resumo && out.resumo.rows.length ? `<div class="card" style="padding:6px 8px;margin-bottom:14px"><div class="card-h" style="padding:8px"><h3>${h(out.resumo.t)}</h3></div>${relTabela(out.resumo.cols, out.resumo.rows)}</div>` : ''}
        <div class="card" style="padding:6px 8px"><div class="card-h" style="padding:8px"><h3>Detalhado</h3><span class="spacer"></span><span class="badge">${out.rows.length}</span></div>${relTabela(out.cols, out.rows)}</div>`;
      $('#rCsv').onclick = () => csv(('relatorio_' + R0.t).normalize('NFD').replace(/[^\w]+/g, '_').toLowerCase() + (F.includes('periodo') ? '_' + f.de + '_a_' + f.ate : ''), out.cols, out.rows); }
    if (f.k === 'painel') $('#rCsv').onclick = () => toast('O painel geral é para visualizar; escolha um relatório da lista para baixar em Excel.');
    const on = (id, fn) => { if ($('#' + id)) $('#' + id).onchange = e => { fn(e.target.value); draw(); }; };
    on('rPre', x => { f.pre = x; if (PRE[x][1]) [f.de, f.ate] = PRE[x][1](); }); on('rDe', x => { f.de = x; f.pre = 'pers'; if (f.ate < f.de) f.ate = f.de; }); on('rAte', x => { f.ate = x; f.pre = 'pers'; });
    on('rSet', x => { f.setor = x; f.colab = ''; }); on('rCol', x => { f.colab = x; }); on('rTip', x => { f.tipo = x; }); on('rSit', x => { f.sit = x; });
  };
  if (f.pre && PRE[f.pre] && PRE[f.pre][1]) [f.de, f.ate] = PRE[f.pre][1]();
  $$('.reln button').forEach(b => b.onclick = () => { f.k = b.dataset.rk; draw(); window.scrollTo(0, 0); });
  $('#rPr').onclick = () => window.print(); draw();
}

/* =========================== PORTAL DO COLABORADOR =========================== */
const eu = () => (S.colabs || []).find(c => c.id === S.user.colab);
function semCadastro() { $('#view').innerHTML = '<div class="card empty">Seu acesso ainda não está ligado a um cadastro. Fale com o Departamento Pessoal.</div>'; }
async function pgInicioColab() {
  const v = $('#view'); v.innerHTML = sk(3);
  try { await tudo(); } catch (e) { return erroV(e); }
  const c = eu(); if (!c) return semCadastro(); acoes('');
  const hj = hoje(), ano = +hj.slice(0, 4), P = periodos(c), ab = P.filter(p => p.st !== 'aquisicao' && p.saldo > 0), atual = P.find(p => p.st === 'aquisicao');
  const prox = regsDe(c.id, 'ferias').filter(r => !r.historico && fimReg(r) >= hj).sort((a, b) => a.ini.localeCompare(b.ini))[0];
  const semana = Array.from({ length: 7 }, (_, i) => addD(hj, i)), avisos = itens('aviso').filter(x => (!x.ate || x.ate >= hj) && avisoVejo(x)).sort((a, b) => (!!b.fixo - !!a.fixo) || String(b.criadoEm).localeCompare(String(a.criadoEm)));
  const chs = itens('chamado').sort((a, b) => String(b.atualizadoEm).localeCompare(String(a.atualizadoEm))), lemb = itens('lembrete').filter(x => !x.feito);
  const cel = []; ativos(S.colabs).forEach(x => { const n = (x.pessoal || {}).nasc; if (!n) return; let d = ano + n.slice(4); if (d < hj) d = (ano + 1) + n.slice(4); const k = diasAte(d); if (k <= 15) cel.push({ x, d, k }); }); cel.sort((a, b) => a.k - b.k);
  const card = (i, t, corpo, extra) => `<div class="card hc"><div class="card-h"><span class="hi">${ic(i)}</span><h3>${t}</h3><span class="spacer"></span>${extra || ''}</div><div class="hb">${corpo}</div></div>`;
  const dia = d => { const x = marcaDia(c, d), fr = feriado(d), dom = dow(d) === 0 && (S.cfg || {}).domingoFechado !== false, fg = folgaDia(c, d); const t = x ? x.t : fr ? 'Feriado' : dom ? 'Loja fechada' : fg ? 'Folga' : (dow(d) === 6 && ct(c).entradaSab ? ct(c).entradaSab + '–' + ct(c).saidaSab : horarioTxt(c).split(' · ')[0] || 'Trabalho'); return `<div class="sd ${x || fr || dom || fg ? 'off' : ''} ${d === hj ? 'hj' : ''}"><small>${DS[dow(d)]}</small><b>${+d.slice(8)}</b><span>${h(t)}</span></div>`; };
  v.innerHTML = `<div class="hero">${avt(S.user.nome, 'u:' + S.user.login, 'lg')}<div class="ht"><h2>Olá, ${h(titulo(c.nome).split(' ')[0])}!</h2><span>${h(titulo(ct(c).cargo || ''))} · ${h(tempoCasa(ct(c).admissao) || '')} de empresa</span></div><span class="spacer"></span>
      <div class="qa">${portal('chamados') ? `<button class="btn primary" data-q="ch">${ic('chat')} Falar com o DP</button>` : ''}${portal('minhasFerias') && portal('chamados') ? `<button class="btn" data-q="fe">${ic('plane')} Solicitar férias</button>` : ''}${portal('denuncias') ? `<a class="btn" href="#/denuncias/nova">${ic('shield')} Canal de denúncias</a>` : ''}</div></div>
    ${portal('minhaEscala') ? `<div class="card hc" style="margin-bottom:14px"><div class="card-h"><span class="hi">${ic('clock')}</span><h3>Minha semana</h3><span class="spacer"></span><a class="btn ghost sm" href="#/meu/escala">ver o mês</a></div><div class="semana">${semana.map(dia).join('')}</div></div>` : ''}
    <div class="hgrid">
      <div class="hcol">${card('pin', 'Mural de avisos', avisos.length ? avisos.slice(0, 5).map(x => `<div class="aviso ${x.fixo ? 'fixo' : ''}" data-av="${h(x.id)}"><b>${x.fixo ? ic('pin') : ''}${h(x.titulo)}</b><p>${h(x.texto || '').slice(0, 260)}</p><small>${h(titulo(x.donoNome))} · ${new Date(x.criadoEm).toLocaleDateString('pt-BR')}</small></div>`).join('') : '<div class="vz">Nenhum aviso no momento.</div>')}</div>
      <div class="hcol">${portal('minhasFerias') ? card('plane', 'Minhas férias', `${prox ? `<div class="li"><div class="t"><b>Próximas férias: ${br(prox.ini)} a ${br(fimReg(prox))}</b><span>${prox.dias} dias · retorno ${br(addD(fimReg(prox), 1))}</span></div></div>` : ''}${ab.map(p => `<div class="li"><div class="t"><b>${p.saldo} dias para tirar</b><span>período ${br(p.ini)} a ${br(p.fim)} · sair até ${br(p.inicioAte)}</span></div><span class="badge ${ST_PER[p.st][1]}">${ST_PER[p.st][0]}</span></div>`).join('')}${atual ? `<div class="li"><div class="t"><b>Período atual: ${atual.meses}/12 avos</b><span>${br(atual.ini)} a ${br(atual.fim)}</span></div></div>` : ''}${!prox && !ab.length && !atual ? '<div class="vz">Sem informações de férias ainda.</div>' : ''}`, `<a class="btn ghost sm" href="#/meu/ferias">detalhes</a>`) : ''}
        ${portal('chamados') ? card('chat', 'Meus chamados', chs.length ? chs.slice(0, 5).map(x => `<a class="li" href="#/solicitacoes" data-ch="${h(x.id)}"><span class="cht ${stCls(x.status)}">${ic('chat')}</span><div class="t"><b>${h(x.titulo)}</b><span>${h(x.tipo)} · ${new Date(x.atualizadoEm).toLocaleDateString('pt-BR')}</span></div><span class="badge ${stCls(x.status)}">${h(x.status || 'Aberto')}</span></a>`).join('') : '<div class="vz">Precisa de algo do DP? Abra um chamado.</div>') : ''}</div>
      <div class="hcol">${card('cake', 'Aniversariantes', cel.length ? cel.slice(0, 8).map(o => `<div class="li">${avt(o.x.nome, 'c:' + o.x.id)}<div class="t"><b>${h(titulo(o.x.nome))}</b><span>${h(titulo(ct(o.x).cargo || ''))}</span></div><span class="badge ${o.k === 0 ? 'b-acc' : ''}">${o.k === 0 ? 'Hoje!' : o.d.slice(8) + '/' + o.d.slice(5, 7)}</span></div>`).join('') : '<div class="vz">Nenhum aniversário nos próximos dias.</div>')}
        ${card('note', 'Meus lembretes', lemb.length ? lemb.map(x => `<div class="lemb"><input type="checkbox" data-lk="${h(x.id)}"><div class="t"><b>${h(x.titulo)}</b><span>${x.data ? br(x.data) : ''}</span></div></div>`).join('') : '<div class="vz">Nada anotado.</div>', `<button class="btn sm" id="nLb">${ic('plus')} Novo</button>`)}</div>
    </div>`;
  const q = k => $(`[data-q="${k}"]`); if (q('ch')) q('ch').onclick = () => formChamado(null); if (q('fe')) q('fe').onclick = () => formChamado({ k: 'chamado', tipo: 'Férias', prio: 'Normal', status: 'Aberto', msgs: [], titulo: 'Solicitação de férias', texto: 'Gostaria de tirar férias a partir de __/__/____, por ___ dias.' });
  $$('[data-av]').forEach(d => d.onclick = () => verAviso(itens('aviso').find(x => x.id === d.dataset.av)));
  $$('[data-ch]').forEach(a => a.onclick = e => { e.preventDefault(); verChamado(itens('chamado').find(x => x.id === a.dataset.ch)); });
  $$('[data-lk]').forEach(i => i.onchange = () => { const x = itens('lembrete').find(y => y.id === i.dataset.lk); salvarItem(Object.assign({}, x, { feito: i.checked })); i.closest('.lemb').classList.toggle('ok', i.checked); });
  $('#nLb').onclick = () => formLembrete(null);
}
async function pgMeusDados() {
  const v = $('#view'); v.innerHTML = sk(3); try { await tudo(); } catch (e) { return erroV(e); }
  const c = eu(); if (!c) return semCadastro();
  acoes(portal('chamados') ? `<button class="btn primary" id="alt">${ic('edit')} Solicitar alteração</button>` : '');
  const it = (t, x) => `<div><span>${t}</span><b>${h(x || '—')}</b></div>`, p = c.pessoal || {}, d = c.docs || {}, k = c.contato || {}, b = c.banco || {}, t = ct(c);
  v.innerHTML = `<div class="card" style="margin-bottom:14px"><div class="ph"><div class="avw" id="fotoC" title="Trocar a foto">${avt(c.nome, 'c:' + c.id, 'lg')}<i>${ic('camera')}</i></div><div><h2>${h(titulo(c.nome))}</h2><div class="meta">${h(titulo(t.cargo || ''))} · ${h(titulo(t.setor || ''))}</div></div>
      <div class="facts"><div><span>Admissão</span><b>${br(t.admissao)}</b></div><div><span>Tempo de empresa</span><b>${h(tempoCasa(t.admissao) || '—')}</b></div><div><span>Gestor</span><b>${h(titulo(t.gestor || '—'))}</b></div><div><span>Horário</span><b>${h(horarioTxt(c) || '—')}</b></div></div></div></div>
    <div class="cols c2"><div class="card"><div class="card-h"><h3>Dados pessoais</h3></div><div class="view">${it('Nascimento', br(p.nasc))}${it('CPF', d.cpf)}${it('RG', d.rg)}${it('PIS', d.pis)}${it('Estado civil', p.estadoCivil)}${it('Escolaridade', p.escolaridade)}</div></div>
      <div class="card"><div class="card-h"><h3>Contato e endereço</h3></div><div class="view">${it('Celular', k.celular)}${it('E-mail', k.email)}${it('CEP', k.cep)}${it('Endereço', [k.logradouro, k.numero, k.bairro, k.cidade].filter(Boolean).join(', '))}${it('Contato de emergência', [k.emgNome, k.emgTel].filter(Boolean).join(' · '))}</div></div>
      <div class="card"><div class="card-h"><h3>Contrato</h3></div><div class="view">${it('Empresa', t.empresa)}${it('Tipo', t.tipo)}${it('Jornada', [t.jornada, t.escala].filter(Boolean).join(' · '))}${it('Turno', t.turno)}${it('Folga fixa', t.folga)}${it('Matrícula', t.matricula)}</div></div>
      <div class="card"><div class="card-h"><h3>Conta para pagamento</h3></div><div class="view">${it('Banco', b.banco)}${it('Agência', b.agencia)}${it('Conta', b.conta)}${it('PIX', b.pix)}</div></div></div>
    <div class="muted" style="font-size:12px;margin-top:10px">Algum dado errado ou desatualizado? Use “Solicitar alteração” que o DP corrige.</div>`;
  $('#fotoC').onclick = () => fotoEscolher('c:' + c.id, () => pgMeusDados());
  if ($('#alt')) $('#alt').onclick = () => formChamado({ k: 'chamado', tipo: 'Alteração de cadastro', prio: 'Normal', status: 'Aberto', msgs: [], titulo: 'Atualização dos meus dados', texto: 'Quero atualizar: ' });
}
async function pgMeusDocs() {
  const v = $('#view'); v.innerHTML = sk(3); try { await tudo(); } catch (e) { return erroV(e); }
  const c = eu(); if (!c) return semCadastro(); acoes('');
  let A; try { A = (await api('ccArquivos', { colab: c.id })).arquivos || []; } catch (e) { return erroV(e); }
  v.innerHTML = `<div class="card"><div class="card-h">${ic('folder')}<h3>Meus documentos</h3><span class="spacer"></span><span class="badge">${A.length}</span></div><div class="files">${A.length ? A.map(a => { const [k, t] = tipoArq(a); return `<div class="f"><div class="fi ${k}">${t}</div><div class="t"><b>${h(a.descricao || a.nome)}</b><span>${h(a.categoria)} · ${new Date(a.em).toLocaleDateString('pt-BR')}</span></div><button class="btn sm" data-ver="${h(a.id)}" data-busy="Abrindo...">${ic('eye')} Ver</button><button class="btn sm ghost" data-bx="${h(a.id)}" data-busy="...">${ic('down')}</button></div>`; }).join('') : '<div class="empty">Nenhum documento na sua pasta ainda.</div>'}</div></div>`;
  $$('[data-ver]').forEach(b => b.onclick = () => abrirArq(b, b.dataset.ver, false)); $$('[data-bx]').forEach(b => b.onclick = () => abrirArq(b, b.dataset.bx, true));
}
async function pgMinhasFerias() {
  const v = $('#view'); v.innerHTML = sk(3); try { await tudo(); } catch (e) { return erroV(e); }
  const c = eu(); if (!c) return semCadastro();
  acoes(portal('chamados') ? `<button class="btn primary" id="sf">${ic('plane')} Solicitar férias</button>` : ''); if ($('#sf')) $('#sf').onclick = () => formChamado({ k: 'chamado', tipo: 'Férias', prio: 'Normal', status: 'Aberto', msgs: [], titulo: 'Solicitação de férias', texto: 'Gostaria de tirar férias a partir de __/__/____, por ___ dias.' });
  const el = document.createElement('div'); v.innerHTML = ''; v.appendChild(el); S.ro = true; abaFerias(c, el); $$('[data-av]', el).forEach(b => b.remove());
}
async function pgMinhasOcorr() {
  const v = $('#view'); v.innerHTML = sk(3); try { await tudo(); } catch (e) { return erroV(e); }
  const c = eu(); if (!c) return semCadastro(); acoes('');
  const R = regsDe(c.id).filter(r => r.tipo !== 'ferias').sort((a, b) => String(b.data || b.ini).localeCompare(String(a.data || a.ini)));
  v.innerHTML = `<div class="card"><div class="card-h">${ic('list')}<h3>Minhas ocorrências</h3></div>${R.length ? `<div class="tblw"><table class="tbl"><thead><tr><th>Data</th><th>Ocorrência</th><th>Detalhe</th></tr></thead><tbody>${R.map(r => `<tr><td>${br(r.data || r.ini)}${r.fim && r.fim !== r.ini ? ' a ' + br(r.fim) : ''}</td><td><span class="badge">${h(r.sub)}${r.minutos ? ' · ' + minHM(r.minutos) : ''}${r.tipo === 'medida' && r.dias ? ' · ' + r.dias + ' dia(s)' : ''}</span></td><td class="muted">${h(r.tipo === 'medida' ? r.motivo : r.obs || '')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhuma ocorrência registrada.</div>'}</div>`;
}
async function pgMinhaEscala() {
  const v = $('#view'); v.innerHTML = sk(3); let E; try { await tudo(); E = (await docGet('esc_' + S.mes.replace('-', '_'))) || {}; } catch (e) { return erroV(e); }
  const c = eu(); if (!c) return semCadastro(); const nav = mesNav(pgMinhaEscala); acoes(nav.html); nav.ligar($('#hact'));
  const o = E[c.id] || {}, D = mesDias(S.mes), hj = hoje();
  v.innerHTML = `<div class="card"><div class="card-h">${ic('clock')}<div><h3>${h(ct(c).turno || 'Minha escala')}</h3><div class="sub">${h(horarioTxt(c))}${ct(c).folga ? ' · folga fixa: ' + h(ct(c).folga) : ''}</div></div></div><div class="cal7">${DS.map(d => `<div class="h">${d}</div>`).join('')}${Array.from({ length: dow(D[0]) }, () => '<div></div>').join('')}${D.map(d => { const x = marcaDia(c, d), ov = o[d.slice(8)], fr = feriado(d), dom = dow(d) === 0 && (S.cfg || {}).domingoFechado !== false, fg = ov === 'F' || (ov !== 'T' && folgaDia(c, d)); const t = x ? x.t : fr ? fr : dom ? 'Fechado' : fg ? 'Folga' : (dow(d) === 6 && ct(c).entradaSab ? ct(c).entradaSab + '–' + ct(c).saidaSab : (ct(c).entrada ? ct(c).entrada + '–' + ct(c).saida : 'Trabalho')); return `<div class="d ${x || fr || dom || fg ? 'off' : ''} ${d === hj ? 'hj' : ''}" ${x ? `style="border-color:${x.c}"` : ''}><b>${+d.slice(8)}</b><span>${h(t)}</span></div>`; }).join('')}</div></div>`;
}

const R6=(()=>{

const me=()=>String(S.user.login).toLowerCase(), now=()=>new Date().toISOString(),
 btn=(k,t,p='')=>`<button type="button" class="btn sm ${p}" data-r="${h(k)}">${h(t)}</button>`,
 field=(t,k,v='',type='text')=>`<label class="field">${h(t)}<input class="input" name="${k}" type="${type}" value="${h(v)}"></label>`,
 area=(t,k,v)=>`<label class="field">${t}<textarea class="input" name="${k}">${h(v)}</textarea></label>`,
 sel=(t,k,L,v)=>`<label class="field">${t}<select class="input" name="${k}">${L.map(z=>{const [a,b]=Array.isArray(z)?z:[z,z];return `<option value="${h(a)}" ${a===v?'selected':''}>${h(b)}</option>`}).join('')}</select></label>`,
 val=(m,k)=>$(`[name="${k}"]`,m).value.trim(),
 act=(m,k,fn)=>{const b=$(`[data-r="${k}"]`,m);if(b)b.onclick=()=>rodar(b,fn)},
 each=(m,k,fn)=>$$(`[data-${k}]`,m).forEach(b=>b.onclick=()=>fn(b.dataset[k],b)),
 card=(t,x)=>`<section class="card r6"><h3>${h(t)}</h3>${x}</section>`,
 table=(cols,rows)=>`<div class="tblw"><table class="tbl"><thead><tr>${cols.map(x=>`<th>${h(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>${rows.length?'':'<p>Nenhum registro.</p>'}</div>`,
 kpis=o=>`<div class="kpis r6metrics">${Object.entries(o).map(([k,v])=>`<div class="kpi">${h(k)}<strong>${h(v)}</strong></div>`).join('')}</div>`,
 unique=L=>[...new Set(L.filter(Boolean))].sort(), fail=t=>{throw Error(t)},
 statuses=['A fazer','Em andamento','Aguardando','Concluída'], priorities=['Baixa','Normal','Alta','Urgente'],
 done=x=>x.status===statuses[3],mine=x=>x.resp===me()||x.dono===me(),
 tasks=()=>pode('tarefas')?itens('tarefa').filter(x=>mine(x)||pode('tarefas',2)):[],
 due=x=>x.prazo?x.prazo+'T'+(x.hora||'23:59')+':59':'9999',
 late=x=>!done(x)&&!!x.prazo&&new Date(due(x)).getTime()<Date.now(),
 sorted=L=>L.slice().sort((a,b)=>due(a).localeCompare(due(b))),
 dateTag=x=>`<span class="badge ${late(x)?'b-bad':'b-info'}">${x.prazo?h(br(x.prazo)+' '+(x.hora||'')):'Sem prazo'}</span>`,
 current=id=>tasks().find(x=>x.id===id)||fail('Tarefa indisponível.');
function save(x,patch={}) {
 const y={...x,...patch};
 salvarItem({...y,concluidaEm:done(y)?y.concluidaEm||now():'',autorLogin:me()});
}
function tile(x){
 const l=x.checklist||[];
 return `<button class="r6tile p${priorities.indexOf(x.prio)}" draggable="true" data-task="${h(x.id)}"><b>${h(x.titulo)}</b><span>${h(x.prio)} · ${h(x.status)}</span>${dateTag(x)}<span>${avt(x.respNome||x.resp,'u:'+x.resp)} ${h(x.respNome||x.resp)}</span><small>Itens ${l.filter(i=>i.ok).length}/${l.length} · Anexos ${(x.anexos||[]).length} · Recados ${(x.msgs||[]).length}</small></button>`;
}
function home(v){
 if(!pode('tarefas'))return;
 const section=document.createElement('div');
 v.append(section);
 function draw(){
 section.innerHTML=card('Minhas tarefas',`<div class="toolbar">${btn('create','Nova tarefa','primary')}<a href="#/tarefas">Ver todas</a></div>`+(sorted(tasks().filter(x=>mine(x)&&!done(x))).slice(0,5).map(tile).join('')||'Nenhuma tarefa aberta.'));
 bind(section,draw);
 }
 draw();
}
function bind(v,draw){
 act(v,'create',()=>form({},draw));
 each(v,'task',id=>detail(id,draw));
}
async function page(mode,id){
 const v=$('#view');v.innerHTML=sk(3);
 try{await tudo();if(!v.isConnected||!pode('tarefas')||mode===2&&!pode('tarefas',2))return;
 const team=mode===2, board=mode===1;
 v.innerHTML=`<div class="r6"><div class="toolbar">${btn('create','Nova tarefa','primary')}${field('Buscar','q')}${sel('Prioridade','prio',['',...priorities])}${sel('Status','status',['',...statuses])}${sel('Vínculo','who',['','Atribuídas a mim','Criadas por mim'])}${team?sel('Responsável','resp',['',...Array.from(new Map(tasks().map(x=>[x.resp,x.respNome||x.resp]))) ]):''}</div><div data-body></div></div>`;
 const box=$('[data-body]',v);
 function draw(){
 const f=k=>val(v,k),L=sorted(tasks().filter(x=>(mode||mine(x))&&norm([x.titulo,x.descricao,x.respNome].join(' ')).includes(norm(f('q')))&&['prio','status',...(team?['resp']:[])].every(k=>!f(k)||x[k]===f(k))&&(!f('who')||x[f('who')==='Criadas por mim'?'dono':'resp']===me())));
 const end=addD(hoje(),7-(new Date().getDay()||7)), group=x=>done(x)?5:late(x)?0:!x.prazo?4:x.prazo===hoje()?1:x.prazo<=end?2:3;
 const open=L.filter(x=>!done(x));
 box.innerHTML=kpis({'Abertas':open.length,'Atrasadas':L.filter(late).length,'Para hoje':open.filter(x=>x.prazo===hoje()).length,'Concluídas no mês':L.filter(x=>done(x)&&x.concluidaEm&&new Date(x.concluidaEm).toLocaleDateString('sv-SE').slice(0,7)===hoje().slice(0,7)).length})+
 (team?table(['Responsável','Abertas','Atrasadas','Concluídas'],unique(L.map(x=>x.resp)).map(r=>{const a=L.filter(x=>x.resp===r);return [h(a[0].respNome||r),a.filter(x=>!done(x)).length,a.filter(late).length,a.filter(done).length]})):'')+
 (board?`<div class="r6board">${statuses.map((s,i)=>`<section data-drop6="${i}"><h3>${s}</h3>${L.filter(x=>x.status===s).map(tile).join('')}</section>`).join('')}</div>`:
 ['Atrasadas','Hoje','Esta semana','Depois','Sem prazo','Concluídas'].map((s,i)=>{const a=L.filter(x=>group(x)===i);return a.length?`<details ${i===5?'':'open'}><summary>${s} (${a.length})</summary>${a.map(tile).join('')}</details>`:''}).join('')||'Nenhuma tarefa encontrada.');
 bind(box,draw);
 if(board){
 $$('[data-task]',box).forEach(b=>b.ondragstart=e=>e.dataTransfer.setData('application/x-rhc',b.dataset.task));
 $$('[data-drop6]',box).forEach(d=>{d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();const key=e.dataTransfer.getData('application/x-rhc');if(key){save(current(key),{status:statuses[d.dataset.drop6]});draw()}}});
 }
 }
 v.oninput=draw;bind(v,draw);draw();
 if(id&&tasks().some(x=>x.id===id)){history.replaceState(null,'','#/tarefas');detail(id,draw)}
 }catch(e){erroV(e)}
}


async function form(x,draw){
 const session=S.token;
 const usersList=S.usuarios||(await api('ccUsuariosLista',{})).usuarios;
 if(session!==S.token)return;
 S.usuarios=usersList;
 const users=new Map([...S.usuarios,S.user].map(u=>[u.login.toLowerCase(),u.nome]));
 if(x.resp&&!users.has(x.resp))users.set(x.resp,x.respNome);
 const m=modal(x.id?'Editar tarefa':'Nova tarefa',`<div class="r6">${field('Título','titulo',x.titulo)}${area('Descrição','descricao',x.descricao)}<div class="grid2">${sel('Responsável','resp',[...users],x.resp||me())}${sel('Status','status',statuses,x.status)}${field('Prazo','prazo',x.prazo,'date')}${field('Hora','hora',x.hora,'time')}</div>${sel('Colaborador relacionado','colab',['',...S.colabs.map(c=>[c.id,c.nome])],x.colab)}<p>Prioridade</p>${priorities.map(p=>`<label class="btn sm"><input type="radio" name="prio" value="${p}" ${p===(x.prio||'Normal')?'checked':''}>${p}</label>`).join('')}<h4>Checklist</h4><div data-list></div>${btn('add','Adicionar item')}</div>`,'Salvar',async()=>{
 const y=Object.fromEntries(['titulo','descricao','resp','status','prazo','hora','colab'].map(k=>[k,val(m,k)]));
 if(!y.titulo||y.hora&&!y.prazo)fail('Informe o título e vincule a hora a uma data.');
 const live=x.id?current(x.id):x;
 if(x.atualizadoEm!==live.atualizadoEm)fail('Tarefa alterada. Abra novamente.');
 save(live,{...y,respNome:users.get(y.resp),prio:$(':checked[type=radio]',m).value,k:'tarefa',checklist:$$('[data-row]',m).map(r=>({t:val(r,'t'),ok:$('[type=checkbox]',r).checked})).filter(i=>i.t),msgs:live.msgs||[]});draw()
 });
 function add(i={}){
 const r=document.createElement('div');r.dataset.row='';r.className='toolbar';r.innerHTML=`<input type="checkbox" ${i.ok?'checked':''}>${field('Item','t',i.t)}${btn('del','Remover')}`;act(r,'del',()=>r.remove());$('[data-list]',m).append(r)
 }
 (x.checklist||[]).forEach(add);act(m,'add',()=>add())
}
function detail(id,draw){
 const x=current(id), m=modal(x.titulo,`<div class="r6"><span class="badge b-info">${h(x.status)}</span> <span class="badge b-acc">${h(x.prio)}</span> ${dateTag(x)} <span class="badge b-ok">${h(x.respNome)}</span>
 <p class="r6text">${h(x.descricao)}</p>${h(S.colabs.find(c=>c.id===x.colab)?.nome)}
 <div class="toolbar">${statuses.map((s,i)=>s===x.status?'':btn('s'+i,i===3?'Concluir':s,i===3?'primary':'')).join('')}${btn('edit','Editar')}${pode('tarefas',2)||x.dono===me()?btn('delete','Excluir','danger'):''}</div>
 <h4>Checklist</h4>${(x.checklist||[]).map((a,i)=>`<label class="r6line"><input type="checkbox" data-check6="${i}" ${a.ok?'checked':''}> ${h(a.t)}</label>`).join('')}
 <h4>Anexos</h4><input type="file" multiple><output></output><div data-files></div>
 <h4>Recados</h4><div data-chat></div>${area('Deixar recado','msg','')}${btn('send','Enviar','primary')}</div>`,'Fechar',async()=>{});
 const live=()=>current(id);
 function refresh(){
 const t=live(),files=$('[data-files]',m);
 files.innerHTML=(t.anexos||[]).map((a,i)=>`<p>${btn('open'+i,a.nome)} ${btn('rm'+i,'Excluir')}</p>`).join('');
 (t.anexos||[]).forEach((a,i)=>{
 act(files,'open'+i,async()=>{
 const w=window.open('about:blank','_blank');if(w)w.opener=null;
 try{
 const j=await api('ccTarArqAbrir',{id:a.id}),type=j.arquivo.tipo||a.tipo||'';
 const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0))],{type:/^(application\/pdf|image\/(png|jpeg|webp|gif)|text\/plain)$/i.test(type)?type:'application/octet-stream'}));
 if(w)w.location.replace(url);else{const b=document.createElement('a');b.href=url;b.download=a.nome;b.click()}setTimeout(()=>URL.revokeObjectURL(url),120000)
 }catch(e){w?.close();throw e}
 });
 act(files,'rm'+i,()=>confirm('Excluir este arquivo?')&&change('ccTarArqExcluir',{id:a.id}))
 });
 $('[data-chat]',m).innerHTML=[...(t.msgs||[])].sort((a,b)=>a.em.localeCompare(b.em)).map(a=>`<p class="r6text"><b>${h(a.por)}</b> · ${h(new Date(a.em).toLocaleString('pt-BR'))}<br>${h(a.t)}</p>`).join('');
 draw()
 }
 async function change(action,data){
 const token=S.token;
 await taskQueue;
 if(token!==S.token)return;
 const j=await api(action,data);
 if(token!==S.token)return;
 save(live(),{anexos:j.tarefa.anexos||[]});refresh()
 }
 const input=$('[type=file]',m);
 input.onchange=()=>rodar(null,async()=>{
 const files=[...input.files],out=$('output',m);input.disabled=true;
 try{for(const [i,f] of files.entries()){
 out.textContent=`Enviando ${i+1} de ${files.length} · ${f.name}`;
 const data=await prepararArq(f);if(data.b64.length>Math.ceil(8388608/3)*4)fail('Limite de 8 MB por arquivo.');
 await change('ccTarArqEnviar',{...data,tarefa:id})
 }}finally{input.value='';input.disabled=false;out.textContent=''}
 });
 each(m,'check6',(i,b)=>{save(live(),{checklist:live().checklist.map((a,j)=>j===+i?{...a,ok:b.checked}:a)});draw()});
 act(m,'send',()=>{const t=val(m,'msg');if(t){save(live(),{msgs:[...(live().msgs||[]),{t,em:now(),por:S.user.nome,login:me()}]});$('[name=msg]',m).value='';refresh()}});
 statuses.forEach((status,i)=>act(m,'s'+i,()=>{save(live(),{status});m.remove();draw()}));
 act(m,'edit',async()=>{await form(live(),draw);m.remove()});
 act(m,'delete',async()=>{if(confirm('Excluir esta tarefa?')){await taskQueue;await excluirItem(id);m.remove();draw()}});
 refresh()
}


const tipos=['Ajuda de custo','Gratificação de função','Comissão (média)','Quebra de caixa','Insalubridade','Periculosidade','Adicional noturno (média)','Prêmio','Vale-alimentação','Plano de saúde (parte da empresa)','Outros'],
 money=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),
 round=n=>Math.round((n+Number.EPSILON)*100)/100,
 sum=(a,f)=>round(a.reduce((n,x)=>n+f(x),0)),
 access=()=>pode('salarios')&&SENS(), edit=()=>access()&&pode('salarios',2),
 setor=c=>ct(c).setor||'Sem setor',cargo=c=>ct(c).cargo||'',base=c=>numBR(ct(c).salario),
 nivel=c=>c.remun?.nivel||'',same=(a,b)=>norm(a)===norm(b),
 extra=(c,on)=>sum((c.remun?.itens||[]).filter(i=>i.recorrencia==='Mensal'&&i.naFolha===on),i=>numBR(i.valor)),
 total=c=>round(base(c)+extra(c,true)+extra(c,false)),
 mean=a=>a.length?sum(a,base)/a.length:0;
function numBR(v){
 if(typeof v==='number'&&Number.isFinite(v)&&v>=0)return round(v);
 const s=String(v??'').replace(/R\$|\s/g,'');
 if(!s)return 0;
 if(/^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/.test(s))return Number(s.replace(/\./g,'').replace(',','.'));
 if(/^\d+\.\d{1,2}$/.test(s))return Number(s);
 fail('Valor inválido. Utilize o formato 1.800,00.')
}
function changeBase(c,n,motivo,r=c.remun||{}){
 if(!edit())fail('Acesso restrito.');
 const de=base(c),hist=[...(r.hist||[])];
 if(de!==n){
 if(!motivo)fail('Selecione o motivo da alteração.');
 hist.push({data:hoje(),de,para:n,motivo,por:S.user.nome})
 }
 salvarColabBg({...c,contrato:{...ct(c),salario:money(n)},remun:{...r,hist}})
}
function payForm(c,D,draw){
 const r=c.remun||{},old=base(c);
 const m=modal('Remuneração · '+c.nome,`<div class="r6"><div class="grid2">${field('Salário-base','base',money(old))}${sel('Nível','nivel',['',...D.niveis],nivel(c))}</div>${sel('Motivo da alteração salarial','motivo',['','Reajuste','Promoção','Mérito','Enquadramento','Correção'])}<div data-list></div>${btn('add','Adicionar verba')}</div>`,'Salvar',async()=>{
 const itens=$$('[data-item6]',m).map(row=>({id:row.dataset.item6,tipo:val(row,'tipo'),desc:val(row,'desc'),valor:numBR(val(row,'valor')),naFolha:val(row,'folha')==='Sim',recorrencia:val(row,'freq')}));
 if(!S.colabs.some(b=>b.id===c.id&&base(b)===old&&JSON.stringify(b.remun)===JSON.stringify(c.remun))||base(c)!==old||!val(m,'base'))fail('Confira o salário-base e reabra o cadastro.');
 const fresh=S.colabs.find(b=>b.id===c.id);changeBase(fresh,numBR(val(m,'base')),val(m,'motivo'),{...r,nivel:val(m,'nivel'),itens});Object.assign(c,fresh);draw()
 });
 function add(i={}){
 const row=document.createElement('div');row.className='card r6 grid2';row.dataset.item6=i.id||novoId();
 row.innerHTML=sel('Tipo','tipo',tipos,i.tipo)+field('Descrição','desc',i.desc)+field('Valor','valor',money(numBR(i.valor)))+sel('Pago na folha','folha',['Sim','Não'],i.naFolha===false?'Não':'Sim')+sel('Recorrência','freq',['Mensal','Eventual'],i.recorrencia)+btn('del','Remover');
 $('[data-list]',m).append(row);act(row,'del',()=>row.remove())
 }
 (r.itens||[]).forEach(add);act(m,'add',()=>add())
}
let docsQueue=Promise.resolve();
async function salary(mode){
 const v=$('#view');v.innerHTML=sk(3);
 try{
 await tudo();if(!access()||!v.isConnected)return;
 const key='folha_cargos';
 await docsQueue;delete DOCS[key];
 let D={niveis:['I','II','III'],cargos:[],encargosPct:0,...await docGet(key)};
 if(!v.isConnected||!access())return;
 const A=ativos(S.colabs), sectors=unique(A.map(setor)),jobs=unique(A.map(cargo)),
 match=c=>D.cargos.find(j=>same(j.nome,cargo(c))&&same(j.setor,setor(c)))||D.cargos.find(j=>same(j.nome,cargo(c))&&!j.setor),
 position=c=>{const j=match(c),f=j?.faixas?.[nivel(c)];return !j?'Sem cargo cadastrado':!f?'Sem faixa':base(c)<numBR(f.min)?'Abaixo':base(c)>numBR(f.max)?'Acima':'Dentro'},
 band=f=>f?money(numBR(f.min))+' – '+money(numBR(f.max)):'Sem faixa',
 write=patch=>{
 if(!edit())fail('Acesso restrito.');
 const docsQueuePrevious=docsQueue,before=D,next={...D,...patch},token=S.token;D=next;draw();
 docsQueue=bg(async()=>{await docsQueuePrevious;if(token!==S.token)return;
 try{await docPut(key,next)}catch(e){if(D===next){D=before;DOCS[key]=before;if(v.isConnected)draw()}throw e}
 },'tabela salarial')
 };
 function draw(){
 if(!access())return;
 v.innerHTML='<div class="r6" data-sal></div>';
 const el=$('[data-sal]',v);
 if(mode===0){
 const values=A.map(base),cost=sum(A,total),charges=sum(A,c=>base(c)+extra(c,true))*numBR(D.encargosPct)/100;
 const bars=avg=>{
 const data=sectors.map(s=>{const a=A.filter(c=>setor(c)===s);return [s,avg?mean(a):sum(a,base)]});
 const max=Math.max(1,...data.map(x=>x[1]));
 return card(avg?'Média salarial por setor':'Folha-base por setor',data.map(([s,n])=>`<p>${h(s)} · R$ ${money(n)}<i class="r6bar" style="width:${100*n/max}%"></i></p>`).join(''))
 };
 el.innerHTML=kpis({'Folha-base':money(sum(A,base)),'Adicionais na folha':money(sum(A,c=>extra(c,true))),'Fora da folha':money(sum(A,c=>extra(c,false))),'Custo mensal total':money(cost+charges),'Média salarial':money(mean(A)),'Maior salário':money(Math.max(0,...values)),'Menor salário':money(values.length?Math.min(...values):0)})+
 `<p>Valores mensais em reais, apenas vínculos ativos. Encargos estimados de ${h(D.encargosPct)}% sobre a remuneração em folha.</p><div class="grid2">${bars(false)+bars(true)}</div>`+
 card('Distribuição por faixa',kpis(Object.fromEntries(['Abaixo','Dentro','Acima','Sem faixa','Sem cargo cadastrado'].map(p=>[p,A.filter(c=>position(c)===p).length]))))+
 card('Pendências de enquadramento',table(['Colaborador','Cargo','Situação'],A.filter(c=>['Abaixo','Sem cargo cadastrado','Sem faixa'].includes(position(c))).map(c=>[h(c.nome),h(cargo(c)),position(c)])));
 }else if(mode===1){
 el.innerHTML=`<div class="toolbar">${field('Buscar','q')}${sel('Setor','setor',['',...sectors])}${btn('csv','Exportar para Excel (CSV)')}</div><div data-table></div><p>Os totais mensais excluem verbas eventuais.</p><small>Pagamentos habituais feitos fora da folha podem ser considerados salário pela Justiça do Trabalho, com reflexos em FGTS, INSS, férias e 13º salário. Recomenda-se regularizar esses pagamentos ou formalizá-los como verba indenizatória quando cabível.</small>`;
 const cols=['Colaborador','Cargo','Nível','Setor','Base','Na folha','Fora da folha','Total mensal','Faixa'],row=c=>[c.nome,cargo(c),nivel(c),setor(c),...[base(c),extra(c,true),extra(c,false),total(c)].map(money),position(c)];
 let L;
 function list(){
 L=A.filter(c=>(!val(el,'setor')||setor(c)===val(el,'setor'))&&norm(c.nome+' '+cargo(c)).includes(norm(val(el,'q'))));
 $('[data-table]',el).innerHTML=table([...cols,''],L.map((c,i)=>[...row(c).slice(0,8).map(h),`<span class="badge ${{Abaixo:'b-bad',Dentro:'b-ok',Acima:'b-warn'}[position(c)]||'b-info'}">${position(c)}</span>`,edit()?btn('edit'+i,'Editar'):'']));
 L.forEach((c,i)=>act(el,'edit'+i,()=>payForm(c,D,list)))
 }
 el.oninput=list;list();act(el,'csv',()=>csv('Remuneracao',cols.map((t,i)=>[t,c=>String(row(c)[i]).replace(/^\s*[=+@-]/,"'$&")]),L))
 }else if(mode===4)simulate(el,A,sectors,jobs,draw);
 else structures(el)
 }
 function structures(el){
 const matrix=mode===3;
 const rows=D.cargos.map((j,i)=>{
 const a=A.filter(c=>match(c)===j);
 const cells=D.niveis.map(n=>{const l=a.filter(c=>nivel(c)===n);return `${band(j.faixas?.[n])}<br><small>${l.length} ocupante(s) · Média ${l.length?money(mean(l)):'—'}</small>`});
 return matrix?[h(j.nome)+' · '+h(j.setor),...cells]:card(j.nome,`CBO ${h(j.cbo)} · ${h(j.setor)} · ${a.length} ocupante(s)${cells.map((s,k)=>`<p><b>${h(D.niveis[k])}</b> · ${s}</p>`).join('')}${edit()?btn('job'+i,'Editar'):''}`)
 });
 el.innerHTML=matrix?btn('print','Imprimir')+table(['Cargo / setor',...D.niveis],rows):`<div class="toolbar">${edit()?btn('new','Novo cargo','primary')+btn('import','Cadastrar cargos a partir do quadro')+btn('levels','Configurar níveis'):''}</div><div class="grid2">${rows.join('')}</div>`;
 act(el,'print',()=>window.print());
 act(el,'import',()=>{
 const add=[];
 for(const c of A){
 if(!cargo(c)||match(c)||add.some(j=>same(j.nome,cargo(c))&&same(j.setor,setor(c))))continue;
 const l=A.filter(b=>same(cargo(b),cargo(c))&&same(setor(b),setor(c))&&base(b)>0);
 const faixas={};
 for(const n of D.niveis){
 const values=l.filter(b=>(nivel(b)||D.niveis[0])===n).map(base);
 if(values.length)faixas[n]={min:Math.min(...values),max:Math.max(...values)}
 }
 add.push({id:novoId(),nome:cargo(c),setor:setor(c),cbo:ct(c).cbo||'',descricao:'',requisitos:'',faixas})
 }
 if(!add.length)return toast('Não há cargos novos.');
 if(confirm(`Cadastrar ${add.length} cargo(s)? Salários sem nível serão usados na sugestão do primeiro nível. Revise as faixas antes de utilizá-las.`))write({cargos:D.cargos.concat(add)})
 });
 act(el,'levels',()=>modal('Configurar níveis',field('Nomes separados por vírgula','levels',D.niveis.join(', '))+field('Encargos estimados (%)','pct',D.encargosPct),'Salvar',async m=>{
 const niveis=val(m,'levels').split(',').map(s=>s.trim());
 if(niveis.some(n=>!n||['__proto__','constructor','prototype'].includes(n))||new Set(niveis.map(norm)).size!==niveis.length)fail('Níveis inválidos ou repetidos.');
 const rename=n=>niveis[D.niveis.indexOf(n)];
 const affected=S.colabs.filter(c=>nivel(c)&&D.niveis.includes(nivel(c))&&rename(nivel(c))!==nivel(c));
 if(affected.some(c=>!rename(nivel(c)))||D.cargos.some(j=>D.niveis.some(n=>!rename(n)&&j.faixas?.[n])))fail('Há ocupantes ou faixas em níveis removidos.');
 if(affected.length&&!confirm(`Renomear por posição e atualizar ${affected.length} cadastro(s)?`))fail('Operação cancelada.');
 const cargos=D.cargos.map(j=>({...j,faixas:Object.fromEntries(D.niveis.filter(n=>rename(n)&&j.faixas?.[n]).map(n=>[rename(n),j.faixas[n]]))}));
 const encargosPct=numBR(val(m,'pct'));
 affected.forEach(c=>salvarColabBg({...c,remun:{...c.remun,nivel:rename(nivel(c))}}));write({niveis,cargos,encargosPct})
 }));
 function job(j={}){
 const labels={nome:'Cargo',cbo:'CBO',setor:'Setor',descricao:'Descrição',requisitos:'Requisitos'};
 modal('Cargo e faixas',Object.entries(labels).map(([k,t])=>(['descricao','requisitos'].includes(k)?area:field)(t,k,j[k])).join('')+D.niveis.map((n,i)=>`<div class="grid2">${['min','max'].map(k=>field(n+(k==='min'?' · Mínimo':' · Máximo'),k+i,j.faixas?.[n]?.[k]??'')).join('')}</div>`).join(''),'Salvar',async m=>{
 const obj={...j,id:j.id||novoId(),faixas:{}};
 Object.keys(labels).forEach(k=>obj[k]=val(m,k));
 if(!obj.nome||D.cargos.some(b=>b.id!==j.id&&same(b.nome,obj.nome)&&same(b.setor,obj.setor)))fail('Informe um cargo único por setor.');
 D.niveis.forEach((n,i)=>{
 const a=val(m,'min'+i),b=val(m,'max'+i);
 if(!a&&!b)return;
 if(!a||!b||numBR(a)>numBR(b))fail('Confira a faixa de '+n);
 obj.faixas[n]={min:numBR(a),max:numBR(b)}
 });
 write({cargos:j.id?D.cargos.map(b=>b.id===j.id?obj:b):D.cargos.concat(obj)})
 })
 }
 act(el,'new',()=>job());D.cargos.forEach((j,i)=>act(el,'job'+i,()=>job(j)))
 }
 draw()
 }catch(e){if(v.isConnected)erroV(e)}
}


function simulate(el,A,sectors,jobs,draw){
 el.innerHTML=card('Simular reajuste',`<div class="toolbar">${field('Percentual','pct','5')}${sel('Abrangência','scope',['Todos','Setor','Cargo'])}<div data-target></div>${btn('calc','Simular','primary')}</div><div data-result></div>`)+card('Histórico de alterações',`<div class="toolbar">${field('De','from','','date')}${field('Até','until','','date')}</div><div data-history></div>`);
 const box=$('[data-result]',el),scope=()=>val(el,'scope'),filter=()=>scope()==='Todos'?'':val(el,'filter');
 function historyList(){
 const a=val(el,'from'),b=val(el,'until');
 const L=S.colabs.flatMap(c=>(c.remun?.hist||[]).map(x=>({...x,nome:c.nome}))).filter(x=>(!a||x.data>=a)&&(!b||x.data<=b)).sort((x,y)=>y.data.localeCompare(x.data));
 $('[data-history]',el).innerHTML=table(['Data','Nome','De','Para','Motivo','Por'],L.map(x=>[h(br(x.data)),h(x.nome),money(numBR(x.de)),money(numBR(x.para)),h(x.motivo),h(x.por)]))
 }
 el.oninput=e=>{
 const k=e.target.name;
 if(['from','until'].includes(k))return historyList();
 box.innerHTML='';
 if(k==='scope')$('[data-target]',el).innerHTML=scope()==='Todos'?'':sel(scope(),'filter',scope()==='Setor'?sectors:jobs)
 };
 historyList();
 act(el,'calc',()=>{
 const p=numBR(val(el,'pct')),target=filter();
 if(!p||scope()!=='Todos'&&!target)fail('Informe percentual e abrangência válidos.');
 const L=A.filter(c=>base(c)>0&&(scope()==='Todos'||(scope()==='Setor'?setor:cargo)(c)===target)).map(c=>({c,de:base(c),para:Math.round(Math.round(base(c)*100)*(10000+Math.round(p*100))/10000)/100}));
 const old=sum(A,base),diff=sum(L,x=>x.para-x.de);
 box.innerHTML=kpis({'Folha atual':money(old),'Nova folha':money(old+diff),'Impacto mensal':money(diff),'Impacto anual (× 13,33)':money(diff*13.33)})+`<p>${L.length} salário(s) com base positiva · ${h(target||'Todos')} · ${money(p)}%</p>`+(edit()&&diff?btn('apply','Aplicar reajuste','primary'):'')+table(['Colaborador','Atual','Proposto'],L.map(x=>[h(x.c.nome),money(x.de),money(x.para)]));
 act(box,'apply',()=>{
 if(!edit()||PEND||L.some(x=>!S.colabs.some(b=>b.id===x.c.id&&base(b)===x.de&&b.situacao!=='Desligado'&&cargo(b)===cargo(x.c)&&setor(b)===setor(x.c))))fail('Aguarde os salvamentos e refaça a simulação.');
 if(!confirm(`Aplicar ${money(p)}% a ${L.length} salário(s) em ${target||'Todos'}? Impacto mensal de R$ ${money(diff)}.`))return;
 L.forEach(x=>changeBase(S.colabs.find(b=>b.id===x.c.id),x.para,'Reajuste'));draw()
 })
 })
}
function notes(N){
 for(const x of tasks().filter(mine)){
 const link='#/tarefas//'+encodeURIComponent(x.id), n={i:'check',h:link,em:x.atualizadoEm||x.criadoEm,s:x.titulo};
 const own=x.autorLogin?x.autorLogin===me():x.atualizadoPor?norm(x.atualizadoPor)===norm(S.user.nome):x.dono===me();
 if(!own)N.push({...n,id:'task'+x.id+n.em,t:done(x)&&x.dono===me()?'Tarefa concluída':'Tarefa · '+x.status+' · '+(x.atualizadoPor||x.donoNome||'Equipe')});
 if(late(x)&&x.resp===me())N.push({...n,id:'late'+x.id+hoje(),em:hoje(),t:'Tarefa atrasada',silent:own&&String(n.em).startsWith(hoje())})
 }
}
let audio,timer,ready='',owner='',memory=new Set();
const soundKey=()=> 'rhc_som_'+me();
document.addEventListener('click',()=>{
 try{const Context=window.AudioContext||window.webkitAudioContext;if(Context){audio=audio||new Context();if(audio.state==='suspended')audio.resume().catch(()=>{})}}catch{}
},true);
function ring(){
 if(!audio||ls.get(soundKey())==='0')return;
 [660,880].forEach((f,i)=>{
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.14;
 o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.09,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.19);
 o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.2)
 })
}
function controls(p){
 const d=document.createElement('div');d.className='r6controls';
 function draw(){
 d.innerHTML=btn('sound','Som '+(ls.get(soundKey())==='0'?'desligado':'ligado'))+('Notification'in window&&Notification.permission!=='granted'?btn('notify','Ativar alertas no computador'):'')+'<small>Funciona com o sistema aberto, mesmo minimizado.</small>';
 act(d,'sound',()=>{ls.set(soundKey(),ls.get(soundKey())==='0'?'1':'0');draw()});
 act(d,'notify',async()=>{if(await Notification.requestPermission()!=='granted')toast('Verifique as permissões do navegador.',true);draw()})
 }
 p.insertBefore(d,$('.nl',p));draw()
}
function alerts(N){
 if(!S.token||ready!==S.token)return;
 const login=me(),key='rhc_alertadas_'+login,raw=ls.get(key);
 let seen=new Set();try{seen=new Set(JSON.parse(raw||'[]'))}catch{}
 const first=raw===null&&!memory.size;
 let stack=$('.r6alerts');
 if(!stack){stack=document.createElement('div');stack.className='r6alerts';stack.setAttribute('aria-live','polite');document.body.append(stack)}
 for(const x of N){
 if(seen.has(x.id)||memory.has(x.id))continue;
 seen.add(x.id);
 if(first||!x.nova||x.silent)continue;
 const b=document.createElement('button');b.innerHTML=ic(x.i)+`<b>${h(x.t)}</b><small>${h(x.s)}</small>`;
 function go(){
 if(!S.user||me()!==login)return;
 const k='rhc_lidas_'+login;
 ls.set(k,JSON.stringify({...JSON.parse(ls.get(k)||'{}'),[x.id]:1}));notifUI();window.focus();b.remove();
 if(location.hash===x.h)route();else location.hash=x.h
 }
 b.onclick=go;stack.append(b);setTimeout(()=>b.remove(),8000);
 try{ring();if('Notification'in window&&Notification.permission==='granted'){
 const n=new Notification('RH Construções',{body:[x.t,x.s].filter(Boolean).join('\n'),icon:'logo-r.png',tag:x.id,silent:true});n.onclick=()=>{n.close();go()}
 }}catch{}
 }
 memory=seen;ls.set(key,JSON.stringify([...seen]))
}
function synced(){
 ready=S.token;
 if(S.user?.dono&&!S.cfg.dono?.login&&owner!==S.token){
 owner=S.token;const cfg=S.cfg;
 bg(async()=>{try{await docPut('config',{...cfg,dono:{login:me(),nome:S.user.nome}})}catch(e){owner='';S.cfg=cfg;DOCS.config=cfg;throw e}},'responsável')
 }
 schedule()
}
function schedule(){clearTimeout(timer);if(S.token&&S.user)timer=setTimeout(tick,document.hidden?120000:60000)}
async function tick(){
 const token=S.token;
 if(!token||!S.user||!$('#view'))return;
 try{const changed=await sincronizar();if(S.token===token){notifUI();if(changed&&$('[data-result] .kpis')){toast('Os dados mudaram. Refaça a simulação.',true);$('[data-result]').innerHTML=''}
 if(changed||!$('.r6'))reRender()}}
 catch{}finally{schedule()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)schedule();else tick()});
function reset(){clearTimeout(timer);ready=owner='';memory.clear();$('.r6alerts')?.remove();S.usuarios=null;delete DOCS.folha_cargos}
return {page,home,salary,notes,controls,alerts,synced,reset,schedule}

})();

const PAGINAS = {
 tarefas:id=>R6.page(0,id),'tarefas/quadro':()=>R6.page(1),'tarefas/equipe':()=>R6.page(2),
 salarios:()=>R6.salary(0),'salarios/remuneracao':()=>R6.salary(1),'salarios/cargos':()=>R6.salary(2),
 'salarios/tabela':()=>R6.salary(3),'salarios/reajustes':()=>R6.salary(4),
  inicio: pgInicio, solicitacoes: pgChamados, 'solicitacoes/avisos': pgAvisos, pessoas: pgLista, 'pessoas/organograma': pgOrganograma, 'pessoas/relatorios': pgPessoasRel, documentos: pgDocs, 'documentos/pendencias': pgDocsPend, ausencias: pgCalendario, 'ausencias/ferias': pgSaldosFerias, 'ausencias/lancamentos': pgLancamentos, 'ausencias/lancadas': pgFeriasLancadas, 'ausencias/solicitacoes': pgSolicAus, ponto: pgEscala, 'ponto/ocorrencias': pgOcorrPonto, 'ponto/horarios': pgHorarios, disciplinar: pgMedidas, 'disciplinar/historico': pgHistDisc, folha: pgFolha, 'folha/fechamentos': pgFechamentos, config: pgAcessos, 'config/empresa': pgEmpresa, 'config/feriados': pgFeriados };
Object.assign(PAGINAS, { inicio: () => COL() ? pgInicioColab() : pgInicio(), 'pessoas/administracao': pgAdmAcessos, 'config/permissoes': pgPermissoes, denuncias: pgDenuncias, 'denuncias/nova': pgDenunciaNova, 'denuncias/acompanhar': pgDenunciaAcompanhar, recrutamento: pgVagas, 'recrutamento/candidatos': pgCandidatos, 'recrutamento/agenda': pgAgenda, 'recrutamento/portal': pgPortalVagas, meu: pgMeusDados, 'meu/documentos': pgMeusDocs, 'meu/ferias': pgMinhasFerias, 'meu/ocorrencias': pgMinhasOcorr, 'meu/escala': pgMinhaEscala });

/* modal */
function modal(tit, corpo, okTxt, onOk, perigo) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal"><div class="mh"><h3>${h(tit)}</h3><button class="btn ghost sm" data-x>✕</button></div><div class="mb">${corpo}</div><div class="mf"><button class="btn" data-x>Cancelar</button><button class="btn ${perigo ? 'danger' : 'primary'}" data-ok data-busy="Aguarde...">${h(okTxt)}</button></div></div>`;
  document.body.appendChild(bg);
  const fechar = () => bg.remove();
  $$('[data-x]', bg).forEach(b => b.onclick = fechar); bg.onclick = e => { if (e.target === bg) fechar(); };
  $('[data-ok]', bg).onclick = e => rodar(e.currentTarget, async () => { await onOk(bg, e.currentTarget); fechar(); });
  const f = $('input', bg); if (f) setTimeout(() => f.focus(), 50);
  return bg;
}

/* início */
(async () => {
  if (/^#\/(denuncia|acompanhar|convite|vagas|candidatura|admissao)(\/|$)/.test(location.hash)) return rotaPublica();
  if (NA_VAGAS()) return portalVagasPublico(new URLSearchParams(location.search).get('id') || '');
  if (!S.token) return telaLogin();
  if (ls.get('rhc_mini')) document.body.classList.add('mini2');
  let u = null; try { u = JSON.parse(ls.get('rhc_user') || 'null'); } catch (e) {}
  if (u) { S.user = u; cacheLer(); route(); } // abre na hora com o que já está no aparelho
  else $('#app').innerHTML = '<div style="display:grid;place-items:center;height:100vh"><span class="spin" style="width:28px;height:28px;color:var(--navy)"></span></div>';
  try { const m = await api('ccMe'); const mudou = JSON.stringify(m.user) !== JSON.stringify(S.user); S.user = m.user; ls.set('rhc_user', JSON.stringify(m.user)); if (!u || mudou) route(); if (S.user.trocar) trocarSenha(true); }
  catch (e) { if (u && !/sess|acesso|expir/i.test(e.message)) return; S.token = ''; ls.del('rhc_token'); ls.del('rhc_user'); telaLogin(/acesso/i.test(e.message) ? e.message : ''); }
})();
})();
