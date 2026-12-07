const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const revealElements = document.querySelectorAll("[data-reveal]");
if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8%", threshold: 0.08 });

  revealElements.forEach((element) => {
    element.classList.add("reveal-pending");
    revealObserver.observe(element);
  });
}

const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector(".site-nav");
if (navToggle && primaryNav) {
  primaryNav.classList.add("nav-ready");
  const closeNavigation = () => {
    navToggle.setAttribute("aria-expanded", "false");
    primaryNav.classList.remove("is-open");
  };

  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!open));
    primaryNav.classList.toggle("is-open", !open);
  });
  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNavigation();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation();
      navToggle.focus();
    }
  });
}

const siteHeader = document.querySelector("[data-header]");
const main = document.querySelector("main");
if (siteHeader && main && "IntersectionObserver" in window) {
  const headerObserver = new IntersectionObserver(([entry]) => {
    siteHeader.classList.toggle("is-scrolled", !entry.isIntersecting);
  }, { rootMargin: "-80px 0px 0px", threshold: 0 });
  headerObserver.observe(main);
}

const sectionRailLinks = document.querySelectorAll(".section-rail a");
if (sectionRailLinks.length && "IntersectionObserver" in window) {
  const highlightedLinks = [
    ...sectionRailLinks,
    ...document.querySelectorAll('.site-nav a[href^="#"]'),
  ];
  const setActiveSection = (id) => highlightedLinks.forEach((link) => {
    if (link.hash === '#' + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  setActiveSection(location.hash.slice(1) || 'home');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveSection(entry.target.id);
    });
  }, { rootMargin: "-42% 0px -52%", threshold: 0 });
  sectionRailLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) sectionObserver.observe(section);
  });
}

const heroVideo = document.querySelector("[data-hero-video]");
const heroVideoLink = document.querySelector("[data-hero-video-link]");
if (heroVideo && heroVideoLink) {
  const markHeroReady = () => heroVideoLink.classList.add("is-ended");
  heroVideo.addEventListener("ended", markHeroReady);
  if (reducedMotion.matches) markHeroReady();
}

const videos = document.querySelectorAll("video[data-autoplay]");
if (videos.length && "IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting && !reducedMotion.matches && !video.ended) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.35 });
  videos.forEach((video) => videoObserver.observe(video));
}

const lightbox = document.querySelector("[data-lightbox]");
const lightboxItems = [...document.querySelectorAll("[data-lightbox-item]")];
if (lightbox instanceof HTMLDialogElement && lightboxItems.length) {
  const lightboxImage = lightbox.querySelector("[data-lightbox-image]");
  const lightboxCaption = lightbox.querySelector("[data-lightbox-caption]");
  const lightboxCounter = lightbox.querySelector("[data-lightbox-counter]");
  const previousButton = lightbox.querySelector("[data-lightbox-previous]");
  const nextButton = lightbox.querySelector("[data-lightbox-next]");
  const closeButton = lightbox.querySelector("[data-lightbox-close]");
  let activeItems = [];
  let activeIndex = 0;
  let openingItem = null;

  const renderLightboxItem = () => {
    const item = activeItems[activeIndex];
    if (!item || !lightboxImage || !lightboxCaption || !lightboxCounter) return;
    lightboxImage.src = item.dataset.lightboxSrc || "";
    lightboxImage.alt = item.dataset.lightboxAlt || "";
    lightboxCaption.textContent = item.dataset.lightboxCaption || "";
    lightboxCounter.textContent = `${activeIndex + 1} / ${activeItems.length}`;
  };

  const moveLightbox = (step) => {
    activeIndex = (activeIndex + step + activeItems.length) % activeItems.length;
    renderLightboxItem();
  };

  lightboxItems.forEach((item) => {
    item.addEventListener("click", () => {
      const group = item.dataset.lightboxGroup;
      activeItems = lightboxItems.filter((candidate) => candidate.dataset.lightboxGroup === group);
      activeIndex = activeItems.indexOf(item);
      openingItem = item;
      renderLightboxItem();
      lightbox.showModal();
    });
    item.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      item.click();
    });
  });

  previousButton?.addEventListener("click", () => moveLightbox(-1));
  nextButton?.addEventListener("click", () => moveLightbox(1));
  closeButton?.addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      lightbox.close();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveLightbox(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveLightbox(1);
    }
  });
  lightbox.addEventListener("close", () => {
    if (openingItem?.isConnected) requestAnimationFrame(() => openingItem.focus());
  });
}

const capabilityCards = [...document.querySelectorAll(".capability-card")];
if (capabilityCards.length) {
  capabilityCards.forEach((card) => {
    card.addEventListener("toggle", () => {
      if (!card.open) return;
      capabilityCards.forEach((otherCard) => {
        if (otherCard !== card) otherCard.open = false;
      });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openCard = capabilityCards.find((card) => card.open);
    if (!openCard) return;
    openCard.open = false;
    openCard.querySelector("summary")?.focus();
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const projectSearch = document.querySelector(".project-search");
const projectSearchInput = document.querySelector("#project-search");
const projectSearchStatus = document.querySelector("#project-search-status");
const searchableProjectLinks = [...document.querySelectorAll("#project-jump [data-project-search]")];
if (projectSearch && projectSearchInput && projectSearchStatus && searchableProjectLinks.length) {
  const updateProjectMatches = () => {
    const terms = projectSearchInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const link of searchableProjectLinks) {
      const entry = (link.textContent + ' ' + link.dataset.projectSearch).toLowerCase();
      link.hidden = !terms.every((term) => entry.includes(term));
      if (!link.hidden) matches++;
    }
    projectSearchStatus.textContent = matches ? matches + (matches === 1 ? ' project' : ' projects') : "No matches. The full project list is still below.";
  };
  projectSearchInput.addEventListener("input", updateProjectMatches);
  projectSearch.hidden = false;
  updateProjectMatches();
}
