/* Parte comum aos modelos: aplica a marca, guarda dados e abre a tela Personalizar. */
(function () {
  const ID = document.documentElement.dataset.projeto;
  const memoria = {};
  const ler = (k, padrao) => {
    try { const v = localStorage.getItem(ID + ":" + k); if (v) return JSON.parse(v); } catch (e) {}
    return k in memoria ? memoria[k] : padrao;
  };
  const salvar = (k, v) => {
    memoria[k] = v;
    try { localStorage.setItem(ID + ":" + k, JSON.stringify(v)); } catch (e) {}
  };
  const copia = (o) => JSON.parse(JSON.stringify(o));
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const iniciais = (n) => n.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const doisDig = (n) => String(n).padStart(2, "0");
  const dataISO = (d) => `${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())}`;

  let cfg = { ...copia(window.CONFIG), ...ler("config", {}) };
  const ouvintes = [];

  // Escolhe texto claro ou escuro conforme o contraste com a cor de fundo.
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const textoSobre = (hex) => (1.05 / (lum(hex) + 0.05) >= (lum(hex) + 0.05) / 0.0555 ? "#ffffff" : "#14181f");

  function aplicarMarca() {
    const r = document.documentElement.style;
    r.setProperty("--principal", cfg.corPrincipal);
    r.setProperty("--destaque", cfg.corDestaque);
    r.setProperty("--sobre-principal", textoSobre(cfg.corPrincipal));
    r.setProperty("--sobre-destaque", textoSobre(cfg.corDestaque));
    // Números grandes usam a cor de destaque só quando dá para ler sobre a principal.
    const [a, b] = [lum(cfg.corPrincipal), lum(cfg.corDestaque)].sort((x, y) => y - x);
    r.setProperty("--numero", (a + 0.05) / (b + 0.05) >= 3 ? cfg.corDestaque : textoSobre(cfg.corPrincipal));
    document.title = cfg.titulo + " | " + cfg.empresa;
    const logo = /^(data:image\/|https?:|[\w./-]+$)/.test(cfg.logo || "") && cfg.logo
      ? `<img src="${esc(cfg.logo)}" alt="">` : `<span class="sigla">${esc(iniciais(cfg.empresa || "?"))}</span>`;
    $("#marca").innerHTML = `${logo}<div><strong>${esc(cfg.empresa)}</strong><span>${esc(cfg.titulo)}</span></div>`;
  }
  function atualizar(parcial) {
    cfg = { ...cfg, ...parcial };
    salvar("config", cfg);
    aplicarMarca();
    ouvintes.forEach((f) => f());
  }
  const textoConfig = () =>
    "// Tudo que muda de uma empresa para outra fica aqui.\nwindow.CONFIG = " + JSON.stringify(cfg, null, 2) + ";\n";

  function baixar(nome, texto, tipo) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([texto], { type: tipo || "text/plain" }));
    a.download = nome;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function aviso(t) {
    const n = $("#aviso"); n.textContent = t; n.classList.add("ver");
    clearTimeout(aviso.t); aviso.t = setTimeout(() => n.classList.remove("ver"), 2800);
  }
  function janela(titulo, html) {
    const d = $("#janela");
    d.innerHTML = `<header><h2>${esc(titulo)}</h2><button class="fechar" aria-label="Fechar">✕</button></header><div class="corpo">${html}</div>`;
    $(".fechar", d).onclick = () => d.close();
    if (!d.open) d.showModal();
    return $(".corpo", d);
  }

  function lerLogo(arquivo, pronto) {
    const img = new Image();
    img.onload = () => {
      const f = Math.min(1, 256 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * f)); c.height = Math.max(1, Math.round(img.height * f));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      pronto(c.toDataURL("image/png"));
    };
    img.onerror = () => aviso("Não consegui abrir essa imagem.");
    img.src = URL.createObjectURL(arquivo);
  }

  function personalizar() {
    const c = janela("Personalizar", `
      <p class="dica">Mude aqui e veja o resultado na hora. Para valer para todo mundo, baixe o <b>config.js</b> e troque o do projeto.</p>
      <label>Nome da empresa<input id="p-emp" value="${esc(cfg.empresa)}"></label>
      <label>Título da página<input id="p-tit" value="${esc(cfg.titulo)}"></label>
      <div class="lado">
        <label>Cor principal<input type="color" id="p-c1" value="${esc(cfg.corPrincipal)}"></label>
        <label>Cor de destaque<input type="color" id="p-c2" value="${esc(cfg.corDestaque)}"></label>
      </div>
      <label>Logo (PNG, JPG ou SVG)<input type="file" id="p-logo" accept="image/*"></label>
      <div class="acoes">
        <button class="b cheio" id="p-baixar">Baixar config.js</button>
        <button class="b" id="p-copiar">Copiar config.js</button>
        <button class="b" id="p-semlogo">Tirar logo</button>
        <button class="b" id="p-zerar">Voltar ao original</button>
      </div>`);
    $("#p-emp", c).oninput = (e) => atualizar({ empresa: e.target.value });
    $("#p-tit", c).oninput = (e) => atualizar({ titulo: e.target.value });
    $("#p-c1", c).oninput = (e) => atualizar({ corPrincipal: e.target.value });
    $("#p-c2", c).oninput = (e) => atualizar({ corDestaque: e.target.value });
    $("#p-logo", c).onchange = (e) => e.target.files[0] && lerLogo(e.target.files[0], (logo) => atualizar({ logo }));
    $("#p-semlogo", c).onclick = () => atualizar({ logo: "" });
    $("#p-baixar", c).onclick = () => baixar("config.js", textoConfig(), "text/javascript");
    $("#p-copiar", c).onclick = async () => {
      try { await navigator.clipboard.writeText(textoConfig()); aviso("config.js copiado."); }
      catch (e) { aviso("O navegador bloqueou a cópia. Use Baixar config.js."); }
    };
    $("#p-zerar", c).onclick = () => { atualizar(copia(window.CONFIG)); personalizar(); aviso("Voltou ao original."); };
  }

  window.App = {
    get cfg() { return cfg; }, ler, salvar, atualizar, copia, esc, $, iniciais, doisDig, dataISO,
    baixar, aviso, janela, fechar: () => $("#janela").close(),
    iniciar(render) {
      document.body.insertAdjacentHTML("beforeend", `<dialog id="janela"></dialog><div id="aviso" role="status"></div>`);
      $("#abrir-personalizar").onclick = personalizar;
      ouvintes.push(render); aplicarMarca(); render();
    },
  };
})();
