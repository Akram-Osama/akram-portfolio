(() => {
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');

  if (menuToggle && mainNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      mainNav.classList.remove('is-open');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      mainNav.classList.toggle('is-open', !isOpen);
    });

    mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });
  }

  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let stars = [];
  let shootingStars = [];
  let frame = 0;

  const createStars = () => {
    const area = width * height;
    const count = Math.min(260, Math.max(100, Math.floor(area / 5200)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.15 + .2,
      alpha: Math.random() * .62 + .16,
      twinkle: Math.random() * .018 + .004,
      drift: Math.random() * .48 + .16
    }));
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
  };

  const addShootingStar = () => {
    if (shootingStars.length < 2 && Math.random() < .012) {
      shootingStars.push({
        x: Math.random() * width * .8,
        y: Math.random() * height * .45,
        length: Math.random() * 85 + 55,
        speed: Math.random() * 5 + 4,
        opacity: .75
      });
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    stars.forEach((star) => {
      if (!reduceMotion) {
        star.y += star.drift * .42;
        star.x += Math.sin((frame + star.y) * .0012) * .035;
        star.alpha += (Math.random() - .5) * star.twinkle;
        if (star.y > height + 2) { star.y = -2; star.x = Math.random() * width; }
      }
      star.alpha = Math.max(.12, Math.min(.88, star.alpha));
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 228, 240, ${star.alpha})`;
      ctx.fill();
    });

    if (!reduceMotion) {
      addShootingStar();
      shootingStars.forEach((shooting, index) => {
        shooting.x += shooting.speed;
        shooting.y += shooting.speed * .42;
        shooting.opacity -= .009;
        const gradient = ctx.createLinearGradient(
          shooting.x, shooting.y,
          shooting.x - shooting.length, shooting.y - shooting.length * .42
        );
        gradient.addColorStop(0, `rgba(235, 240, 248, ${shooting.opacity})`);
        gradient.addColorStop(1, 'rgba(235, 240, 248, 0)');
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - shooting.length, shooting.y - shooting.length * .42);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        if (shooting.opacity <= 0 || shooting.x > width + 100) shootingStars.splice(index, 1);
      });
    }
    frame = window.requestAnimationFrame(draw);
  };

  resize();
  draw();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.cancelAnimationFrame(frame);
    else draw();
  });
})();
