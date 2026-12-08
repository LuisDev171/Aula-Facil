/* Aula Fácil | dados e regras (salvos no navegador). */
var Aula = (function () {
  var K = "aula-facil-v1", D, DIA = 86400000;
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function novo() { return { cfg: { nome: "", tel: "" }, alunos: [], aulas: [], pacotes: [] }; }
  function carregar() { try { var x = JSON.parse(localStorage.getItem(K)); if (x && x.cfg && Array.isArray(x.alunos) && Array.isArray(x.aulas) && Array.isArray(x.pacotes)) return x; } catch (e) {} return novo(); }
  function salvar() { try { localStorage.setItem(K, JSON.stringify(D)); return true; } catch (e) { return false; } }
  D = carregar();
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(ts) { var d = new Date(ts); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hoje() { return iso(Date.now()); }
  function dt(s) { return new Date(s + "T12:00:00"); }
  function addDias(s, n) { return iso(dt(s).getTime() + n * DIA); }
  var SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"], MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function dataCurta(s) { var d = dt(s); return SEM[d.getDay()] + " " + pad(d.getDate()) + "/" + pad(d.getMonth() + 1); }
  function quando(s) { var h = hoje(); return s === h ? "hoje" : s === addDias(h, 1) ? "amanhã" : dataCurta(s); }
  function valida(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || "") && iso(dt(s)) === s; }
  function horaOk(h) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(h || ""); }
  function min(h) { return parseInt(h.slice(0, 2), 10) * 60 + parseInt(h.slice(3), 10); }
  function dig(t) { return String(t || "").replace(/\D/g, ""); }
  function maskFone(v) { var d = dig(v).slice(0, 11), o = ""; if (d.length > 0) o = "(" + d.slice(0, 2); if (d.length >= 3) o += ") " + d.slice(2, d.length > 10 ? 7 : 6); var c = d.length > 10 ? 7 : 6; if (d.length > c) o += "-" + d.slice(c); return o; }
  function num(v) { var t = String(v == null ? "" : v).trim(); if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", "."); var n = parseFloat(t); return isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0; }
  function rs(v) { return "R$ " + (Math.round(v * 100) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function aluno(id) { return D.alunos.find(function (a) { return a.id === id; }); }
  function aula(id) { return D.aulas.find(function (a) { return a.id === id; }); }
  function consome(a) { return a.st === "dada" || a.st === "faltou"; }
  function comprou(id) { return D.pacotes.reduce(function (s, p) { return p.aluno === id ? s + p.q : s; }, 0); }
  function usou(id) { return D.aulas.filter(function (a) { return a.aluno === id && consome(a); }).length; }
  function saldo(id) { return comprou(id) - usou(id); }
  function agendadas(id) { return D.aulas.filter(function (a) { return a.aluno === id && a.st === "agendada" && a.data >= hoje(); }).length; }

  function alunoAdd(d) { var n = String(d.nome || "").trim(); if (n.length < 2) return null; var a = { id: uid(), nome: n, resp: String(d.resp || "").trim(), tel: dig(d.tel), materia: String(d.materia || "").trim(), valor: num(d.valor), obs: String(d.obs || "").trim() }; D.alunos.push(a); salvar(); return a; }
  function alunoUpd(id, d) { var a = aluno(id), n = String(d.nome || "").trim(); if (!a || n.length < 2) return false; a.nome = n; a.resp = String(d.resp || "").trim(); a.tel = dig(d.tel); a.materia = String(d.materia || "").trim(); a.valor = num(d.valor); a.obs = String(d.obs || "").trim(); salvar(); return true; }
  function alunoDel(id) { D.alunos = D.alunos.filter(function (a) { return a.id !== id; }); D.aulas = D.aulas.filter(function (a) { return a.aluno !== id; }); D.pacotes = D.pacotes.filter(function (p) { return p.aluno !== id; }); salvar(); }
  function pacote(id, q, v) { q = parseInt(q, 10); if (!aluno(id) || !(q > 0) || q > 200) return false; D.pacotes.push({ id: uid(), aluno: id, q: q, v: num(v), data: hoje() }); salvar(); return true; }
  function conflito(data, hora, dur, ign) { var a0 = min(hora), a1 = a0 + dur; return D.aulas.find(function (x) { if (x.id === ign || x.data !== data || (x.st !== "agendada" && x.st !== "dada")) return false; var b0 = min(x.hora), b1 = b0 + x.dur; return a0 < b1 && b0 < a1; }); }
  function aulaAdd(d) {
    var al = aluno(d.aluno), dur = parseInt(d.dur, 10) || 60, sem = Math.max(1, Math.min(26, parseInt(d.sem, 10) || 1));
    if (!al) return { erro: "Escolha o aluno." };
    if (!valida(d.data)) return { erro: "Escolha a data da aula." };
    if (!horaOk(d.hora)) return { erro: "Escolha o horário." };
    if (dur < 15 || dur > 240) return { erro: "A duração deve ficar entre 15 e 240 minutos." };
    if (min(d.hora) + dur > 1440) return { erro: "A aula passa da meia-noite. Reduza a duração." };
    var novas = [];
    for (var i = 0; i < sem; i++) { var dia = addDias(d.data, i * 7), c = conflito(dia, d.hora, dur); if (c) { var o = aluno(c.aluno); return { erro: "Horário ocupado em " + dataCurta(dia) + ": " + (o ? o.nome : "outra aula") + " às " + c.hora + "." }; } novas.push({ id: uid(), aluno: al.id, data: dia, hora: d.hora, dur: dur, st: "agendada" }); }
    novas.forEach(function (x) { D.aulas.push(x); });
    if (!salvar()) { D.aulas.length -= novas.length; return { erro: "Não foi possível salvar: o espaço do navegador acabou. Baixe uma cópia em Ajustes." }; }
    return { n: novas.length };
  }
  function aulaSt(id, st) { var a = aula(id); if (!a) return; a.st = st; salvar(); }
  function aulaMove(id, data, hora) { var a = aula(id); if (!a) return { erro: "Aula não encontrada." }; if (!valida(data) || !horaOk(hora)) return { erro: "Escolha data e horário." }; if (min(hora) + a.dur > 1440) return { erro: "A aula passa da meia-noite." }; var c = conflito(data, hora, a.dur, id); if (c) { var o = aluno(c.aluno); return { erro: "Horário ocupado: " + (o ? o.nome : "outra aula") + " às " + c.hora + "." }; } a.data = data; a.hora = hora; a.st = "agendada"; salvar(); return { ok: 1 }; }
  function aulaDel(id) { D.aulas = D.aulas.filter(function (a) { return a.id !== id; }); salvar(); }
  function ord(a, b) { return a.data < b.data ? -1 : a.data > b.data ? 1 : a.hora < b.hora ? -1 : a.hora > b.hora ? 1 : 0; }
  function deHoje() { var h = hoje(); return D.aulas.filter(function (a) { return a.data === h && a.st !== "cancelada"; }).sort(ord); }
  function pendentes() { var h = hoje(); return D.aulas.filter(function (a) { return a.st === "agendada" && a.data < h; }).sort(ord); }
  function proximas(n) { var h = hoje(); return D.aulas.filter(function (a) { return a.st === "agendada" && a.data > h; }).sort(ord).slice(0, n || 8); }
  function doAluno(id) { return D.aulas.filter(function (a) { return a.aluno === id; }).sort(function (a, b) { return -ord(a, b); }); }
  function acabando() { return D.alunos.filter(function (a) { return saldo(a.id) <= 1; }); }
  function resumo() { var m = hoje().slice(0, 7), h = deHoje(); return { hoje: h.length, feitas: h.filter(function (a) { return a.st === "dada"; }).length, pend: pendentes().length, mes: D.aulas.filter(function (a) { return a.st === "dada" && a.data.slice(0, 7) === m; }).length, acabando: acabando().length }; }
  function recebidoMes() { var m = hoje().slice(0, 7), s = 0; D.pacotes.forEach(function (p) { if (p.data.slice(0, 7) === m) s += p.v; }); return Math.round(s * 100) / 100; }
  function wa(a, t) { var n = dig(a.tel); if (!n) return ""; if (n.length <= 11) n = "55" + n; return "https://wa.me/" + n + "?text=" + encodeURIComponent(t); }
  function dest(a) { return (a.resp || a.nome).split(" ")[0]; }
  function assin() { return D.cfg.nome ? " " + D.cfg.nome : ""; }
  function linkLembrete(au) { var a = aluno(au.aluno); if (!a) return ""; return wa(a, "Oi, " + dest(a) + "! Lembrete da aula" + (a.materia ? " de " + a.materia : "") + " " + quando(au.data) + " às " + au.hora + (a.resp ? " com " + a.nome.split(" ")[0] : "") + ". Se tiver algum imprevisto, me avise com antecedência para remarcarmos." + assin()); }
  function linkCobranca(a) { var v = a.valor ? " O pacote de 8 aulas fica em " + rs(a.valor * 8) + "." : ""; return wa(a, "Oi, " + dest(a) + "! O pacote de aulas " + (a.resp ? "de " + a.nome.split(" ")[0] + " " : "") + "chegou ao fim." + v + " Posso renovar para continuarmos?" + assin()); }
  function linkResumo(a) { var m = hoje().slice(0, 7), l = D.aulas.filter(function (x) { return x.aluno === a.id && x.data.slice(0, 7) === m; }), d = l.filter(function (x) { return x.st === "dada"; }).length, f = l.filter(function (x) { return x.st === "faltou"; }).length; return wa(a, "Oi, " + dest(a) + "! Resumo de " + MES[parseInt(m.slice(5), 10) - 1] + (a.resp ? " de " + a.nome.split(" ")[0] : "") + ":\n• Aulas dadas: " + d + "\n• Faltas sem aviso: " + f + "\n• Aulas que ainda restam no pacote: " + Math.max(0, saldo(a.id)) + assin()); }
  function demo() {
    D.cfg.nome = D.cfg.nome || "Prof. Luis"; D.cfg.tel = D.cfg.tel || "12992498702";
    var h = hoje(), A = {};
    [["Lucas Ribeiro", "Sandra (mãe)", "12991110021", "Matemática", 70], ["Beatriz Moura", "", "12991110022", "Inglês", 80], ["Pedro Alves", "Marcos (pai)", "12991110023", "Redação", 65], ["Marina Castro", "", "12991110024", "Física", 90]].forEach(function (x) { A[x[3]] = alunoAdd({ nome: x[0], resp: x[1], tel: x[2], materia: x[3], valor: x[4] }); });
    function P(m, q) { pacote(A[m].id, q, A[m].valor * q); }
    function L(m, off, hora, st, dur) { var d = addDias(h, off), c = conflito(d, hora, dur || 60); if (c) return; D.aulas.push({ id: uid(), aluno: A[m].id, data: d, hora: hora, dur: dur || 60, st: st }); }
    P("Matemática", 8); P("Inglês", 8); P("Redação", 4); P("Física", 4);
    [-21, -14, -7].forEach(function (o) { L("Matemática", o, "16:00", "dada"); L("Inglês", o, "17:30", "dada"); });
    L("Matemática", -1, "16:00", "dada"); L("Inglês", -4, "17:30", "dada"); L("Redação", -6, "15:00", "dada"); L("Redação", -13, "15:00", "dada"); L("Redação", -20, "15:00", "dada"); L("Redação", -27, "15:00", "faltou"); L("Física", -3, "19:00", "dada"); L("Física", -10, "19:00", "dada"); L("Física", -17, "19:00", "dada"); L("Física", -24, "19:00", "dada");
    L("Matemática", 0, "14:00", "dada"); L("Inglês", 0, "16:00", "agendada"); L("Redação", 0, "17:30", "agendada"); L("Física", 0, "19:00", "agendada");
    L("Matemática", 1, "16:00", "agendada"); L("Inglês", 3, "17:30", "agendada"); L("Redação", 7, "15:00", "agendada"); L("Matemática", 8, "16:00", "agendada");
    L("Inglês", -1, "10:00", "agendada");
    salvar();
  }
  return { D: function () { return D; }, salvar: salvar, esc: esc, iso: iso, hoje: hoje, addDias: addDias, dataCurta: dataCurta, quando: quando, valida: valida, horaOk: horaOk, dig: dig, maskFone: maskFone, num: num, rs: rs, aluno: aluno, aula: aula, saldo: saldo, comprou: comprou, usou: usou, agendadas: agendadas, alunoAdd: alunoAdd, alunoUpd: alunoUpd, alunoDel: alunoDel, pacote: pacote, aulaAdd: aulaAdd, aulaSt: aulaSt, aulaMove: aulaMove, aulaDel: aulaDel, deHoje: deHoje, pendentes: pendentes, proximas: proximas, doAluno: doAluno, acabando: acabando, resumo: resumo, recebidoMes: recebidoMes, linkLembrete: linkLembrete, linkCobranca: linkCobranca, linkResumo: linkResumo, demo: demo,
    exportar: function () { return JSON.stringify(D); },
    importar: function (t) { var x = JSON.parse(t); if (!x || !x.cfg || !Array.isArray(x.alunos) || !Array.isArray(x.aulas) || !Array.isArray(x.pacotes)) throw new Error("arquivo inválido"); D = x; salvar(); } };
})();
