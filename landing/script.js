// ============================================================
//  1. Typing Effect — Hero subtitle
// ============================================================
(function initTypingEffect() {
  const target = document.getElementById('typed-text');
  if (!target) return;

  const fullText = 'Smarter studying, powered by AI.';
  let index = 0;

  function type() {
    if (index <= fullText.length) {
      target.textContent = fullText.slice(0, index);
      index++;
      setTimeout(type, 50);
    }
  }

  type();
})();

// ============================================================
//  2. FAQ Accordion — Click to expand/collapse
// ============================================================
(function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', () => {
      // Close all other items
      faqItems.forEach((other) => {
        if (other !== item && other.classList.contains('open')) {
          other.classList.remove('open');
        }
      });

      // Toggle current item
      item.classList.toggle('open');

      // Update aria-expanded
      const isOpen = item.classList.contains('open');
      question.setAttribute('aria-expanded', isOpen);
    });
  });
})();

// ============================================================
//  3. Smooth scroll for "Learn More" and nav links
// ============================================================
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();

// ============================================================
//  4. Active nav link highlight on scroll (bonus interaction)
// ============================================================
(function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (sections.length === 0) return;

  window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 80;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === '#' + current || (href === '#' && current === '')) {
        link.classList.add('active');
      }
    });
  });
})();
