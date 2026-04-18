   /* ── LOADER ── */
    const loader  = document.getElementById('loader');
    const countEl = document.getElementById('loader-count');
    const themeToggle = document.getElementById('theme-toggle');
    const themeRipple = document.getElementById('theme-ripple');
    const body = document.body;
    let setNavWebglTheme = null;
    let count = 0;
    let isLoaderDismissing = false;

    function applyTheme(themeName) {
      body.dataset.theme = themeName;
      if (themeToggle) themeToggle.setAttribute('aria-pressed', String(themeName === 'light'));
      if (setNavWebglTheme) setNavWebglTheme(themeName);
    }

    const savedTheme = localStorage.getItem('theme');
    applyTheme(savedTheme === 'light' ? 'light' : 'dark');

    function runThemeRipple(nextTheme, clickX, clickY) {
      if (!themeRipple) return;
      themeRipple.style.setProperty('--ripple-x', `${clickX}px`);
      themeRipple.style.setProperty('--ripple-y', `${clickY}px`);
      themeRipple.style.setProperty('--ripple-color', nextTheme === 'light' ? '#e9f3fd' : '#050c14');
      themeRipple.classList.remove('animate');
      void themeRipple.offsetWidth;
      themeRipple.classList.add('animate');
      setTimeout(() => themeRipple.classList.remove('animate'), 820);
    }

    if (themeToggle) {
      themeToggle.addEventListener('click', e => {
        const current = body.dataset.theme === 'light' ? 'light' : 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        const x = e.clientX || (window.innerWidth - 56);
        const y = e.clientY || 42;
        const rect = themeToggle.getBoundingClientRect();
        const localX = (e.clientX || (rect.left + rect.width / 2)) - rect.left;
        const localY = (e.clientY || (rect.top + rect.height / 2)) - rect.top;

        themeToggle.style.setProperty('--toggle-ripple-x', `${localX}px`);
        themeToggle.style.setProperty('--toggle-ripple-y', `${localY}px`);
        themeToggle.classList.remove('ripple-active');
        void themeToggle.offsetWidth;
        themeToggle.classList.add('ripple-active');
        setTimeout(() => themeToggle.classList.remove('ripple-active'), 560);

        runThemeRipple(next, x, y);
        setTimeout(() => {
          applyTheme(next);
          localStorage.setItem('theme', next);
        }, 170);
      });
    }

    const ticker = setInterval(() => {
      count = Math.min(count + Math.floor(Math.random() * 12) + 4, 100);
      countEl.textContent = String(count).padStart(3, '0');
      if (count >= 100) clearInterval(ticker);
    }, 55);

    function dismissLoader() {
      if (isLoaderDismissing) return;
      isLoaderDismissing = true;

      clearInterval(ticker);
      countEl.textContent = '100';
      loader.classList.add('loader-pop');

      setTimeout(() => {
        loader.classList.add('wipe-reverse');
      }, 260);

      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.remove('loading');
      }, 1160);
    }
    window.addEventListener('load', () => setTimeout(dismissLoader, 1700));
    setTimeout(dismissLoader, 4300); // failsafe

    /* ── CURSOR ── */
    const cursor = document.getElementById('cursor');
    const ring   = document.getElementById('cursor-ring');
    const navEl = document.querySelector('nav');
    const navCanvas = document.getElementById('nav-webgl');
    const showcaseFrames = Array.from(document.querySelectorAll('.showcase-frame'));
    let mx = 0, my = 0, rx = 0, ry = 0;
    let targetRefX = 0, targetRefY = 0, refX = 0, refY = 0;
    let refractAnimating = false;

    function setCursorPosition(clientX, clientY) {
      mx = clientX;
      my = clientY;

      cursor.style.left = mx + 'px';
      cursor.style.top  = my + 'px';

      if (navEl && !navEl.classList.contains('has-webgl')) {
        targetRefX = ((mx / window.innerWidth) - 0.5) * 10;
        targetRefY = ((my / window.innerHeight) - 0.5) * 6;
        if (!refractAnimating) {
          refractAnimating = true;
          requestAnimationFrame(animateNavRefraction);
        }
      }
    }

    function bridgeFrameCursor(frame) {
      if (!frame) return;

      const attachBridge = () => {
        let frameDoc;
        try {
          frameDoc = frame.contentDocument;
        } catch (_error) {
          return;
        }
        if (!frameDoc) return;

        const target = frameDoc.documentElement;
        if (!target) return;
        if (target.dataset.cursorBridgeBound === '1') return;
        target.dataset.cursorBridgeBound = '1';

        const pressOn = () => body.classList.add('cursor-pressed-showcase');
        const pressOff = () => body.classList.remove('cursor-pressed-showcase');

        if (!frameDoc.getElementById('cursor-bridge-style')) {
          const style = frameDoc.createElement('style');
          style.id = 'cursor-bridge-style';
          style.textContent = 'html, body, * { cursor: none !important; }';
          const mount = frameDoc.head || frameDoc.documentElement;
          mount.appendChild(style);
        }

        target.addEventListener('mousemove', e => {
          const rect = frame.getBoundingClientRect();
          setCursorPosition(rect.left + e.clientX, rect.top + e.clientY);
        }, { passive: true });

        target.addEventListener('mouseenter', () => {
          body.classList.add('cursor-over-showcase');
        }, { passive: true });

        target.addEventListener('mouseleave', () => {
          body.classList.remove('cursor-over-showcase');
          pressOff();
        }, { passive: true });

        target.addEventListener('mousedown', pressOn, { passive: true });
        target.addEventListener('mouseup', pressOff, { passive: true });
        target.addEventListener('touchstart', pressOn, { passive: true });
        target.addEventListener('touchend', pressOff, { passive: true });
        target.addEventListener('touchcancel', pressOff, { passive: true });

        if (frame.contentWindow) {
          frame.contentWindow.addEventListener('blur', pressOff);
        }
      };

      frame.addEventListener('mouseenter', () => {
        body.classList.add('cursor-over-showcase');
      }, { passive: true });

      frame.addEventListener('mouseleave', () => {
        body.classList.remove('cursor-over-showcase');
        body.classList.remove('cursor-pressed-showcase');
      }, { passive: true });

      frame.addEventListener('load', attachBridge);
      attachBridge();
    }

    function animateNavRefraction() {
      if (!navEl) {
        refractAnimating = false;
        return;
      }

      refX += (targetRefX - refX) * 0.16;
      refY += (targetRefY - refY) * 0.16;
      navEl.style.setProperty('--refract-x', `${refX.toFixed(2)}px`);
      navEl.style.setProperty('--refract-y', `${refY.toFixed(2)}px`);

      if (Math.abs(targetRefX - refX) > 0.05 || Math.abs(targetRefY - refY) > 0.05) {
        requestAnimationFrame(animateNavRefraction);
      } else {
        refractAnimating = false;
      }
    }

    async function initNavWebGL() {
      if (!navEl || !navCanvas) return;
      if (!window.WebGLRenderingContext) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      try {
        const THREE = await import('https://unpkg.com/three@0.162.0/build/three.module.js');

        const renderer = new THREE.WebGLRenderer({
          canvas: navCanvas,
          alpha: true,
          antialias: true,
          powerPreference: 'low-power'
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        const uniforms = {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uTheme: { value: body.dataset.theme === 'light' ? 1 : 0 },
          uResolution: { value: new THREE.Vector2(1, 1) }
        };

        const material = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms,
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            precision highp float;
            varying vec2 vUv;
            uniform float uTime;
            uniform vec2 uPointer;
            uniform float uTheme;
            uniform vec2 uResolution;

            float hash(vec2 p) {
              return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
            }

            float noise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);

              float a = hash(i + vec2(0.0, 0.0));
              float b = hash(i + vec2(1.0, 0.0));
              float c = hash(i + vec2(0.0, 1.0));
              float d = hash(i + vec2(1.0, 1.0));

              return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
            }

            void main() {
              vec2 uv = vUv;
              vec2 centered = uv - 0.5;
              centered.x *= uResolution.x / max(uResolution.y, 1.0);
              float dist = length(centered);

              float flow = noise(uv * 8.5 + vec2(uTime * 0.2, -uTime * 0.17));
              float ripple = sin((uv.x * 18.0 + uv.y * 13.0 + uTime * 1.8) + flow * 3.14159) * 0.5 + 0.5;
              float caustic = smoothstep(0.58, 1.0, ripple);

              float pointerGlow = exp(-18.0 * distance(uv, uPointer));

              vec2 drift = vec2(
                sin((uv.y + uTime * 0.35) * 13.0) * 0.01,
                cos((uv.x - uTime * 0.31) * 11.0) * 0.008
              );

              float lens = smoothstep(0.85, 0.08, dist);
              vec2 refractUv = uv + drift * lens + (uv - uPointer) * (-0.06 * pointerGlow);

              float bandR = sin((refractUv.x + uTime * 0.23) * 26.0) * 0.5 + 0.5;
              float bandB = sin((refractUv.y - uTime * 0.19) * 24.0) * 0.5 + 0.5;

              vec3 darkBase = vec3(0.40, 0.68, 0.88);
              vec3 lightBase = vec3(0.30, 0.56, 0.78);
              vec3 color = mix(darkBase, lightBase, uTheme);

              color += vec3(0.16, 0.23, 0.30) * lens * 0.18;
              color += vec3(0.18 * bandR, 0.14 * caustic, 0.2 * bandB) * (0.35 + pointerGlow * 0.5);

              float edge = smoothstep(0.95, 0.28, dist);
              float fresnel = pow(1.0 - edge, 1.7);
              color += vec3(0.65, 0.82, 0.95) * fresnel * 0.26;

              float alpha = 0.20 * edge + pointerGlow * 0.09;
              alpha = mix(alpha, alpha * 0.78, uTheme);

              gl_FragColor = vec4(color, alpha);
            }
          `
        });

        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
        scene.add(mesh);

        function resizeRenderer() {
          const rect = navEl.getBoundingClientRect();
          const width = Math.max(1, Math.floor(rect.width));
          const height = Math.max(1, Math.floor(rect.height));
          renderer.setSize(width, height, false);
          uniforms.uResolution.value.set(width, height);
        }

        resizeRenderer();
        if ('ResizeObserver' in window) {
          const ro = new ResizeObserver(resizeRenderer);
          ro.observe(navEl);
        } else {
          window.addEventListener('resize', resizeRenderer, { passive: true });
        }

        const pointerTarget = new THREE.Vector2(0.5, 0.5);
        const pointerCurrent = new THREE.Vector2(0.5, 0.5);

        navEl.addEventListener('pointermove', e => {
          const rect = navEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const px = (e.clientX - rect.left) / rect.width;
          const py = 1 - ((e.clientY - rect.top) / rect.height);
          pointerTarget.set(Math.min(Math.max(px, 0), 1), Math.min(Math.max(py, 0), 1));
        }, { passive: true });

        navEl.addEventListener('pointerleave', () => {
          pointerTarget.set(0.5, 0.5);
        }, { passive: true });

        setNavWebglTheme = themeName => {
          uniforms.uTheme.value = themeName === 'light' ? 1 : 0;
        };
        setNavWebglTheme(body.dataset.theme === 'light' ? 'light' : 'dark');

        navEl.classList.add('has-webgl');

        let last = performance.now();
        (function animate(now) {
          const dt = Math.min((now - last) / 1000, 0.033);
          last = now;

          uniforms.uTime.value += dt;
          pointerCurrent.lerp(pointerTarget, 0.14);
          uniforms.uPointer.value.copy(pointerCurrent);

          renderer.render(scene, camera);
          requestAnimationFrame(animate);
        })(last);
      } catch (error) {
        console.warn('Three.js nav refraction failed, using CSS fallback.', error);
      }
    }

    initNavWebGL();

    document.addEventListener('mousemove', e => {
      setCursorPosition(e.clientX, e.clientY);
    });

    showcaseFrames.forEach(bridgeFrameCursor);
    (function loop() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(loop);
    })();

    /* ── SCROLL REVEAL ── */
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

    /* ── PARALLAX BG TEXT ── */
    const bgText = document.querySelector('.hero-bg-text');
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let isParallaxRunning = false;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── SMOOTH VIRTUAL SCROLL ── */
    function initSmoothVirtualScroll() {
      if (prefersReducedMotion) return;
      if (!window.matchMedia('(pointer: fine)').matches) return;

      const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
      const getMaxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const smoothConfig = {
        wheelMultiplier: 0.92,
        maxWheelStep: 160,
        lerpBase: 0.09,
        lerpBoost: 0.08,
        keyStep: 72,
        pageStepRatio: 0.88
      };

      let targetScrollY = window.scrollY;
      let currentScrollY = window.scrollY;
      let scrollAnimationId = 0;
      let isInternalScroll = false;

      function normalizeWheelDelta(event) {
        if (event.deltaMode === 1) return event.deltaY * 16;
        if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
        return event.deltaY;
      }

      function runScrollLerp() {
        const diff = targetScrollY - currentScrollY;
        const adaptiveLerp = Math.min(
          smoothConfig.lerpBase + (Math.abs(diff) / 2400) * smoothConfig.lerpBoost,
          smoothConfig.lerpBase + smoothConfig.lerpBoost
        );
        currentScrollY += diff * adaptiveLerp;

        if (Math.abs(diff) < 0.25) {
          currentScrollY = targetScrollY;
        }

        isInternalScroll = true;
        window.scrollTo(0, currentScrollY);
        isInternalScroll = false;

        if (currentScrollY !== targetScrollY) {
          scrollAnimationId = requestAnimationFrame(runScrollLerp);
        } else {
          scrollAnimationId = 0;
        }
      }

      function scheduleScroll() {
        if (!scrollAnimationId) {
          scrollAnimationId = requestAnimationFrame(runScrollLerp);
        }
      }

      function moveTo(nextY) {
        targetScrollY = clamp(nextY, 0, getMaxScroll());
        scheduleScroll();
      }

      window.addEventListener('wheel', event => {
        if (event.ctrlKey || event.defaultPrevented) return;
        if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;

        event.preventDefault();
        const rawDelta = normalizeWheelDelta(event) * smoothConfig.wheelMultiplier;
        const easedDelta = Math.sign(rawDelta) * Math.min(Math.abs(rawDelta), smoothConfig.maxWheelStep);
        moveTo(targetScrollY + easedDelta);
      }, { passive: false });

      window.addEventListener('keydown', event => {
        if (event.defaultPrevented) return;

        const active = document.activeElement;
        const isEditing = active && (
          active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable
        );
        if (isEditing) return;

        let delta = null;

        if (event.key === 'ArrowDown') delta = smoothConfig.keyStep;
        if (event.key === 'ArrowUp') delta = -smoothConfig.keyStep;
        if (event.key === 'PageDown') delta = window.innerHeight * smoothConfig.pageStepRatio;
        if (event.key === 'PageUp') delta = -window.innerHeight * smoothConfig.pageStepRatio;
        if (event.key === ' ') delta = event.shiftKey ? -window.innerHeight * smoothConfig.pageStepRatio : window.innerHeight * smoothConfig.pageStepRatio;

        if (event.key === 'Home') {
          event.preventDefault();
          moveTo(0);
          return;
        }

        if (event.key === 'End') {
          event.preventDefault();
          moveTo(getMaxScroll());
          return;
        }

        if (delta === null) return;
        event.preventDefault();
        moveTo(targetScrollY + delta);
      }, { passive: false });

      document.addEventListener('click', event => {
        const anchor = event.target.closest('a[href^="#"]');
        if (!anchor) return;

        const hash = anchor.getAttribute('href');
        if (!hash || hash === '#') return;

        const targetElement = document.querySelector(hash);
        if (!targetElement) return;

        event.preventDefault();
        const destination = targetElement.getBoundingClientRect().top + window.scrollY - 24;
        moveTo(destination);
        history.pushState(null, '', hash);
      });

      window.addEventListener('scroll', () => {
        if (isInternalScroll) return;
        targetScrollY = window.scrollY;
        currentScrollY = window.scrollY;
      }, { passive: true });

      window.addEventListener('resize', () => {
        const max = getMaxScroll();
        targetScrollY = clamp(targetScrollY, 0, max);
        currentScrollY = clamp(currentScrollY, 0, max);
      }, { passive: true });
    }

    initSmoothVirtualScroll();

    function updateParallax() {
      if (!bgText) {
        isParallaxRunning = false;
        return;
      }

      currentY += (targetY - currentY) * 0.14;
      const offset = Math.round(currentY * 0.24);
      bgText.style.transform = `translate(-50%, -50%) translateY(${offset}px)`;

      if (Math.abs(targetY - currentY) > 0.2) {
        requestAnimationFrame(updateParallax);
      } else {
        isParallaxRunning = false;
      }
    }

    if (!prefersReducedMotion) {
      window.addEventListener('scroll', () => {
        targetY = window.scrollY;
        if (!isParallaxRunning) {
          isParallaxRunning = true;
          requestAnimationFrame(updateParallax);
        }
      }, { passive: true });
    } else if (bgText) {
      bgText.style.transform = 'translate(-50%, -50%)';
    }

    /* ── WORK TOGGLE ── */
    const workToggleWrap = document.querySelector('.work-toggle-wrap');
    document.querySelectorAll('.work-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.work-toggle-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.work-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        if (workToggleWrap) workToggleWrap.dataset.active = btn.dataset.panel;
        document.getElementById('panel-' + btn.dataset.panel).classList.add('active');
      });
    });

    /* ── SHOWCASE TABS ── */
    const showcaseTabButtons = Array.from(document.querySelectorAll('.showcase-tab-btn'));
    const showcasePanels = Array.from(document.querySelectorAll('.showcase-panel'));

    function activateShowcaseTab(key) {
      showcaseTabButtons.forEach(button => {
        const isActive = button.dataset.showcase === key;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-selected', String(isActive));
      });

      showcasePanels.forEach(panel => {
        const isActive = panel.dataset.showcasePanel === key;
        panel.classList.toggle('active', isActive);
        panel.setAttribute('aria-hidden', String(!isActive));
      });
    }

    showcaseTabButtons.forEach(button => {
      button.addEventListener('click', () => {
        activateShowcaseTab(button.dataset.showcase);
      });
    });
