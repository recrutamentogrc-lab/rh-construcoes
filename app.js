/* RH Construções — Departamento Pessoal da R Center Casa & Construção
   Usa o mesmo login do Quadro (rh.rcentersupermercado.com.br) e o mesmo servidor (Apps Script). */
(() => {
'use strict';
const CFG = window.RHC_CONFIG || {};
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim();
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
const S = { token: ls.get('rhc_token') || '', user: null, colabs: null, em: 0, arqs: {} };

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
  bad: '<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8M16 8l-8 8"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>'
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
async function carregar(forcar) {
  if (S.colabs && !forcar && Date.now() - S.em < 60000) return S.colabs;
  const j = await api('ccListar'); S.colabs = j.colabs || []; S.em = Date.now(); return S.colabs;
}

/* ---------- cadastro (no padrão de um sistema de DP) ---------- */
const SIM_NAO = ['Sim', 'Não'], UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const SITUACOES = ['Ativo', 'Em experiência', 'Férias', 'Afastado', 'Aviso prévio', 'Desligado'];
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
    ['Cargo e remuneração', [['cargo', 'Cargo / função'], ['setor', 'Setor'], ['cbo', 'CBO'], ['salario', 'Salário base (R$)', 'money'], ['gestor', 'Gestor imediato']]],
    ['Jornada', [['jornada', 'Jornada semanal', ['44h', '42h', '40h', '36h', '30h', '25h', '20h']], ['escala', 'Escala', ['5x2', '6x1', '12x36', 'Segunda a sexta']], ['horario', 'Horário'], ['folga', 'Folga fixa']]],
    ['Benefícios', [['vt', 'Vale-transporte', SIM_NAO], ['va', 'Vale-alimentação', SIM_NAO], ['planoSaude', 'Plano de saúde', SIM_NAO], ['planoOdonto', 'Plano odontológico', SIM_NAO]]],
    ['Uniforme e EPI', [['camisa', 'Tamanho da camisa', ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG']], ['calca', 'Tamanho da calça'], ['calcado', 'Número do calçado']]],
    ['Desligamento', [['deslData', 'Data do desligamento', 'date'], ['deslTipo', 'Tipo de desligamento', ['Pedido de demissão', 'Sem justa causa', 'Com justa causa', 'Término de contrato', 'Acordo (art. 484-A)', 'Falecimento']], ['deslMotivo', 'Motivo / observação']]]] }
};
const OBRIG = [['pessoal', 'nasc'], ['pessoal', 'sexo'], ['pessoal', 'mae'], ['docs', 'cpf'], ['docs', 'rg'], ['docs', 'pis'], ['contato', 'celular'], ['contato', 'cep'], ['contato', 'logradouro'], ['banco', 'banco'], ['banco', 'conta'], ['contrato', 'admissao'], ['contrato', 'cargo'], ['contrato', 'salario']];
const completo = c => Math.round(OBRIG.filter(([s, k]) => c[s] && String(c[s][k] || '').trim()).length / OBRIG.length * 100);
const faltando = c => OBRIG.filter(([s, k]) => !(c[s] && String(c[s][k] || '').trim())).map(([s, k]) => (SECOES[s].grupos.flatMap(g => g[1]).find(x => x[0] === k) || [k, k])[1]);
const sitBadge = s => { const m = { 'Ativo': 'b-ok', 'Em experiência': 'b-info', 'Férias': 'b-acc', 'Afastado': 'b-warn', 'Aviso prévio': 'b-warn', 'Desligado': 'b-bad' }; return `<span class="badge ${m[s] || ''}">${h(s || 'Ativo')}</span>`; };
const ct = c => c.contrato || {};
const ativos = L => L.filter(c => c.situacao !== 'Desligado');
function experiencia(c) { // vencimentos do contrato de experiência
  const a = ct(c).admissao, e = ct(c).experiencia || '45 + 45 dias'; if (!a || e === 'Não se aplica') return null;
  const [p1, p2] = e === '30 + 60 dias' ? [30, 90] : e === '90 dias' ? [90, 90] : [45, 90];
  return { v1: addD(a, p1 - 1), v2: addD(a, p2 - 1) };
}

/* ---------- telas ---------- */
const ROTAS = { painel: pgPainel, colaboradores: pgLista, colaborador: pgPerfil, acessos: pgAcessos };
const PERFIS = { ADMIN: 'Administrador', DP: 'Departamento Pessoal' };
function shell(rota) {
  const adm = S.user && S.user.adm;
  const nav = [['painel', 'home', 'Painel'], ['colaboradores', 'users', 'Colaboradores']];
  const breve = [['sun', 'Férias'], ['money', 'Folha de pagamento'], ['cal', 'Escalas e ponto'], ['alert', 'Faltas e medidas']];
  $('#app').innerHTML = `<div class="app">
    <aside class="side"><div class="brand"><div class="brand-mark">RC</div><div>RH Construções<small>R Center Casa &amp; Construção</small></div></div>
      <nav class="nav">${nav.map(([k, i, t]) => `<a href="#/${k}" class="${rota === k || (k === 'colaboradores' && rota === 'colaborador') ? 'on' : ''}">${ic(i)} ${t}</a>`).join('')}
        <div class="sec">Próximas etapas</div>${breve.map(([i, t]) => `<a class="off">${ic(i)} ${t}<span class="soon">em breve</span></a>`).join('')}
        <div class="sec">Conta</div>${adm ? `<a href="#/acessos" class="${rota === 'acessos' ? 'on' : ''}">${ic('key')} Usuários e acessos</a>` : ''}${S.user.dono ? '' : `<a href="#" id="minhaSenha">${ic('shield')} Trocar minha senha</a>`}</nav>
      <div class="me"><div class="av">${h(ini(S.user.nome))}</div><div style="flex:1;min-width:0"><b>${h(titulo(S.user.nome))}</b><span style="opacity:.7">${h(S.user.login)}</span></div><button class="btn ghost sm" id="sair" title="Sair" style="color:#fff">${ic('out')}</button></div></aside>
    <main class="main" id="view"></main></div>
    <nav class="mbar">${nav.map(([k, i, t]) => `<a href="#/${k}" class="${rota === k || (k === 'colaboradores' && rota === 'colaborador') ? 'on' : ''}">${ic(i)}${t}</a>`).join('')}${adm ? `<a href="#/acessos" class="${rota === 'acessos' ? 'on' : ''}">${ic('key')}Acessos</a>` : ''}<a href="#" id="sair2">${ic('out')}Sair</a></nav>`;
  $('#sair').onclick = () => sair(); $('#sair2').onclick = e => { e.preventDefault(); sair(); };
  if ($('#minhaSenha')) $('#minhaSenha').onclick = e => { e.preventDefault(); trocarSenha(false); };
}
function route() {
  if (!S.token || !S.user) return telaLogin();
  const [r, id] = (location.hash.replace(/^#\/?/, '') || 'painel').split('/');
  const rota = ROTAS[r] ? r : 'painel';
  shell(rota); window.scrollTo(0, 0);
  ROTAS[rota](id ? decodeURIComponent(id) : '');
}
window.addEventListener('hashchange', route);
function sk(n) { return Array.from({ length: n }, () => '<div class="sk" style="height:64px;margin-bottom:10px"></div>').join(''); }

/* login */
function telaLogin(msg) {
  $('#app').innerHTML = `<div class="login">
    <div class="login-art"><div class="brand"><div class="brand-mark">RC</div><div>R Center<br><small style="font-weight:500;opacity:.75">Casa &amp; Construção</small></div></div>
      <div><h1>RH Construções</h1><p>O Departamento Pessoal da R Center Casa &amp; Construção em um só lugar: cadastro completo de cada colaborador, pasta com os documentos escaneados, admissão, aniversários e tempo de empresa.</p>
      <ul><li>${ic('users')} Cadastro no padrão do eSocial</li><li>${ic('folder')} Pasta individual com os documentos</li><li>${ic('cake')} Aniversários e tempo de empresa</li><li>${ic('clock')} Vencimento da experiência</li></ul></div>
      <small style="opacity:.6">Grupo R Center · uso interno · dados protegidos pela LGPD</small></div>
    <div class="login-box"><form class="login-card" id="fLogin"><h2>Entrar</h2><p class="muted">Entre com o login e a senha que o administrador criou para você.</p>
      ${msg ? `<div class="note" style="background:var(--bad-bg);color:var(--bad);margin-bottom:14px">${h(msg)}</div>` : ''}
      <div class="field"><label>Login</label><input class="input" name="login" autocomplete="username" required></div>
      <div class="field"><label>Senha</label><input class="input" name="senha" type="password" autocomplete="current-password" required></div>
      <button class="btn primary block" style="margin-top:6px" data-busy="Entrando...">Entrar</button></form></div></div>`;
  $('#fLogin').onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target), b = $('button', e.target); rodar(b, async () => {
    const j = await api('ccLogin', { login: fd.get('login').trim(), senha: fd.get('senha') });
    S.token = j.token; S.user = j.user; ls.set('rhc_token', j.token);
    route(); if (S.user.trocar) trocarSenha(true);
  }); };
}
function sair(expirou) { if (S.token && !expirou) api('ccSair', {}).catch(() => {}); S.token = ''; S.user = null; S.colabs = null; ls.del('rhc_token'); telaLogin(expirou ? 'Sua sessão expirou. Entre novamente.' : ''); }

/* painel */
async function pgPainel() {
  const v = $('#view');
  v.innerHTML = `<div class="top"><div><h1>Olá, ${h(titulo(S.user.nome).split(' ')[0])}</h1><div class="sub">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })} · R Center Casa &amp; Construção</div></div></div>${sk(3)}`;
  let L; try { L = await carregar(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const A = ativos(L), mes = new Date().getMonth() + 1, mm = String(mes).padStart(2, '0'), ano = new Date().getFullYear();
  const niver = A.filter(c => (c.pessoal || {}).nasc && c.pessoal.nasc.slice(5, 7) === mm).sort((a, b) => a.pessoal.nasc.slice(8).localeCompare(b.pessoal.nasc.slice(8)));
  const casa = A.filter(c => ct(c).admissao && ct(c).admissao.slice(5, 7) === mm && +ct(c).admissao.slice(0, 4) < ano).sort((a, b) => ct(a).admissao.slice(8).localeCompare(ct(b).admissao.slice(8)));
  const exp = []; A.forEach(c => { const e = experiencia(c); if (!e) return; [['1º período', e.v1], ['2º período (efetivação)', e.v2]].forEach(([t, d]) => { const n = diasAte(d); if (n != null && n >= -3 && n <= 20) exp.push({ c, t, d, n }); }); }); exp.sort((a, b) => a.n - b.n);
  const inc = A.filter(c => completo(c) < 100), admAno = L.filter(c => (ct(c).admissao || '').slice(0, 4) === String(ano)).length;
  const li = (c, dir, sub) => `<a class="li" href="#/colaborador/${encodeURIComponent(c.id)}" style="text-decoration:none;color:inherit"><div class="av">${h(ini(c.nome))}</div><div class="t"><b>${h(titulo(c.nome))}</b><span>${sub}</span></div>${dir}</a>`;
  v.innerHTML = `<div class="top"><div><h1>Olá, ${h(titulo(S.user.nome).split(' ')[0])}</h1><div class="sub">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })} · R Center Casa &amp; Construção</div></div><span class="spacer"></span><a class="btn primary" href="#/colaboradores">${ic('users')} Colaboradores</a></div>
  <div class="kpis">
    <div class="kpi"><div class="ic">${ic('users')}</div><div><b>${A.length}</b><span>colaboradores ativos</span></div></div>
    <div class="kpi g"><div class="ic">${ic('plus')}</div><div><b>${admAno}</b><span>admitidos em ${ano}</span></div></div>
    <div class="kpi o"><div class="ic">${ic('cake')}</div><div><b>${niver.length}</b><span>aniversariantes em ${MESES[mes - 1]}</span></div></div>
    <div class="kpi w"><div class="ic">${ic('alert')}</div><div><b>${inc.length}</b><span>cadastros incompletos</span></div></div>
  </div>
  ${!L.length ? `<div class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><b>Comece trazendo a equipe do Quadro</b><div class="muted">Importa as ${'pessoas'} que já estão no quadro da Casa &amp; Construção (nome, cargo, setor e admissão). Depois é só completar o cadastro de cada uma.</div></div><button class="btn primary" id="imp" data-busy="Importando...">${ic('import')} Importar do Quadro</button></div>` : ''}
  <div class="cols">
    <div class="card"><div class="card-h">${ic('cake')}<div><h3>Aniversariantes de ${MESES[mes - 1]}</h3></div></div>${niver.length ? niver.map(c => { const d = c.pessoal.nasc, hj = d.slice(8) === hoje().slice(8); return li(c, `<span class="badge ${hj ? 'b-acc' : ''}">${hj ? 'Hoje!' : d.slice(8) + '/' + mm}</span>`, `${h(titulo(ct(c).cargo || ''))} · faz ${ano - +d.slice(0, 4)} anos`); }).join('') : '<div class="empty">Ninguém faz aniversário este mês (ou falta a data de nascimento no cadastro).</div>'}</div>
    <div class="card"><div class="card-h">${ic('clock')}<div><h3>Contratos de experiência</h3><div class="sub">vencendo nos próximos 20 dias</div></div></div>${exp.length ? exp.map(x => li(x.c, `<span class="badge ${x.n < 0 ? 'b-bad' : x.n <= 5 ? 'b-warn' : ''}">${x.n < 0 ? 'venceu' : x.n === 0 ? 'hoje' : 'em ' + x.n + ' dias'}</span>`, `${x.t} · ${br(x.d)}`)).join('') : '<div class="empty">Nenhum vencimento próximo.</div>'}</div>
    <div class="card"><div class="card-h">${ic('home')}<div><h3>Tempo de empresa em ${MESES[mes - 1]}</h3></div></div>${casa.length ? casa.map(c => li(c, `<span class="badge b-info">${ct(c).admissao.slice(8)}/${mm}</span>`, `completa ${ano - +ct(c).admissao.slice(0, 4)} ano(s) de casa`)).join('') : '<div class="empty">Ninguém completa ano de casa este mês.</div>'}</div>
  </div>
  ${inc.length ? `<div class="card" style="margin-top:14px"><div class="card-h">${ic('alert')}<div><h3>Cadastros para completar</h3><div class="sub">faltam dados obrigatórios para o eSocial e a folha</div></div></div>${inc.slice(0, 12).map(c => li(c, `<div class="prog"><i style="width:${completo(c)}%"></i></div>`, 'falta: ' + h(faltando(c).slice(0, 4).join(', ')) + (faltando(c).length > 4 ? '…' : ''))).join('')}</div>` : ''}`;
  if ($('#imp')) $('#imp').onclick = e => importar(e.currentTarget);
}
async function importar(btn) { await rodar(btn, async () => { const j = await api('ccImportarQuadro'); toast(j.importados ? j.importados + ' colaborador(es) importado(s) do Quadro' : 'Todos do quadro já estavam cadastrados'); await carregar(true); route(); }); }

/* lista */
async function pgLista() {
  const v = $('#view'), f = JSON.parse(ls.get('rhc_f') || '{}'); f.q = f.q || ''; f.sit = f.sit || 'ativos'; f.setor = f.setor || '';
  v.innerHTML = `<div class="top"><div><h1>Colaboradores</h1><div class="sub">Cadastro e pasta individual de cada colaborador</div></div></div>${sk(5)}`;
  let L; try { L = await carregar(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const setores = [...new Set(L.map(c => ct(c).setor).filter(Boolean))].sort();
  v.innerHTML = `<div class="top"><div><h1>Colaboradores</h1><div class="sub">Cadastro e pasta individual de cada colaborador</div></div><span class="spacer"></span>
    <button class="btn" id="imp" data-busy="Importando..." title="Traz quem está no quadro da loja e ainda não tem cadastro">${ic('import')} Importar do Quadro</button><button class="btn" id="csv">${ic('down')} Excel</button><button class="btn primary" id="novo">${ic('plus')} Novo colaborador</button></div>
    <div class="toolbar"><input class="input search" id="q" placeholder="Buscar por nome, CPF, cargo..." value="${h(f.q)}">
      <select class="input" id="sit"><option value="ativos">Ativos</option>${SITUACOES.map(s => `<option ${f.sit === s ? 'selected' : ''}>${s}</option>`).join('')}<option value="todos">Todos</option></select>
      <select class="input" id="set"><option value="">Todos os setores</option>${setores.map(s => `<option ${f.setor === s ? 'selected' : ''}>${h(s)}</option>`).join('')}</select><span class="badge" id="n"></span></div>
    <div class="card" style="padding:6px 8px"><div class="tblw"><table class="tbl"><thead><tr><th>Colaborador</th><th>Setor</th><th>Admissão</th><th>Tempo de casa</th><th>Situação</th><th>Cadastro</th><th>Pasta</th></tr></thead><tbody id="tb"></tbody></table></div></div>`;
  $('#sit').value = f.sit;
  let R = [];
  const draw = () => {
    const q = norm(f.q), qd = f.q.replace(/\D/g, '');
    R = L.filter(c => (f.sit === 'todos' || (f.sit === 'ativos' ? c.situacao !== 'Desligado' : (c.situacao || 'Ativo') === f.sit)) && (!f.setor || ct(c).setor === f.setor) && (!q || norm([c.nome, ct(c).cargo, ct(c).setor, ct(c).matricula].join(' ')).includes(q) || (qd.length >= 3 && String((c.docs || {}).cpf || '').replace(/\D/g, '').includes(qd))));
    $('#n').textContent = R.length + ' colaborador' + (R.length === 1 ? '' : 'es');
    $('#tb').innerHTML = R.length ? R.map(c => { const p = completo(c); return `<tr class="click" data-id="${h(c.id)}"><td><div class="who"><div class="av">${h(ini(c.nome))}</div><div><b>${h(titulo(c.nome))}</b><span>${h(titulo(ct(c).cargo || 'sem cargo'))}</span></div></div></td><td>${h(titulo(ct(c).setor || '—'))}</td><td>${br(ct(c).admissao)}</td><td>${h(tempoCasa(ct(c).admissao) || '—')}</td><td>${sitBadge(c.situacao)}</td><td><div style="display:flex;align-items:center;gap:8px"><div class="prog"><i style="width:${p}%;${p < 60 ? 'background:var(--warn)' : ''}"></i></div><small class="muted">${p}%</small></div></td><td><span class="badge">${ic('folder')} ${c._arquivos || 0}</span></td></tr>`; }).join('') : `<tr><td colspan="7" class="empty">${L.length ? 'Ninguém com esses filtros.' : 'Nenhum colaborador cadastrado ainda. Use “Importar do Quadro” ou “Novo colaborador”.'}</td></tr>`;
    $$('#tb tr[data-id]').forEach(tr => tr.onclick = () => { location.hash = '#/colaborador/' + encodeURIComponent(tr.dataset.id); });
  };
  const salvaF = () => ls.set('rhc_f', JSON.stringify(f));
  $('#q').oninput = e => { f.q = e.target.value; salvaF(); draw(); };
  $('#sit').onchange = e => { f.sit = e.target.value; salvaF(); draw(); };
  $('#set').onchange = e => { f.setor = e.target.value; salvaF(); draw(); };
  $('#novo').onclick = () => novoColab();
  $('#imp').onclick = e => importar(e.currentTarget);
  $('#csv').onclick = () => exportar(R);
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
const ABAS = [['resumo', 'Resumo', 'home'], ['pessoal', 'Dados pessoais', 'users'], ['docs', 'Documentos', 'file'], ['contato', 'Contato e endereço', 'home'], ['banco', 'Bancário', 'money'], ['contrato', 'Contrato', 'shield'], ['deps', 'Dependentes', 'users'], ['pasta', 'Pasta', 'folder']];
let SUJO = false;
window.addEventListener('beforeunload', e => { if (SUJO) { e.preventDefault(); e.returnValue = ''; } });
async function pgPerfil(id) {
  const v = $('#view'); v.innerHTML = sk(4);
  let L; try { L = await carregar(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const c = L.find(x => x.id === id); if (!c) { v.innerHTML = `<div class="card empty">Cadastro não encontrado. <a href="#/colaboradores">Voltar</a></div>`; return; }
  const aba = sessionStorage.getItem('rhc_aba_' + id) || 'resumo'; SUJO = false;
  const ad = ct(c).admissao, idd = idade((c.pessoal || {}).nasc);
  v.innerHTML = `<div class="top"><a class="btn ghost sm" href="#/colaboradores">${ic('back')} Colaboradores</a><span class="spacer"></span><button class="btn" id="ficha">${ic('print')} Ficha cadastral</button>${S.user.adm ? `<button class="btn danger" id="del">${ic('trash')}</button>` : ''}</div>
  <div class="card"><div class="ph"><div class="av lg">${h(ini(c.nome))}</div><div style="min-width:0"><h2>${h(titulo(c.nome))}</h2><div class="meta">${h(titulo(ct(c).cargo || 'Cargo não informado'))}${ct(c).setor ? ' · ' + h(titulo(ct(c).setor)) : ''} ${sitBadge(c.situacao)}</div></div>
    <div class="facts"><div><span>Admissão</span><b>${br(ad)}</b></div><div><span>Tempo de casa</span><b>${h(tempoCasa(ad) || '—')}</b></div><div><span>Idade</span><b>${idd != null ? idd + ' anos' : '—'}</b></div><div><span>Cadastro</span><b>${completo(c)}%</b></div></div></div></div>
  <div class="tabs">${ABAS.map(([k, t, i]) => `<a href="#" data-aba="${k}" class="${k === aba ? 'on' : ''}">${ic(i)} ${t}${k === 'pasta' ? ` <span class="badge">${c._arquivos || 0}</span>` : ''}</a>`).join('')}</div><div id="aba"></div>`;
  $$('.tabs a').forEach(a => a.onclick = e => { e.preventDefault(); if (SUJO && !confirm('Há alterações não salvas nesta aba. Sair sem salvar?')) return; SUJO = false; sessionStorage.setItem('rhc_aba_' + id, a.dataset.aba); $$('.tabs a').forEach(x => x.classList.toggle('on', x === a)); abrirAba(c, a.dataset.aba); });
  $('#ficha').onclick = () => fichaPDF(c);
  if ($('#del')) $('#del').onclick = () => modal('Excluir cadastro', `<p>Excluir o cadastro de <b>${h(titulo(c.nome))}</b> e <b>todos os arquivos da pasta</b>? Isso não pode ser desfeito.</p><p class="muted">Para quem saiu da empresa, prefira mudar a situação para “Desligado” na aba Contrato: o histórico fica guardado.</p>`, 'Excluir definitivamente', async () => { await api('ccExcluir', { id: c.id }); S.colabs = null; toast('Cadastro excluído'); location.hash = '#/colaboradores'; }, true);
  abrirAba(c, aba);
}
function abrirAba(c, aba) {
  const el = $('#aba');
  if (aba === 'resumo') return abaResumo(c, el);
  if (aba === 'deps') return abaDeps(c, el);
  if (aba === 'pasta') return abaPasta(c, el);
  abaForm(c, aba, el);
}
function abaResumo(c, el) {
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
  if (Array.isArray(tipo)) return `<div class="field"><label for="${id}">${label}</label><select class="input" id="${id}" data-k="${k}"><option value=""></option>${tipo.map(o => `<option ${String(v) === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>`;
  const t = tipo === 'date' ? 'date' : tipo === 'email' ? 'email' : 'text', im = ['cpf', 'tel', 'cep', 'cnpj', 'money'].includes(tipo) ? 'inputmode="numeric"' : '';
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
    if (sec === 'contrato') { novo.situacao = o.situacao || 'Ativo'; delete o.situacao; ['cargo', 'setor'].forEach(k => { o[k] = String(o[k] || '').toUpperCase(); }); if (o.deslData && novo.situacao !== 'Desligado' && confirm('Há data de desligamento. Mudar a situação para “Desligado”?')) novo.situacao = 'Desligado'; }
    if (sec === 'pessoal') { if (o._nome) novo.nome = o._nome; delete o._nome; }
    novo[sec] = o;
    const j = await api('ccSalvar', { colab: novo });
    Object.assign(c, j.colab); SUJO = false; toast('Salvo'); route();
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
    $('#salvar', el).onclick = e => rodar(e.currentTarget, async () => { ler(); const bad = D.find(d => d.cpf && !cpfOk(d.cpf)); if (bad) throw new Error('CPF inválido no dependente ' + (bad.nome || '')); const novo = JSON.parse(JSON.stringify(c)); novo.deps = D.filter(d => d.nome); const j = await api('ccSalvar', { colab: novo }); Object.assign(c, j.colab); SUJO = false; toast('Dependentes salvos'); route(); });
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
  const topo = `<div class="top"><div><h1>Usuários e acessos</h1><div class="sub">Quem pode entrar no RH Construções</div></div><span class="spacer"></span><button class="btn primary" id="novoU">${ic('plus')} Criar acesso</button></div>`;
  v.innerHTML = topo + sk(2);
  let U = [], dono = '';
  const carregarU = async (op, p) => { const r = await api(op || 'ccUsuarios', p || {}); U = r.usuarios || []; dono = r.dono || ''; };
  try { await carregarU(); } catch (e) { v.innerHTML = `<div class="card empty">${h(e.message)}</div>`; return; }
  const draw = () => {
    v.innerHTML = topo + `<div class="card"><div class="tblw"><table class="tbl"><thead><tr><th>Pessoa</th><th>Login</th><th>Perfil</th><th>Situação</th><th>Último acesso</th><th></th></tr></thead><tbody>
      <tr><td><div class="who"><div class="av">${h(ini(S.user.dono ? S.user.nome : 'Dono'))}</div><div><b>${h(S.user.dono ? titulo(S.user.nome) : 'Dono do sistema')}</b><span>entra com o login e a senha do Quadro</span></div></div></td><td class="mono">${h(dono)}</td><td><span class="badge b-acc">Dono</span></td><td><span class="badge b-ok">Ativo</span></td><td>—</td><td></td></tr>
      ${U.map(u => `<tr><td><div class="who"><div class="av">${h(ini(u.nome))}</div><div><b>${h(titulo(u.nome))}</b><span>criado em ${new Date(u.criadoEm).toLocaleDateString('pt-BR')}${u.trocar ? ' · vai trocar a senha no 1º acesso' : ''}</span></div></div></td><td class="mono">${h(u.login)}</td><td><span class="badge ${u.perfil === 'ADMIN' ? 'b-info' : ''}">${h(PERFIS[u.perfil] || u.perfil)}</span></td><td>${u.ativo ? '<span class="badge b-ok">Ativo</span>' : '<span class="badge b-bad">Desativado</span>'}</td><td>${u.ultimoAcesso ? new Date(u.ultimoAcesso).toLocaleString('pt-BR').slice(0, 17) : 'nunca entrou'}</td><td style="white-space:nowrap"><button class="btn sm" data-ed="${h(u.login)}">${ic('edit')} Editar</button></td></tr>`).join('')}</tbody></table></div>
      ${U.length ? '' : '<div class="empty">Por enquanto só você tem acesso. Use “Criar acesso” para liberar outra pessoa.</div>'}</div>
      <div class="note" style="margin-top:14px">${ic('shield')} Você cria o login e uma senha provisória e passa para a pessoa. No primeiro acesso, o sistema pede para ela criar a senha dela.</div>`;
    $('#novoU').onclick = () => formU(null);
    $$('[data-ed]').forEach(b => b.onclick = () => formU(U.find(x => x.login === b.dataset.ed)));
  };
  const formU = u => {
    const m = modal(u ? 'Editar acesso' : 'Criar acesso', `<div class="field"><label>Nome completo</label><input class="input" id="uN" value="${h(u ? titulo(u.nome) : '')}"></div>
      <div class="grid2"><div class="field"><label>Login</label><input class="input mono" id="uL" value="${h(u ? u.login : '')}" ${u ? 'disabled' : ''} placeholder="ex.: jaiane" autocapitalize="off"></div>
      <div class="field"><label>Perfil</label><select class="input" id="uP">${Object.entries(PERFIS).map(([k, t]) => `<option value="${k}" ${(u ? u.perfil : 'DP') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <div class="field"><label>${u ? 'Nova senha provisória (deixe em branco para manter)' : 'Senha provisória'}</label><input class="input" id="uS" type="text" autocomplete="new-password" placeholder="mínimo 6 caracteres"></div>
      ${u ? `<label class="chk"><input type="checkbox" id="uA" ${u.ativo ? 'checked' : ''}> Acesso ativo</label>` : ''}
      <div class="muted" style="font-size:12px;margin-top:6px"><b>Administrador</b>: tudo, inclusive criar acessos e excluir cadastros. <b>Departamento Pessoal</b>: cadastros e pastas, sem mexer nos acessos.</div>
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
  if (!S.token) return telaLogin();
  $('#app').innerHTML = '<div style="display:grid;place-items:center;height:100vh"><span class="spin" style="width:28px;height:28px;color:var(--navy)"></span></div>';
  try { const m = await api('ccMe'); S.user = m.user; route(); if (S.user.trocar) trocarSenha(true); } catch (e) { S.token = ''; ls.del('rhc_token'); telaLogin(/acesso/i.test(e.message) ? e.message : ''); }
})();
})();
