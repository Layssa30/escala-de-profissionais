(function () {
  const { esc, $, janela, aviso, dataISO, doisDig } = App;
  const SEM = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const SIT = { normal: "Atende", ausente: "Não vem", cheia: "Agenda cheia" };
  const hoje = new Date();
  let ano = hoje.getFullYear(), mes = hoje.getMonth(), filtro = "", dia = dataISO(hoje);

  // mudancas: { "2027-01-10": { p1: "ausente" } }   recados: { "2027-01-10": "texto" }
  const mudancas = App.ler("mudancas", null) || exemplo();
  const recados = App.ler("recados", {});
  function exemplo() {
    const m = {};
    let d = new Date(hoje), n = 0;
    for (let i = 0; i < 14 && n < 2; i++, d.setDate(d.getDate() + 1)) {
      const p = App.cfg.profissionais.find((x) => x.dias.includes(d.getDay()));
      if (p) m[dataISO(d)] = { [p.id]: n++ ? "cheia" : "ausente" };
    }
    return m;
  }
  const doDia = (iso) => {
    const s = new Date(iso + "T12:00").getDay();
    return App.cfg.profissionais.filter((p) => p.dias.includes(s) && (!filtro || p.id === filtro))
      .map((p) => ({ ...p, sit: (mudancas[iso] || {})[p.id] || "normal" })).sort((a, b) => a.inicio.localeCompare(b.inicio));
  };

  function render() {
    const inicio = new Date(ano, mes, 1).getDay(), qtd = new Date(ano, mes + 1, 0).getDate();
    const nomeMes = new Date(ano, mes, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    let cel = SEM.map((s) => `<div class="sem">${s}</div>`).join("") + "<span class='vazio'></span>".repeat(inicio);
    for (let d = 1; d <= qtd; d++) {
      const iso = `${ano}-${doisDig(mes + 1)}-${doisDig(d)}`, l = doDia(iso);
      cel += `<button class="dia ${iso === dataISO(hoje) ? "hoje" : ""}" aria-pressed="${iso === dia}" data-dia="${iso}" aria-label="Dia ${d}, ${l.length} na escala">
        <b>${d}</b>${recados[iso] ? "<em>Recado</em>" : ""}
        ${l.slice(0, 3).map((p) => `<span class="ficha ${p.sit}">${esc(p.nome.split(" ")[0])}</span>`).join("")}
        ${l.length > 3 ? `<small>+${l.length - 3}</small>` : ""}<i class="conta">${l.length || ""}</i></button>`;
    }
    const lista = doDia(dia);
    $("#tela").innerHTML = `<div class="escala">
      <section class="quadro"><div class="cab"><h2 class="mes">${nomeMes}</h2><div class="acoes">
        <button class="b mini" id="ant" aria-label="Mês anterior">←</button><button class="b mini" id="hj">Hoje</button><button class="b mini" id="prox" aria-label="Próximo mês">→</button>
        <select id="filtro" aria-label="Filtrar por profissional"><option value="">Toda a equipe</option>${App.cfg.profissionais.map((p) => `<option value="${esc(p.id)}" ${p.id === filtro ? "selected" : ""}>${esc(p.nome)}</option>`).join("")}</select></div></div>
        <div class="grade">${cel}</div>
        <p class="legenda"><span class="ficha normal">Atende</span><span class="ficha ausente">Não vem</span><span class="ficha cheia">Agenda cheia</span></p></section>
      <section class="quadro detalhe"><h2>${new Date(dia + "T12:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</h2>
        ${lista.map((p) => `<article class="${p.sit}"><div><strong>${esc(p.nome)}</strong><span>${esc(p.area)}, ${esc(p.local)}</span><span>${esc(p.inicio)} às ${esc(p.fim)}</span></div>
          <select data-sit="${esc(p.id)}" aria-label="Situação de ${esc(p.nome)}">${Object.entries(SIT).map(([k, v]) => `<option value="${k}" ${k === p.sit ? "selected" : ""}>${v}</option>`).join("")}</select></article>`).join("") || "<p class='dica'>Ninguém na escala neste dia.</p>"}
        <label>Recado do dia<textarea id="recado" rows="3" placeholder="Ex.: entrada pela porta lateral">${esc(recados[dia] || "")}</textarea></label>
        <button class="b cheio" id="salvar-recado">Salvar recado</button></section></div>`;
    const muda = (n) => { const d = new Date(ano, mes + n, 1); ano = d.getFullYear(); mes = d.getMonth(); render(); };
    $("#ant").onclick = () => muda(-1); $("#prox").onclick = () => muda(1);
    $("#hj").onclick = () => { ano = hoje.getFullYear(); mes = hoje.getMonth(); dia = dataISO(hoje); render(); };
    $("#filtro").onchange = (e) => { filtro = e.target.value; render(); };
    document.querySelectorAll("[data-dia]").forEach((b) => (b.onclick = () => { dia = b.dataset.dia; render(); $(`[data-dia="${dia}"]`).focus(); }));
    document.querySelectorAll("[data-sit]").forEach((s) => (s.onchange = () => {
      const m = (mudancas[dia] = mudancas[dia] || {});
      if (s.value === "normal") delete m[s.dataset.sit]; else m[s.dataset.sit] = s.value;
      App.salvar("mudancas", mudancas); render();
    }));
    $("#salvar-recado").onclick = () => {
      const t = $("#recado").value.trim();
      if (t) recados[dia] = t; else delete recados[dia];
      App.salvar("recados", recados); render(); aviso(t ? "Recado salvo." : "Recado apagado.");
    };
  }

  function editar() {
    const l = App.copia(App.cfg.profissionais);
    const desenhar = () => {
      const c = janela("Editar equipe", l.map((p, i) => `<fieldset><legend>${esc(p.nome)}</legend>
        <div class="lado"><label>Nome<input data-i="${i}" data-c="nome" value="${esc(p.nome)}"></label><label>Área<input data-i="${i}" data-c="area" value="${esc(p.area)}"></label></div>
        <label>Local<input data-i="${i}" data-c="local" value="${esc(p.local)}"></label>
        <div class="lado"><label>Início<input type="time" data-i="${i}" data-c="inicio" value="${esc(p.inicio)}"></label><label>Fim<input type="time" data-i="${i}" data-c="fim" value="${esc(p.fim)}"></label></div>
        <div class="dias">${SEM.map((s, d) => `<label><input type="checkbox" data-i="${i}" data-d="${d}" ${p.dias.includes(d) ? "checked" : ""}>${s}</label>`).join("")}</div>
        <button class="b mini" data-tirar="${i}">Remover</button></fieldset>`).join("") +
        `<div class="acoes"><button class="b" id="mais">Adicionar profissional</button><button class="b cheio" id="ok">Salvar</button></div>`);
      c.querySelectorAll("[data-c]").forEach((n) => (n.oninput = () => (l[n.dataset.i][n.dataset.c] = n.value)));
      c.querySelectorAll("[data-d]").forEach((n) => (n.onchange = () => {
        const p = l[n.dataset.i], d = +n.dataset.d;
        p.dias = n.checked ? [...p.dias, d].sort() : p.dias.filter((x) => x !== d);
      }));
      c.querySelectorAll("[data-tirar]").forEach((n) => (n.onclick = () => { l.splice(n.dataset.tirar, 1); desenhar(); }));
      $("#mais", c).onclick = () => { l.push({ id: "p" + Date.now(), nome: "Novo nome", area: "Área", local: "Sala", inicio: "08:00", fim: "12:00", dias: [1] }); desenhar(); };
      $("#ok", c).onclick = () => { filtro = ""; App.atualizar({ profissionais: l }); App.fechar(); aviso("Equipe salva."); };
    };
    desenhar();
  }
  $("#editar").onclick = editar;
  App.iniciar(render);
})();
