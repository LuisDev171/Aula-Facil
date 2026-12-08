(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = Aula.esc, rs = Aula.rs, app = $("#app");
  var S = { tab: "hoje", aid: null, uid: null, form: null, toastT: null };
  var ST = { agendada: ["Agendada", ""], dada: ["Dada", "ok"], faltou: ["Faltou", "red"], cancelada: ["Cancelada", "red"] };

  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(S.toastT); S.toastT = setTimeout(function () { t.hidden = true; }, 3500); }
  function marca(tab) { $$("#abas button").forEach(function (b) { if (b.dataset.tab === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }); }
  function ir(tab) { S.tab = tab; S.aid = null; S.uid = null; S.form = null; marca(tab); pinta(); window.scrollTo(0, 0); }
  function pinta() {
    $("#negocio").textContent = Aula.D().cfg.nome || "";
    if (S.form) return S.form.t === "aula" ? telaFormAula() : telaFormAluno(S.form.id);
    if (S.aid) return telaAula(Aula.aula(S.aid)); if (S.uid) return telaAluno(Aula.aluno(S.uid));
    ({ hoje: telaHoje, alunos: telaAlunos, ajustes: telaAjustes })[S.tab]();
  }
  function tagSt(a) { if (a.st === "agendada" && a.data < Aula.hoje()) return '<span class="tag red">Marcar</span>'; var s = ST[a.st]; return '<span class="tag ' + s[1] + '">' + s[0] + '</span>'; }
  function linhaAula(a, quando) {
    var al = Aula.aluno(a.aluno); if (!al) return "";
    var cls = a.st === "dada" ? " ok" : a.st === "faltou" || a.st === "cancelada" ? " nao" : "";
    var bt = a.st === "agendada" ? '<button type="button" class="mini" data-dada="' + a.id + '" aria-label="Marcar aula de ' + esc(al.nome) + ' como dada">Dada</button>' : "";
    return '<div class="row"><button type="button" class="item" data-aula="' + a.id + '"><span class="hora' + cls + '">' + a.hora + '</span><span class="tx"><b>' + esc(al.nome) + '</b><small>' + (al.materia ? esc(al.materia) + " · " : "") + a.dur + " min" + (quando ? " · " + Aula.dataCurta(a.data) : "") + '</small></span>' + (a.st === "agendada" && a.data >= Aula.hoje() ? "" : tagSt(a)) + '</button>' + bt + '</div>';
  }
  /* ---------- Hoje ---------- */
  function telaHoje() {
    var r = Aula.resumo(), h = Aula.deHoje(), pe = Aula.pendentes(), pr = Aula.proximas(6), vazio = !Aula.D().alunos.length;
    app.innerHTML = '<section class="cards"><div class="num"><b>' + r.feitas + "/" + r.hoje + '</b><span>aulas de hoje</span></div><div class="num"><b>' + r.mes + '</b><span>dadas no mês</span></div><div class="num ' + (r.acabando ? "bad" : "") + '"><b>' + r.acabando + '</b><span>pacote acabando</span></div></section>' +
      '<div class="topo2"><h1>Agenda</h1><button type="button" class="btn primary" data-novaaula>Nova aula</button></div>' +
      (pe.length ? '<h2 class="sec bad">Aulas para marcar</h2>' + pe.map(function (a) { return linhaAula(a, true); }).join("") : "") +
      (h.length ? '<h2 class="sec">Hoje</h2>' + h.map(function (a) { return linhaAula(a); }).join("") : (vazio ? "" : '<h2 class="sec">Hoje</h2><div class="vazio"><p>Nenhuma aula hoje.</p></div>')) +
      (pr.length ? '<h2 class="sec">Próximas</h2>' + pr.map(function (a) { return linhaAula(a, true); }).join("") : "") +
      (vazio ? '<div class="vazio"><b>Comece cadastrando um aluno</b><p>Depois é só agendar as aulas, ou veja o app com exemplos.</p><div class="bt" style="justify-content:center"><button type="button" class="btn primary" data-novoaluno>Novo aluno</button><button type="button" class="btn" data-demo>Ver com exemplos</button></div></div>' : "");
  }
  /* ---------- Aula ---------- */
  function telaAula(a) {
    if (!a) { S.aid = null; return pinta(); } var al = Aula.aluno(a.aluno), lk = Aula.linkLembrete(a);
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Voltar</button></div>' +
      '<section class="bloco cab"><div class="topo2"><h1>' + esc(al.nome) + '</h1>' + tagSt(a) + '</div><p>' + Aula.dataCurta(a.data) + ' às ' + a.hora + ' · ' + a.dur + ' min' + (al.materia ? ' · ' + esc(al.materia) : '') + '</p><p>Aulas que restam no pacote: <b>' + Math.max(0, Aula.saldo(al.id)) + '</b></p></section>' +
      '<div class="acoes">' + (a.st !== "dada" ? '<button type="button" class="btn primary" data-st="dada">Aula dada</button>' : '') + (a.st !== "faltou" ? '<button type="button" class="btn" data-st="faltou">Aluno faltou (sem aviso)</button>' : '') + (a.st !== "agendada" ? '<button type="button" class="btn" data-st="agendada">Voltar para agendada</button>' : '') + (lk && a.st === "agendada" ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(lk) + '">Enviar lembrete no WhatsApp</a>' : '') + '</div>' +
      '<section class="bloco"><h2>Remarcar</h2><form id="fMov" autocomplete="off"><div class="dupla"><label>Nova data<input id="m-d" type="date" value="' + a.data + '"></label><label>Horário<input id="m-h" type="time" value="' + a.hora + '"></label></div><p class="erro" id="erro" role="alert"></p><button class="btn block" type="submit">Remarcar aula</button></form></section>' +
      '<div class="acoes">' + (a.st !== "cancelada" ? '<button type="button" class="btn perigo" data-st="cancelada">Cancelar aula</button>' : '') + '<button type="button" class="btn leve perigo" data-delaula>Excluir registro</button></div>';
  }
  /* ---------- Alunos ---------- */
  function telaAlunos() {
    var l = Aula.D().alunos;
    app.innerHTML = '<div class="topo2"><h1>Alunos</h1><button type="button" class="btn primary" data-novoaluno>Novo aluno</button></div>' +
      (l.length ? l.map(function (a) { var s = Aula.saldo(a.id); return '<button type="button" class="item" data-aluno="' + a.id + '"><span class="tx"><b>' + esc(a.nome) + '</b><small>' + (a.materia ? esc(a.materia) : "Sem matéria") + (a.valor ? " · " + rs(a.valor) + " por aula" : "") + '</small></span><span class="tag ' + (s <= 0 ? "red" : s === 1 ? "saldo" : "") + '">' + (s <= 0 ? "Sem saldo" : s + (s === 1 ? " aula" : " aulas")) + '</span></button>'; }).join("") : '<div class="vazio"><b>Nenhum aluno cadastrado</b><p>Cadastre o primeiro aluno para agendar aulas.</p><button type="button" class="btn" data-demo>Ver com exemplos</button></div>');
  }
  function telaAluno(a) {
    if (!a) { S.uid = null; return pinta(); }
    var s = Aula.saldo(a.id), hist = Aula.doAluno(a.id).slice(0, 6), kc = Aula.linkCobranca(a), kr = Aula.linkResumo(a);
    app.innerHTML = '<div class="bar"><button type="button" class="btn" data-voltar>← Alunos</button></div>' +
      '<section class="bloco cab"><div class="topo2"><h1>' + esc(a.nome) + '</h1><button type="button" class="btn leve" data-edaluno>Editar</button></div><p>' + (a.materia ? esc(a.materia) : "") + (a.valor ? " · " + rs(a.valor) + " por aula" : "") + '</p>' + (a.resp ? '<p>Responsável: ' + esc(a.resp) + '</p>' : '') + (a.tel ? '<p>' + esc(Aula.maskFone(a.tel)) + '</p>' : '') + (a.obs ? '<p>' + esc(a.obs) + '</p>' : '') + '</section>' +
      '<section class="bloco"><h2>Pacote de aulas</h2><div class="tres"><div><b>' + Aula.comprou(a.id) + '</b><span>compradas</span></div><div><b>' + Aula.usou(a.id) + '</b><span>usadas</span></div><div><b>' + Math.max(0, s) + '</b><span>restam</span></div></div>' +
      '<form id="fPac" class="dupla" autocomplete="off"><label>Aulas<input id="p-q" inputmode="numeric" value="8"></label><label>Valor pago (R$)<input id="p-v" inputmode="decimal" value="' + (a.valor ? String(a.valor * 8).replace(".", ",") : "") + '"></label><button class="btn primary" type="submit" style="grid-column:1/-1">Registrar pacote recebido</button></form></section>' +
      '<div class="acoes"><button type="button" class="btn primary" data-novaaula="' + a.id + '">Agendar aula</button>' + (kr ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(kr) + '">Enviar resumo do mês</a>' : '') + (kc && s <= 1 ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(kc) + '">Cobrar renovação no WhatsApp</a>' : '') + '</div>' +
      '<section class="bloco"><h2>Últimas aulas</h2>' + (hist.length ? hist.map(function (x) { return '<div class="lin"><span>' + Aula.dataCurta(x.data) + ' · ' + x.hora + '</span>' + tagSt(x) + '</div>'; }).join("") : '<p class="dica">Nenhuma aula ainda.</p>') + '</section>';
  }
  /* ---------- Formulários ---------- */
  function telaFormAluno(id) {
    var a = id ? Aula.aluno(id) : { nome: "", resp: "", tel: "", materia: "", valor: "", obs: "" };
    app.innerHTML = '<form id="fAl" novalidate autocomplete="off"><div class="bar"><button type="button" class="btn" data-cancel>← Cancelar</button></div><section class="bloco"><h2>' + (id ? "Editar aluno" : "Novo aluno") + '</h2><label>Nome do aluno<input id="a-n" maxlength="80" value="' + esc(a.nome) + '"></label><label>Responsável (se for menor)<input id="a-r" maxlength="80" value="' + esc(a.resp) + '"></label><label>WhatsApp (do aluno ou do responsável)<input id="a-t" inputmode="tel" value="' + esc(Aula.maskFone(a.tel)) + '" placeholder="(12) 99999-9999"></label><div class="dupla"><label>Matéria<input id="a-m" maxlength="40" value="' + esc(a.materia) + '" placeholder="Ex.: Inglês"></label><label>Valor por aula (R$)<input id="a-v" inputmode="decimal" value="' + (a.valor === "" || !a.valor ? "" : String(a.valor).replace(".", ",")) + '"></label></div><label>Observações<textarea id="a-o" rows="2" maxlength="300">' + esc(a.obs) + '</textarea></label></section><p class="erro" id="erro" role="alert"></p><button class="btn primary block" type="submit">Salvar</button>' + (id ? '<button type="button" class="btn perigo block" data-delaluno>Excluir aluno</button>' : '') + '</form>';
  }
  function telaFormAula() {
    var al = Aula.D().alunos, h = Aula.hoje();
    if (!al.length) { app.innerHTML = '<div class="bar"><button type="button" class="btn" data-cancel>← Voltar</button></div><div class="vazio"><b>Cadastre um aluno primeiro</b><p>Para agendar uma aula, o app precisa saber para quem.</p><button type="button" class="btn primary" data-novoaluno>Novo aluno</button></div>'; return; }
    app.innerHTML = '<form id="fAu" novalidate autocomplete="off"><div class="bar"><button type="button" class="btn" data-cancel>← Cancelar</button></div><section class="bloco"><h2>Nova aula</h2><label>Aluno<select id="u-a">' + al.map(function (a) { return '<option value="' + a.id + '"' + (S.form.aluno === a.id ? " selected" : "") + '>' + esc(a.nome) + '</option>'; }).join("") + '</select></label><div class="dupla"><label>Data<input id="u-d" type="date" value="' + h + '"></label><label>Horário<input id="u-h" type="time" value="16:00"></label></div><div class="dupla"><label>Duração<select id="u-u"><option value="30">30 min</option><option value="45">45 min</option><option value="60" selected>1 hora</option><option value="90">1h30</option><option value="120">2 horas</option></select></label><label>Repetir toda semana<select id="u-s"><option value="1">Só esta aula</option><option value="4">Por 4 semanas</option><option value="8">Por 8 semanas</option><option value="12">Por 12 semanas</option></select></label></div></section><p class="erro" id="erro" role="alert"></p><button class="btn primary block" type="submit">Agendar</button></form>';
  }
  /* ---------- Ajustes ---------- */
  function telaAjustes() {
    var c = Aula.D().cfg;
    app.innerHTML = '<section class="bloco"><h2>Seus dados</h2><form id="fCfg" autocomplete="off"><label>Seu nome ou nome da aula<input id="c-n" value="' + esc(c.nome) + '" placeholder="Ex.: Prof. Ana"></label><label>WhatsApp<input id="c-t" inputmode="tel" value="' + esc(Aula.maskFone(c.tel)) + '" placeholder="(12) 99999-9999"></label><button class="btn primary block" type="submit">Salvar</button></form></section>' +
      '<section class="bloco"><h2>Dados</h2><p class="dica" style="margin-bottom:10px">Recebido em pacotes neste mês: <b>' + rs(Aula.recebidoMes()) + '</b></p><div class="grupo"><button type="button" class="btn" data-demo>Carregar exemplos</button><button type="button" class="btn" data-exp>Baixar cópia</button><label class="btn" tabindex="0">Restaurar cópia<input type="file" id="imp" accept="application/json" hidden></label></div><p class="dica">Os dados ficam só neste aparelho. Baixe uma cópia de vez em quando. O app controla aulas e pacotes que você registra; ele não cobra nem confirma Pix.</p></section>';
  }
  /* ---------- Eventos ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a"); if (!b || b.disabled) return; var d = b.dataset;
    if (d.tab) return ir(d.tab);
    if (d.novaaula !== undefined) { S.form = { t: "aula", aluno: d.novaaula || null }; S.uid = null; S.aid = null; pinta(); return window.scrollTo(0, 0); }
    if (d.novoaluno !== undefined) { S.form = { t: "aluno" }; pinta(); return window.scrollTo(0, 0); }
    if (d.edaluno !== undefined) { S.form = { t: "aluno", id: S.uid }; pinta(); return window.scrollTo(0, 0); }
    if (d.cancel !== undefined) { S.form = null; return pinta(); }
    if (d.voltar !== undefined) { S.aid = null; S.uid = null; return pinta(); }
    if (d.aula) { S.aid = d.aula; pinta(); return window.scrollTo(0, 0); }
    if (d.aluno) { S.uid = d.aluno; pinta(); return window.scrollTo(0, 0); }
    if (d.dada) { Aula.aulaSt(d.dada, "dada"); pinta(); return toast("Aula marcada como dada."); }
    if (d.st) { if (d.st === "cancelada" && !confirm("Cancelar esta aula? Ela não gasta aula do pacote.")) return; Aula.aulaSt(S.aid, d.st); pinta(); return toast(d.st === "dada" ? "Aula marcada como dada." : d.st === "faltou" ? "Falta registrada. A aula foi descontada do pacote." : d.st === "cancelada" ? "Aula cancelada." : "Aula voltou para agendada."); }
    if (d.delaula !== undefined) { if (confirm("Excluir o registro desta aula? Não dá para desfazer.")) { Aula.aulaDel(S.aid); S.aid = null; pinta(); toast("Aula excluída."); } return; }
    if (d.delaluno !== undefined) { var a = Aula.aluno(S.form.id); if (confirm("Excluir " + a.nome + " e todo o histórico de aulas e pacotes? Não dá para desfazer.")) { Aula.alunoDel(a.id); S.form = null; S.uid = null; pinta(); toast("Aluno excluído."); } return; }
    if (d.demo !== undefined) { Aula.demo(); toast("Exemplos carregados."); S.tab = "hoje"; marca("hoje"); S.aid = S.uid = S.form = null; return pinta(); }
    if (d.exp !== undefined) { var x = document.createElement("a"); x.href = URL.createObjectURL(new Blob([Aula.exportar()], { type: "application/json" })); x.download = "aula-facil-copia.json"; document.body.appendChild(x); x.click(); setTimeout(function () { URL.revokeObjectURL(x.href); x.remove(); }, 500); }
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var id = e.target.id, er = $("#erro");
    if (id === "fAu") { var r = Aula.aulaAdd({ aluno: $("#u-a").value, data: $("#u-d").value, hora: $("#u-h").value, dur: $("#u-u").value, sem: $("#u-s").value }); if (r.erro) { er.textContent = r.erro; return; } S.form = null; S.uid = null; pinta(); toast(r.n === 1 ? "Aula agendada." : r.n + " aulas agendadas."); }
    else if (id === "fAl") { var dd = { nome: $("#a-n").value, resp: $("#a-r").value, tel: $("#a-t").value, materia: $("#a-m").value, valor: $("#a-v").value, obs: $("#a-o").value }, fid = S.form.id, ok = fid ? Aula.alunoUpd(fid, dd) : Aula.alunoAdd(dd); if (!ok) { er.textContent = "Digite o nome do aluno."; return; } S.form = null; if (!fid) S.tab = "alunos"; if (fid) S.uid = fid; marca(S.tab); pinta(); toast("Aluno salvo."); }
    else if (id === "fMov") { var m = Aula.aulaMove(S.aid, $("#m-d").value, $("#m-h").value); if (m.erro) { er.textContent = m.erro; return; } pinta(); toast("Aula remarcada."); }
    else if (id === "fPac") { if (Aula.pacote(S.uid, $("#p-q").value, $("#p-v").value)) { pinta(); toast("Pacote registrado."); } else toast("Digite a quantidade de aulas."); }
    else if (id === "fCfg") { var c = Aula.D().cfg; c.nome = $("#c-n").value.trim(); c.tel = Aula.dig($("#c-t").value); Aula.salvar(); pinta(); toast("Salvo."); }
  });
  document.addEventListener("input", function (e) { var t = e.target; if (t.id === "a-t" || t.id === "c-t") t.value = Aula.maskFone(t.value); });
  document.addEventListener("change", function (e) { var t = e.target; if (t.id === "imp" && t.files[0]) { var r = new FileReader(); r.onload = function () { try { Aula.importar(r.result); toast("Cópia restaurada."); pinta(); } catch (err) { toast("Arquivo inválido."); } }; r.readAsText(t.files[0]); } });
  ir("hoje");
})();
