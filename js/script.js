(() => {

  // Change header background on scroll
  function initHeaderScroll() {
    const header = document.querySelector('[data-site-header]');
    if (!header) return;
    let ticking = false;
    const update = () => { header.classList.toggle('is-scrolled', window.scrollY > 40); ticking = false; };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
  
  const detailButtons = document.querySelectorAll('[data-toggle-details]');
  
  detailButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const details = button.parentElement?.querySelector('[data-details]');
      const isHidden = details?.hasAttribute('hidden');
  
      if (!details) return;
  
      details.toggleAttribute('hidden');
      button.textContent = isHidden ? 'Hide details' : 'Show details';
    });
  });

  initHeaderScroll();
})();
