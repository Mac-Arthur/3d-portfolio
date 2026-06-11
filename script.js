/* ============================================================
   Jack — 3D Creator | script.js
   1. Intersection Observer reveal animations
   2. Magnetic portrait effect
   3. Character-by-character paragraph reveal
   4. Scroll-driven marquee movement
   5. Sticky card scaling effect
   6. Smooth scrolling navigation
   All scroll listeners are passive; continuous work runs in rAF.
============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     1. INTERSECTION OBSERVER — .fade-in reveal system
     Supports data-delay (ms), data-x (px), data-y (px)
  ============================================================ */
  const initFadeIn = () => {
    const elements = document.querySelectorAll('.fade-in');
    if (!elements.length) return;

    elements.forEach((el) => {
      const delay = el.dataset.delay || 0;
      const x = el.dataset.x;
      const y = el.dataset.y;

      el.style.setProperty('--fade-delay', `${delay}ms`);
      if (x !== undefined) el.style.setProperty('--fade-x', `${x}px`);
      if (y !== undefined) el.style.setProperty('--fade-y', `${y}px`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  };

  /* ============================================================
     2. MAGNETIC PORTRAIT EFFECT
     Strength: 3 · Activation padding: 150px
     Enter: 0.3s ease-out · Exit: 0.6s ease-in-out
  ============================================================ */
  const initMagnetic = () => {
    const img = document.getElementById('magneticPortrait');
    if (!img || prefersReducedMotion) return;

    const STRENGTH = 3;
    const PADDING = 150;

    let targetX = 0;
    let targetY = 0;
    let active = false;
    let rafId = null;

    const apply = () => {
      img.style.transform = `translate(${targetX}px, ${targetY}px)`;
      rafId = null;
    };

    const schedule = () => {
      if (rafId === null) rafId = requestAnimationFrame(apply);
    };

    document.addEventListener(
      'mousemove',
      (e) => {
        const rect = img.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const within =
          e.clientX > rect.left - PADDING &&
          e.clientX < rect.right + PADDING &&
          e.clientY > rect.top - PADDING &&
          e.clientY < rect.bottom + PADDING;

        if (within) {
          if (!active) {
            active = true;
            img.style.transition = 'transform 0.3s ease-out';
          }
          targetX = (e.clientX - cx) / STRENGTH;
          targetY = (e.clientY - cy) / STRENGTH;
          schedule();
        } else if (active) {
          active = false;
          img.style.transition = 'transform 0.6s ease-in-out';
          targetX = 0;
          targetY = 0;
          schedule();
        }
      },
      { passive: true }
    );
  };

  /* ============================================================
     3. CHARACTER-BY-CHARACTER PARAGRAPH REVEAL
     Driven by scroll progress through the About section.
  ============================================================ */
  const initCharReveal = () => {
    const paragraph = document.getElementById('aboutParagraph');
    if (!paragraph) return;

    // Split into characters (preserve words so wrapping stays natural)
    const words = paragraph.textContent.split(' ');
    paragraph.textContent = '';
    const chars = [];

    words.forEach((word, wi) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'pre';

      [...word].forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'char';
        span.textContent = ch;
        wordSpan.appendChild(span);
        chars.push(span);
      });

      paragraph.appendChild(wordSpan);
      if (wi < words.length - 1) paragraph.appendChild(document.createTextNode(' '));
    });

    if (prefersReducedMotion) {
      chars.forEach((c) => c.classList.add('lit'));
      return;
    }

    const section = document.getElementById('about');
    let litCount = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;

      // Progress: 0 when section enters viewport, 1 when its middle passes
      const raw = (vh - rect.top) / (rect.height * 0.9);
      const progress = Math.min(Math.max(raw, 0), 1);
      const target = Math.round(progress * chars.length);

      if (target === litCount) return;

      if (target > litCount) {
        for (let i = litCount; i < target; i++) chars[i].classList.add('lit');
      } else {
        for (let i = target; i < litCount; i++) chars[i].classList.remove('lit');
      }
      litCount = target;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  };

  /* ============================================================
     4. SCROLL-DRIVEN MARQUEE
     Row 1 (first 11 GIFs)  → moves RIGHT while scrolling
     Row 2 (remaining 10)   → moves LEFT while scrolling
     offset = (scrollY - sectionTop + innerHeight) * 0.3
  ============================================================ */

  // ⚠️ PLACEHOLDER URLS — replace these 21 entries with your real GIF URLs.
  const GIF_URLS = [
    'https://picsum.photos/seed/jack-g01/420/270',
    'https://picsum.photos/seed/jack-g02/420/270',
    'https://picsum.photos/seed/jack-g03/420/270',
    'https://picsum.photos/seed/jack-g04/420/270',
    'https://picsum.photos/seed/jack-g05/420/270',
    'https://picsum.photos/seed/jack-g06/420/270',
    'https://picsum.photos/seed/jack-g07/420/270',
    'https://picsum.photos/seed/jack-g08/420/270',
    'https://picsum.photos/seed/jack-g09/420/270',
    'https://picsum.photos/seed/jack-g10/420/270',
    'https://picsum.photos/seed/jack-g11/420/270',
    'https://picsum.photos/seed/jack-g12/420/270',
    'https://picsum.photos/seed/jack-g13/420/270',
    'https://picsum.photos/seed/jack-g14/420/270',
    'https://picsum.photos/seed/jack-g15/420/270',
    'https://picsum.photos/seed/jack-g16/420/270',
    'https://picsum.photos/seed/jack-g17/420/270',
    'https://picsum.photos/seed/jack-g18/420/270',
    'https://picsum.photos/seed/jack-g19/420/270',
    'https://picsum.photos/seed/jack-g20/420/270',
    'https://picsum.photos/seed/jack-g21/420/270'
  ];

  const initMarquee = () => {
    const rowRight = document.getElementById('marqueeRowRight');
    const rowLeft = document.getElementById('marqueeRowLeft');
    const section = document.getElementById('work-marquee');
    if (!rowRight || !rowLeft || !section) return;

    const buildRow = (row, urls) => {
      // Duplicate array 3 times for seamless coverage
      const tripled = [...urls, ...urls, ...urls];
      const fragment = document.createDocumentFragment();
      tripled.forEach((url, i) => {
        const img = document.createElement('img');
        img.src = url;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.className = 'marquee-tile';
        img.setAttribute('aria-hidden', 'true');
        fragment.appendChild(img);
      });
      row.appendChild(fragment);
    };

    buildRow(rowRight, GIF_URLS.slice(0, 11)); // first 11
    buildRow(rowLeft, GIF_URLS.slice(11));     // remaining 10

    if (prefersReducedMotion) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const sectionTop = section.offsetTop;
      const offset =
        (window.scrollY - sectionTop + window.innerHeight) * 0.3;

      rowRight.style.transform = `translateX(${offset - 200}px)`;
      rowLeft.style.transform = `translateX(${-(offset - 200)}px)`;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  };

  /* ============================================================
     5. STICKY CARD SCALING
     targetScale = 1 - ((totalCards - 1 - index) * 0.03)
     top offset  = index * 28px
  ============================================================ */
  const initCardStack = () => {
    const stack = document.getElementById('cardsStack');
    if (!stack) return;

    const cards = [...stack.querySelectorAll('.project-card')];
    const total = cards.length;

    // Offset each sticky card
    cards.forEach((card, index) => {
      card.style.top = `${96 + index * 28}px`;
    });

    if (prefersReducedMotion) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;

      cards.forEach((card, index) => {
        const targetScale = 1 - ((total - 1 - index) * 0.03);

        // Scale this card toward targetScale as the NEXT card
        // scrolls up to cover it.
        let coverProgress = 0;
        if (index < total - 1) {
          const nextRect = cards[index + 1].getBoundingClientRect();
          const travel = vh; // distance over which scaling occurs
          coverProgress = Math.min(
            Math.max((vh - nextRect.top) / travel, 0),
            1
          );
        }

        const scale = 1 - (1 - targetScale) * coverProgress;
        card.style.transform = `scale(${scale})`;
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  };

  /* ============================================================
     6. SMOOTH SCROLLING NAVIGATION
  ============================================================ */
  const initSmoothScroll = () => {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id.length <= 1) return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      });
    });
  };

  /* ============================================================
     INIT
  ============================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    initFadeIn();
    initMagnetic();
    initCharReveal();
    initMarquee();
    initCardStack();
    initSmoothScroll();
  });
})();
