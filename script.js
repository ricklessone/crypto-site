/* =========================================
   CRYPTOBASE — script.js
   Dynamic features: glossary search, mobile nav,
   back-to-top, active nav highlighting,
   ticker duplication for seamless loop
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ─── TICKER: Duplicate content for seamless infinite scroll ───────────────
  const ticker = document.getElementById('ticker');
  if (ticker) {
    ticker.innerHTML += ticker.innerHTML; // duplicate so loop is seamless
  }

  // ─── MOBILE HAMBURGER NAV ─────────────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const mainNav   = document.getElementById('mainNav');

  if (hamburger && mainNav) {
    hamburger.addEventListener('click', () => {
      mainNav.classList.toggle('open');
      hamburger.setAttribute(
        'aria-expanded',
        mainNav.classList.contains('open') ? 'true' : 'false'
      );
    });

    // Close nav when a link is clicked
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
      });
    });

    // Close nav on outside click
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !mainNav.contains(e.target)) {
        mainNav.classList.remove('open');
      }
    });
  }

  // ─── BACK TO TOP BUTTON ───────────────────────────────────────────────────
  const backToTop = document.getElementById('backToTop');

  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 600) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ─── ACTIVE NAV HIGHLIGHT ON SCROLL ──────────────────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.main-nav a');

  const observerOptions = {
    rootMargin: '-30% 0px -60% 0px',
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(s => sectionObserver.observe(s));

  // Add active style to nav via CSS class
  const navStyle = document.createElement('style');
  navStyle.textContent = `.main-nav a.active { color: var(--white); background: var(--accent-dim); }`;
  document.head.appendChild(navStyle);

  // ─── GLOSSARY LIVE SEARCH ─────────────────────────────────────────────────
  const glossarySearch = document.getElementById('glossarySearch');
  const glossaryGrid   = document.getElementById('glossaryGrid');
  const glossaryEmpty  = document.getElementById('glossaryEmpty');
  const glossItems     = document.querySelectorAll('.gloss-item');

  if (glossarySearch && glossItems.length) {
    glossarySearch.addEventListener('input', () => {
      const query = glossarySearch.value.trim().toLowerCase();
      let visible = 0;

      glossItems.forEach(item => {
        const termAttr = item.getAttribute('data-term') || '';
        const dt = item.querySelector('dt')?.textContent?.toLowerCase() || '';
        const dd = item.querySelector('dd')?.textContent?.toLowerCase() || '';
        const match = termAttr.includes(query) || dt.includes(query) || dd.includes(query);

        item.style.display = match ? '' : 'none';
        if (match) visible++;
      });

      if (glossaryEmpty) {
        glossaryEmpty.style.display = visible === 0 ? 'block' : 'none';
      }
    });
  }

  // ─── SECURITY BAR ANIMATION (animate on scroll into view) ────────────────
  const barFills = document.querySelectorAll('.bar-fill');

  if (barFills.length) {
    const barObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Width is already set inline; trigger CSS transition by briefly removing it
          const fill = entry.target;
          const targetWidth = fill.style.width;
          fill.style.width = '0%';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              fill.style.width = targetWidth;
            });
          });
          barObserver.unobserve(fill);
        }
      });
    }, { threshold: 0.5 });

    barFills.forEach(bar => barObserver.observe(bar));
  }

  // ─── SMOOTH REVEAL ON SCROLL (cards and sections) ─────────────────────────
  const revealElements = document.querySelectorAll('.card, .tl-item, .gloss-item, .coin-row:not(.header-row)');

  // Add a base style for reveal
  const revealStyle = document.createElement('style');
  revealStyle.textContent = `
    .reveal-ready {
      opacity: 0;
      transform: translateY(18px);
      transition: opacity 0.45s ease, transform 0.45s ease;
    }
    .reveal-ready.revealed {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(revealStyle);

  revealElements.forEach(el => el.classList.add('reveal-ready'));

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger by a small delay based on DOM order within parent
        const siblings = Array.from(entry.target.parentElement?.children || []);
        const idx = siblings.indexOf(entry.target);
        const delay = Math.min(idx * 50, 300);
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  // ─── GLOSSARY KEYBOARD SHORTCUT (/) to focus search ──────────────────────
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      const searchInput = document.getElementById('glossarySearch');
      if (searchInput) {
        searchInput.focus();
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    if (e.key === 'Escape') {
      const searchInput = document.getElementById('glossarySearch');
      if (searchInput && document.activeElement === searchInput) {
        searchInput.blur();
      }
    }
  });

});
