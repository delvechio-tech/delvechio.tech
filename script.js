const header = document.querySelector("[data-header]");
const menuButton = document.querySelector("[data-menu-button]");
const mobileMenu = document.querySelector("[data-mobile-menu]");

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 12);
};

const revealHeroTitle = () => {
  const heroTitle = document.getElementById("hero-title");
  heroTitle?.classList.add("reveal-active");
};

const setupScrollReveal = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("active");

        if (entry.target.querySelector(".text-reveal-content")) {
          entry.target.classList.add("reveal-active");
        }

        observer.unobserve(entry.target);
      });
    },
    {
      root: null,
      rootMargin: "0px",
      threshold: 0.15,
    },
  );

  document.querySelectorAll(".reveal").forEach((element) => {
    observer.observe(element);
  });
};

const setupFlashlightCards = () => {
  document.querySelectorAll(".flashlight-card").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
    });
  });
};

const setupMobileMenu = () => {
  menuButton?.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      menuButton?.setAttribute("aria-expanded", "false");
    });
  });
};


const pushTrackingEvent = (payload) => {
  if (!window.dtMedindo) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
};

const setupTrackingEvents = () => {
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest("a[href]");

    if (!link) return;

    const href = link.getAttribute("href") || "";
    const normalizedHref = href.toLowerCase();
    const isWhatsapp =
      normalizedHref.includes("wa.me/") ||
      normalizedHref.includes("api.whatsapp.com") ||
      normalizedHref.includes("web.whatsapp.com");

    const isAgenda =
      normalizedHref.includes("calendar.app.google") ||
      normalizedHref.includes("calendar.google.com/calendar/appointments");

    if (isAgenda) {
      pushTrackingEvent({
        event: "click_agendamento",
        click_text: link.textContent.replace(/\s+/g, " ").trim().slice(0, 120),
        page_path: window.location.pathname,
        lead_intent: "diagnostico",
      });
      pushTrackingEvent({
        event: "generate_lead",
        lead_source: "agenda",
        lead_intent: "diagnostico",
        page_path: window.location.pathname,
      });
      return;
    }

    if (!isWhatsapp) return;

    const linkText = link.textContent.replace(/\s+/g, " ").trim();
    const decodedHref = (() => {
      try {
        return decodeURIComponent(href);
      } catch {
        return href;
      }
    })();
    const hasDiagnosticIntent = /diagn[óo]stico/i.test(`${linkText} ${decodedHref}`);

    pushTrackingEvent({
      event: "click_whatsapp",
      click_text: linkText.slice(0, 120),
      page_path: window.location.pathname,
      whatsapp_destination: href.split("?")[0],
      lead_intent: hasDiagnosticIntent ? "diagnostico" : "whatsapp",
    });

    if (hasDiagnosticIntent) {
      pushTrackingEvent({
        event: "generate_lead",
        lead_source: "whatsapp",
        lead_intent: "diagnostico",
        page_path: window.location.pathname,
      });
    }
  });
};

/* Aviso de cookies: a medição do Google só carrega depois do "Aceitar".
   A escolha fica no navegador por 12 meses. */
const COOKIES_CHAVE = "dt-cookies";
const COOKIES_VALIDADE = 365 * 24 * 60 * 60 * 1000;

const lerEscolhaCookies = () => {
  try {
    const salvo = JSON.parse(localStorage.getItem(COOKIES_CHAVE));
    return salvo && Date.now() - salvo.data < COOKIES_VALIDADE ? salvo.escolha : null;
  } catch {
    return null;
  }
};

const guardarEscolhaCookies = (escolha) => {
  try {
    localStorage.setItem(COOKIES_CHAVE, JSON.stringify({ escolha, data: Date.now() }));
  } catch {
    /* navegador sem armazenamento: o aviso volta na próxima página */
  }
};

const apagarCookiesDeMedicao = () => {
  const dominio = window.location.hostname.replace(/^www\./, "");
  document.cookie.split(";").forEach((item) => {
    const nome = item.split("=")[0].trim();
    if (!/^_(ga|gid|gat|gcl)/.test(nome)) return;
    ["", `; domain=${dominio}`, `; domain=.${dominio}`].forEach((onde) => {
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${onde}`;
    });
  });
};

const iniciarMedicao = () => {
  if (typeof window.dtMedir !== "function") return;
  if (document.readyState === "complete") window.dtMedir();
  else window.addEventListener("load", window.dtMedir, { once: true });
};

const setupCookies = () => {
  if (typeof window.dtMedir !== "function") return;

  const raiz = (document.querySelector(".brand")?.getAttribute("href") || "").startsWith("..") ? "../" : "";
  const aviso = document.createElement("section");
  aviso.className = "cookies";
  aviso.hidden = true;
  aviso.setAttribute("aria-label", "Aviso de cookies");
  aviso.innerHTML = `
    <p>Usamos cookies para entender como o site é visitado e melhorar a página. Você escolhe. <a href="${raiz}privacidade/">Saiba mais</a></p>
    <div class="cookies-botoes">
      <button type="button" data-escolha="sim">Aceitar</button>
      <button type="button" data-escolha="nao">Recusar</button>
    </div>`;
  document.body.append(aviso);

  aviso.addEventListener("click", (event) => {
    const escolha = event.target.closest("[data-escolha]")?.dataset.escolha;
    if (!escolha) return;
    guardarEscolhaCookies(escolha);
    aviso.hidden = true;
    if (escolha === "sim") {
      iniciarMedicao();
    } else {
      const estavaMedindo = window.dtMedindo;
      apagarCookiesDeMedicao();
      if (estavaMedindo) window.location.reload();
    }
  });

  document.querySelectorAll("[data-cookies-abrir]").forEach((botao) => {
    botao.addEventListener("click", () => {
      aviso.hidden = false;
      aviso.querySelector("button").focus();
    });
  });

  const escolha = lerEscolhaCookies();
  if (escolha === "sim") iniciarMedicao();
  else if (escolha !== "nao") aviso.hidden = false;
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {
  if (prefersReducedMotion) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("active", "reveal-active"));
    document.getElementById("hero-title")?.classList.add("reveal-active");
  }

  revealHeroTitle();

  updateHeader();
  setupScrollReveal();
  setupFlashlightCards();
  setupMobileMenu();
  setupTrackingEvents();
  setupCookies();
});

window.addEventListener("scroll", updateHeader, { passive: true });
