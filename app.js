(() => {
  const slides = [...document.querySelectorAll(".slide")];
  const previousButton = document.querySelector(".previous");
  const nextButton = document.querySelector(".next");
  const currentLabel = document.querySelector(".slide-count b");
  const progressBar = document.querySelector(".progress-track span");
  const overview = document.querySelector(".overview");
  const overviewGrid = document.querySelector(".overview-grid");
  const overviewToggle = document.querySelector(".overview-toggle");
  const overviewClose = document.querySelector(".overview-close");
  let currentIndex = 0;

  const slideTitles = [
    "Um vaso que cuida",
    "O desafio e a proposta",
    "Como o sistema funciona",
    "Lógica de irrigação",
    "Experimento de energia",
    "Resultados do protótipo",
    "Limitações e próximos passos"
  ];

  const overviewCards = slideTitles.map((title, index) => {
    const button = document.createElement("button");
    button.className = "overview-card";
    button.type = "button";
    button.innerHTML = `<span>${String(index + 1).padStart(2, "0")} / 07</span><b>${title}</b>`;
    button.addEventListener("click", () => {
      showSlide(index);
      setOverview(false);
    });
    overviewGrid.append(button);
    return button;
  });

  function showSlide(index) {
    const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === nextIndex);
      slide.classList.toggle("is-before", slideIndex < nextIndex);
      slide.setAttribute("aria-hidden", String(slideIndex !== nextIndex));
    });
    currentIndex = nextIndex;
    currentLabel.textContent = String(currentIndex + 1).padStart(2, "0");
    progressBar.style.width = `${((currentIndex + 1) / slides.length) * 100}%`;
    previousButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex === slides.length - 1;
    overviewCards.forEach((card, cardIndex) => card.classList.toggle("active", cardIndex === currentIndex));
    history.replaceState(null, "", currentIndex === 0 ? "#inicio" : `#slide-${currentIndex + 1}`);
  }

  function setOverview(open) {
    overview.classList.toggle("is-open", open);
    overview.setAttribute("aria-hidden", String(!open));
    if (open) overviewCards[currentIndex].focus();
    else overviewToggle.focus();
  }

  previousButton.addEventListener("click", () => showSlide(currentIndex - 1));
  nextButton.addEventListener("click", () => showSlide(currentIndex + 1));
  overviewToggle.addEventListener("click", () => setOverview(true));
  overviewClose.addEventListener("click", () => setOverview(false));
  overview.addEventListener("click", event => {
    if (event.target === overview) setOverview(false);
  });

  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (overview.classList.contains("is-open")) {
      if (event.key === "Escape") setOverview(false);
      return;
    }
    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      showSlide(currentIndex + 1);
    } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      showSlide(currentIndex - 1);
    } else if (event.key.toLowerCase() === "g") {
      setOverview(true);
    } else if (event.key.toLowerCase() === "f") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    } else if (event.key === "Escape") {
      if (document.fullscreenElement) document.exitFullscreen?.();
    }
  });

  let touchStartX = 0;
  document.querySelector(".slides").addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });
  document.querySelector(".slides").addEventListener("touchend", event => {
    const delta = event.changedTouches[0].screenX - touchStartX;
    if (Math.abs(delta) > 60) showSlide(currentIndex + (delta < 0 ? 1 : -1));
  }, { passive: true });

  const initialSlide = Number(location.hash.match(/^#slide-(\d+)$/)?.[1]);
  showSlide(initialSlide > 0 ? initialSlide - 1 : 0);
})();
