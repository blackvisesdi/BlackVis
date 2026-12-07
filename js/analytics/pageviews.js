// GA4 só é carregado após a autorização explícita para análise.
(() => {
  const key = "blackvis-analytics-consent";
  const measurementIds = [...new Set((window.BLACKVIS_GA_MEASUREMENT_IDS || [])
    .map(id => String(id).trim())
    .filter(id => /^G-[A-Z0-9]+$/i.test(id)))];
  const publishedHosts = new Set([
    "blackvisesdi.github.io",
    "blackvis.esdi.uerj.br",
    "www.blackvis.esdi.uerj.br"
  ]);
  const canMeasure = measurementIds.length > 0 && publishedHosts.has(location.hostname);
  let enabled = false;
  let loaded = false;

  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function send(event, params) {
    if (enabled && typeof window.gtag === "function") {
      window.gtag("event", event, { ...params, send_to: "blackvis" });
    }
  }

  function start() {
    if (!canMeasure || loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    // Cada destino participa do mesmo grupo, sem page_view automático duplicado.
    measurementIds.forEach(id => window.gtag("config", id, {
      groups: "blackvis",
      send_page_view: false
    }));
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementIds[0])}`;
    tag.addEventListener("load", () => {
      // Se a escolha foi revogada enquanto o script carregava, não há acesso a enviar.
      if (!enabled) return;
      window.gtag("event", "page_view", {
        send_to: "blackvis",
        page_title: document.title,
        page_location: `${location.origin}${location.pathname}`
      });
    }, { once: true });
    document.head.append(tag);
  }

  function setChoice(accepted) {
    try { localStorage.setItem(key, accepted ? "accepted" : "rejected"); } catch { /* Escolha válida nesta página. */ }
    enabled = accepted && canMeasure;
    if (accepted) {
      measurementIds.forEach(id => { window[`ga-disable-${id}`] = false; });
      if (loaded) window.gtag("consent", "update", { analytics_storage: "granted" });
      else start();
    } else if (loaded) {
      window.gtag("consent", "update", { analytics_storage: "denied" });
      measurementIds.forEach(id => { window[`ga-disable-${id}`] = true; });
    }
    window.dispatchEvent(new CustomEvent("blackvis:consent-change", { detail: { accepted } }));
  }

  // Código do registro do acervo, usado também na consulta local do ranking.
  function profileCode(id) {
    let hash = 0xcbf29ce484222325n;
    for (const character of String(id)) {
      hash = BigInt.asUintN(64, (hash ^ BigInt(character.codePointAt(0))) * 0x100000001b3n);
    }
    return "perfil-" + hash.toString(16).padStart(16, "0");
  }

  function trackContent(node, source, action = "content_open") {
    if (!enabled || node?.id == null) return;
    const type = node.isCategory ? "adinkra" : node.isTechnique ? "tecnica" : "pessoa";
    const item = type === "pessoa" ? profileCode(node.id) : String(node.Nome || node.id);
    send(action, {
      content_type: type,
      content_item: item.slice(0, 100),
      click_source: source
    });
  }

  function trackFilter(type, value) {
    if (!enabled) return;
    send("filter_use", {
      filter_type: type,
      filter_value: String(value).slice(0, 100)
    });
  }

  window.blackvisAnalytics = { readChoice, setChoice, send, trackContent, trackFilter, profileCode };
  enabled = readChoice() === "accepted" && canMeasure;
  if (enabled) start();

  // Identifica controles por rótulos estáticos ou IDs, sem ler texto digitado.
  document.addEventListener("click", (event) => {
    if (!enabled) return;
    if (!event.isTrusted) return;
    const target = event.target.closest("button, a");
    if (!target || target.closest("#cookie-banner, #cookie-settings")) return;
    let area = "interface";
    if (target.closest(".top-nav")) area = "navegacao";
    else if (target.closest(".bottom-bar")) area = "filtros";
    else if (target.closest(".info-panel")) area = "card";
    const control = target.dataset.analyticsClick || target.id;
    send("interface_click", {
      interface_area: area,
      ...(control && { interface_control: control })
    });
  });
  let graphPress;
  document.addEventListener("pointerdown", (event) => {
    graphPress = enabled && event.button === 0 && event.target.closest("#grafico-d3 .node, #grafico-d3 .label")
      ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
  }, true);
  document.addEventListener("pointerup", (event) => {
    if (graphPress?.id === event.pointerId &&
        Math.hypot(event.clientX - graphPress.x, event.clientY - graphPress.y) <= 5) {
      send("interface_click", { interface_area: "grafo" });
    }
    graphPress = null;
  }, true);
})();
