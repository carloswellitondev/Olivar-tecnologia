/**
 * OLIVAR Tecnologia — Script principal
 * =========================================================
 * Configure abaixo os canais oficiais da empresa antes de publicar.
 */
const OLIVAR_CONFIG = {
  // Substitua pelo número oficial no formato DDI + DDD + Número (apenas dígitos).
  // Exemplo real: "5511999999999"
  whatsappNumber: "5500000000000",
  whatsappPlaceholder: "5500000000000",
  whatsappDefaultMessage:
    "Olá, equipe da OLIVAR Tecnologia! Gostaria de conversar sobre uma solução digital para minha empresa.",

  // Substitua pelo e-mail comercial oficial da empresa.
  businessEmail: "contato@exemplo-olivar.com.br",

  // Substitua pelas URLs oficiais das redes sociais quando estiverem disponíveis.
  socialLinks: {
    linkedin: "",
    instagram: "",
  },
};

(() => {
  "use strict";

  const DESKTOP_BREAKPOINT = "(min-width: 60rem)";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* =========================================================
     UTILITÁRIOS
     ========================================================= */
  const toastRegion = document.getElementById("toast-region");
  let toastTimer = null;

  function showToast(message) {
    if (!toastRegion) return;
    window.clearTimeout(toastTimer);
    toastRegion.innerHTML = "";
    const toast = document.createElement("div");
    toast.className = "toast-message";
    toast.textContent = message;
    toastRegion.appendChild(toast);

    toastTimer = window.setTimeout(() => {
      toastRegion.innerHTML = "";
    }, 4000);
  }

  function buildWhatsAppUrl(customMessage) {
    const digits = OLIVAR_CONFIG.whatsappNumber.replace(/\D/g, "");
    const text = encodeURIComponent(customMessage || OLIVAR_CONFIG.whatsappDefaultMessage);
    return `https://wa.me/${digits}?text=${text}`;
  }

  function isWhatsAppPlaceholder() {
    const digits = OLIVAR_CONFIG.whatsappNumber.replace(/\D/g, "");
    return !digits || digits === OLIVAR_CONFIG.whatsappPlaceholder;
  }

  /* =========================================================
     HIDRATAÇÃO DE CANAIS CONFIGURÁVEIS
     ========================================================= */
  function initConfigurableChannels() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    document.querySelectorAll("[data-email-link]").forEach((link) => {
      link.setAttribute("href", `mailto:${OLIVAR_CONFIG.businessEmail}`);
      link.textContent = OLIVAR_CONFIG.businessEmail;
    });

    document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
      link.setAttribute("href", buildWhatsAppUrl());
      link.addEventListener("click", (event) => {
        if (isWhatsAppPlaceholder()) {
          event.preventDefault();
          showToast(
            "WhatsApp em modo placeholder. Defina OLIVAR_CONFIG.whatsappNumber em js/script.js."
          );
        }
      });
    });

    document.querySelectorAll("[data-social]").forEach((link) => {
      const network = link.getAttribute("data-social");
      const url = OLIVAR_CONFIG.socialLinks[network];
      if (url) {
        link.setAttribute("href", url);
      } else {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          const label = network === "linkedin" ? "LinkedIn" : "Instagram";
          showToast(
            `Perfil do ${label} em modo placeholder. Configure OLIVAR_CONFIG.socialLinks.${network} em js/script.js.`
          );
        });
      }
    });

    document.querySelectorAll("[data-copy-email]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(OLIVAR_CONFIG.businessEmail);
          showToast(`E-mail ${OLIVAR_CONFIG.businessEmail} copiado.`);
        } catch {
          showToast(`E-mail comercial: ${OLIVAR_CONFIG.businessEmail}`);
        }
      });
    });
  }

  /* =========================================================
     HEADER STICKY & MENU MOBILE
     ========================================================= */
  function initNavigation() {
    const header = document.getElementById("topo");
    const menuToggle = document.getElementById("menu-toggle");
    const navPanel = document.getElementById("primary-nav-panel");
    const desktopMq = window.matchMedia(DESKTOP_BREAKPOINT);

    if (header) {
      const updateHeaderScroll = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 16);
      };
      updateHeaderScroll();
      window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    }

    if (!menuToggle || !navPanel) return;

    const closeMenu = (restoreFocus = false) => {
      navPanel.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu de navegação");
      if (restoreFocus) {
        menuToggle.focus();
      }
    };

    const openMenu = () => {
      navPanel.classList.add("is-open");
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Fechar menu de navegação");
    };

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      if (isOpen) closeMenu(false);
      else openMenu();
    });

    navPanel.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => {
        if (!desktopMq.matches) {
          closeMenu(false);
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navPanel.classList.contains("is-open")) {
        closeMenu(true);
      }
    });

    document.addEventListener("click", (event) => {
      if (
        !desktopMq.matches &&
        navPanel.classList.contains("is-open") &&
        !navPanel.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu(false);
      }
    });

    desktopMq.addEventListener("change", (event) => {
      if (event.matches) {
        closeMenu(false);
      }
    });
  }

  /* =========================================================
     SCROLLSPY (CSS scroll-target-group + IntersectionObserver)
     ========================================================= */
  function initScrollspy() {
    const navLinks = Array.from(document.querySelectorAll(".nav-list .nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    if (!navLinks.length || !sections.length) return;

    const supportsScrollTargetGroup =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("scroll-target-group: auto");

    if (supportsScrollTargetGroup) {
      const syncAriaCurrent = () => {
        const currentLink = document.querySelector(".nav-list .nav-link:target-current");
        navLinks.forEach((link) => {
          link.setAttribute("aria-current", link === currentLink ? "true" : "false");
        });
      };
      syncAriaCurrent();
      document.addEventListener("scrollend", syncAriaCurrent, { passive: true });
      return;
    }

    const setActiveLink = (sectionId) => {
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${sectionId}`;
        link.classList.toggle("target-current", isActive);
        link.setAttribute("aria-current", isActive ? "true" : "false");
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-45% 0px -45% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
    setActiveLink(sections[0].id);
  }

  /* =========================================================
     ANIMAÇÕES DE ENTRADA (IntersectionObserver)
     ========================================================= */
  function initRevealAnimations() {
    const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!revealItems.length) return;

    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("reveal-enabled");

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -36px 0px",
      }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* =========================================================
     MODAIS: CONTATO E EXEMPLOS DEMONSTRATIVOS
     ========================================================= */
  const DEMO_PROJECTS = {
    web: {
      title: "Desenvolvimento de plataformas web",
      description:
        "Exemplo demonstrativo de arquitetura web institucional e aplicacional projetada para oferecer clareza de marca, acessibilidade e carregamento rápido.",
      items: [
        "Estrutura semântica responsiva orientada a conversão B2B.",
        "Identidade visual personalizada com tipografia e tokens consistentes.",
        "Otimização técnica para SEO, desempenho e leitura em múltiplos dispositivos.",
      ],
      topic: "Desenvolvimento Web",
    },
    erp: {
      title: "Sistemas de gestão empresarial",
      description:
        "Exemplo demonstrativo de sistema corporativo sob medida desenhado para consolidar fluxos internos e apoiar decisões operacionais.",
      items: [
        "Módulos alinhados às regras de negócio da empresa, sem excessos.",
        "Controle granular de perfis de usuário e rastreabilidade de ações.",
        "Painéis gerenciais claros com exportação e organização de dados.",
      ],
      topic: "Sistemas Personalizados",
    },
    automacao: {
      title: "Automação e integração de processos",
      description:
        "Exemplo demonstrativo de camada de integração entre ferramentas e APIs para eliminar retrabalho manual e conectar operações.",
      items: [
        "Sincronização segura entre plataformas via APIs REST e webhooks.",
        "Rotinas automatizadas com tratamento de falhas e registro de logs.",
        "Redução de gargalos operacionais entre equipes e sistemas legados.",
      ],
      topic: "Soluções em Nuvem",
    },
  };

  function setupBackdropDismiss(dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  function initDialogs() {
    const contactDialog = document.getElementById("contact-dialog");
    const projectDialog = document.getElementById("project-dialog");
    const contactForm = document.getElementById("contact-form");
    const formFeedback = document.getElementById("form-feedback");
    const sendEmailBtn = document.getElementById("send-email-btn");
    const topicSelect = document.getElementById("contact-topic");

    if (contactDialog) {
      setupBackdropDismiss(contactDialog);
    }
    if (projectDialog) {
      setupBackdropDismiss(projectDialog);
    }

    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dialog = btn.closest("dialog");
        if (dialog) dialog.close();
      });
    });

    const openContactDialog = (preselectedTopic) => {
      if (!contactDialog) return;
      if (preselectedTopic && topicSelect) {
        topicSelect.value = preselectedTopic;
      }
      if (formFeedback) {
        formFeedback.textContent = "";
      }
      contactDialog.showModal();
    };

    document.querySelectorAll("[data-open-contact]").forEach((trigger) => {
      trigger.addEventListener("click", () => openContactDialog());
    });

    // Modal de detalhes dos exemplos demonstrativos
    let activeDemoTopic = "Desenvolvimento Web";
    const projectTitle = document.getElementById("project-dialog-title");
    const projectDesc = document.getElementById("project-dialog-description");
    const projectItems = document.getElementById("project-dialog-items");
    const projectToContact = document.getElementById("project-to-contact");

    document.querySelectorAll("[data-project-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-project-modal");
        const data = DEMO_PROJECTS[key];
        if (!data || !projectDialog) return;

        activeDemoTopic = data.topic;
        if (projectTitle) projectTitle.textContent = data.title;
        if (projectDesc) projectDesc.textContent = data.description;
        if (projectItems) {
          projectItems.innerHTML = "";
          data.items.forEach((text) => {
            const li = document.createElement("li");
            li.textContent = text;
            projectItems.appendChild(li);
          });
        }
        projectDialog.showModal();
      });
    });

    if (projectToContact && projectDialog) {
      projectToContact.addEventListener("click", () => {
        projectDialog.close();
        openContactDialog(activeDemoTopic);
      });
    }

    // Submissão do formulário de contato (WhatsApp / E-mail)
    const getComposedMessage = () => {
      const name = document.getElementById("contact-name")?.value.trim() || "";
      const company = document.getElementById("contact-company")?.value.trim() || "";
      const topic = topicSelect?.value || "Soluções OLIVAR";
      const message = document.getElementById("contact-message")?.value.trim() || "";

      if (!name || !message) {
        if (formFeedback) {
          formFeedback.textContent = "Por favor, preencha seu nome e sua mensagem antes de continuar.";
        }
        return null;
      }

      const companyInfo = company ? ` (${company})` : "";
      return {
        name,
        topic,
        fullText: `Olá, equipe OLIVAR Tecnologia! Meu nome é ${name}${companyInfo}. Interesse: ${topic}. Mensagem: ${message}`,
      };
    };

    if (contactForm) {
      contactForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const composed = getComposedMessage();
        if (!composed) return;

        if (isWhatsAppPlaceholder()) {
          if (formFeedback) {
            formFeedback.textContent =
              "Mensagem validada. Configure OLIVAR_CONFIG.whatsappNumber em js/script.js para abrir o WhatsApp real.";
          }
          showToast("Configure o número de WhatsApp em js/script.js.");
          return;
        }

        const url = buildWhatsAppUrl(composed.fullText);
        window.open(url, "_blank", "noopener,noreferrer");
        if (formFeedback) {
          formFeedback.textContent = "Redirecionando para o WhatsApp da OLIVAR Tecnologia...";
        }
      });
    }

    if (sendEmailBtn) {
      sendEmailBtn.addEventListener("click", () => {
        const composed = getComposedMessage();
        if (!composed) return;

        const subject = encodeURIComponent(`Contato comercial — ${composed.topic}`);
        const body = encodeURIComponent(composed.fullText);
        window.location.href = `mailto:${OLIVAR_CONFIG.businessEmail}?subject=${subject}&body=${body}`;
        if (formFeedback) {
          formFeedback.textContent = `Preparando e-mail para ${OLIVAR_CONFIG.businessEmail}...`;
        }
      });
    }
  }

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  document.addEventListener("DOMContentLoaded", () => {
    initConfigurableChannels();
    initNavigation();
    initScrollspy();
    initRevealAnimations();
    initDialogs();
  });
})();
