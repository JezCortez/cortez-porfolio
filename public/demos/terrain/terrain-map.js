(() => {
  const glCanvas = document.getElementById("terrain-webgl");
  const canvas = document.getElementById("terrain-canvas");
  const ctx = canvas.getContext("2d");

  const longitudeEl = document.getElementById("hud-longitude");
  const latitudeEl = document.getElementById("hud-latitude");
  const zoomEl = document.getElementById("hud-zoom");

  const DICTIONARY = [
    "function(){",
    "const",
    "let",
    "return;",
    "if()",
    "for(;;)",
    "while()",
    "class{}",
    "import{}",
    "await",
    "async()",
    "try{}",
    "catch(e)",
    "=>{}"
  ];

  const MIN_ZOOM = 0.1;
  const MAX_ZOOM = 15;
  const BASE_CELL_SIZE = 72;
  const FONT_SIZE = 10;
  const LINE_HEIGHT = 11;
  const LETTER_GAP = 1.05;
  const PAN_SMOOTHING = 0.2;
  const ZOOM_SMOOTHING = 0.16;
  const CAM_EPSILON = 0.0002;
  const ZOOM_EPSILON = 0.00012;
  const TERRAIN_DPR_LIMIT = 1.5;

  const STREAM_BY_SECTOR = {
    trench: "for(;;) catch(e) return; while() import{} ",
    abyssal: "const let await import{} try{} catch(e) ",
    shelf: "if() async() =>{} while() return; const ",
    land: "function(){ class{} async() return; await if() "
  };
  const LAND_STREAM = STREAM_BY_SECTOR.land;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let glDpr = 1;
  let charStepX = 8;

  let gl = null;
  let glProgram = null;
  let glPosBuffer = null;
  let glAttrPos = -1;
  let glUniResolution = null;
  let glUniCamera = null;
  let glUniZoom = null;
  let glUniBaseScale = null;

  let camX = Math.random() * 2000 - 1000;
  let camY = Math.random() * 2000 - 1000;
  let zoom = 1;
  let targetCamX = camX;
  let targetCamY = camY;
  let targetZoom = zoom;

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let needsRender = true;
  let renderQueued = false;

  function compileShader(glCtx, type, source) {
    const shader = glCtx.createShader(type);
    glCtx.shaderSource(shader, source);
    glCtx.compileShader(shader);
    if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
      const message = glCtx.getShaderInfoLog(shader) || "Unknown shader error";
      glCtx.deleteShader(shader);
      throw new Error(message);
    }
    return shader;
  }

  function initTerrainWebGL() {
    if (!glCanvas) return;
    gl = glCanvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      desynchronized: true
    });
    if (!gl) return;

    const vertexShaderSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fragmentShaderSrc = `
      precision highp float;
      void main() {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      }
    `;

    try {
      const vs = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSrc);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSrc);

      glProgram = gl.createProgram();
      gl.attachShader(glProgram, vs);
      gl.attachShader(glProgram, fs);
      gl.linkProgram(glProgram);

      gl.deleteShader(vs);
      gl.deleteShader(fs);

      if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(glProgram) || "WebGL program link failed");
      }

      glAttrPos = gl.getAttribLocation(glProgram, "aPos");
      glUniResolution = gl.getUniformLocation(glProgram, "uResolution");
      glUniCamera = gl.getUniformLocation(glProgram, "uCamera");
      glUniZoom = gl.getUniformLocation(glProgram, "uZoom");
      glUniBaseScale = gl.getUniformLocation(glProgram, "uBaseScale");

      glPosBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, glPosBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([
          -1, -1,
           1, -1,
          -1,  1,
           1,  1
        ]),
        gl.STATIC_DRAW
      );
    } catch (error) {
      console.warn("Terrain WebGL disabled; falling back to CPU background.", error);
      gl = null;
      glProgram = null;
      glPosBuffer = null;
    }
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function hash2i(x, y) {
    let n = (x * 374761393 + y * 668265263) | 0;
    n = (n ^ (n >>> 13)) | 0;
    n = (n * 1274126177) | 0;
    return (n ^ (n >>> 16)) >>> 0;
  }

  function hash2f(x, y) {
    return hash2i(x, y) / 4294967295;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function valueNoise(x, y) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = x0 + 1;
    const y1 = y0 + 1;

    const sx = smoothstep(x - x0);
    const sy = smoothstep(y - y0);

    const n00 = hash2f(x0, y0);
    const n10 = hash2f(x1, y0);
    const n01 = hash2f(x0, y1);
    const n11 = hash2f(x1, y1);

    const nx0 = lerp(n00, n10, sx);
    const nx1 = lerp(n01, n11, sx);

    return lerp(nx0, nx1, sy);
  }

  function fbm(x, y) {
    let value = 0;
    let amplitude = 0.56;
    let frequency = 1;

    for (let i = 0; i < 5; i += 1) {
      value += amplitude * valueNoise(x * frequency, y * frequency);
      frequency *= 2;
      amplitude *= 0.5;
    }

    return value;
  }

  function terrainHeight(wx, wy) {
    const macro = fbm(wx * 0.024, wy * 0.024);
    const detail = fbm(wx * 0.09 + 110.73, wy * 0.09 - 82.31);
    const ridge = Math.abs(0.5 - fbm(wx * 0.052 - 30.2, wy * 0.052 + 55.4)) * 2;

    let h = macro * 0.64 + detail * 0.22 + (1 - ridge) * 0.14;
    h = clamp(h + 0.05, 0, 1);
    h = Math.pow(h, 1.14);

    return clamp(h, 0, 1);
  }

  function sectorName(h) {
    if (h < 0.2) return "trench";
    if (h < 0.36) return "abyssal";
    if (h < 0.58) return "shelf";
    return "land";
  }

  function buildStreamFromDictionary(tokens) {
    return tokens.join(" ") + " ";
  }

  function textCharForPoint(wx, wy, worldCharStepX, worldCharStepY) {
    const stream = LAND_STREAM || buildStreamFromDictionary(DICTIONARY);
    const streamRow = Math.floor(wy / worldCharStepY);
    const streamCol = Math.floor(wx / worldCharStepX);
    const rowSeed = hash2i(91, streamRow) % stream.length;
    const index = ((streamCol + rowSeed) % stream.length + stream.length) % stream.length;
    return stream[index];
  }

  function colorForHeight(h) {
    const landH = clamp((h - 0.58) / 0.42, 0, 1);
    const luminance = 26 + landH * 70;
    return `hsl(0 0% ${luminance}%)`;
  }

  function updateHud() {
    const longitude = camX * 0.84;
    const latitude = -camY * 0.84;

    longitudeEl.textContent = `${longitude >= 0 ? "+" : ""}${longitude.toFixed(3)}`;
    latitudeEl.textContent = `${latitude >= 0 ? "+" : ""}${latitude.toFixed(3)}`;
    zoomEl.textContent = `${zoom.toFixed(2)}x`;
  }

  function screenToWorld(px, py, atCamX, atCamY, atZoom) {
    return {
      x: atCamX + (px - width * 0.5) / (BASE_CELL_SIZE * atZoom),
      y: atCamY + (py - height * 0.5) / (BASE_CELL_SIZE * atZoom)
    };
  }

  function stepCamera() {
    const dx = targetCamX - camX;
    const dy = targetCamY - camY;
    const dz = targetZoom - zoom;

    if (Math.abs(dx) > CAM_EPSILON) {
      camX += dx * PAN_SMOOTHING;
    } else {
      camX = targetCamX;
    }

    if (Math.abs(dy) > CAM_EPSILON) {
      camY += dy * PAN_SMOOTHING;
    } else {
      camY = targetCamY;
    }

    if (Math.abs(dz) > ZOOM_EPSILON) {
      zoom += dz * ZOOM_SMOOTHING;
    } else {
      zoom = targetZoom;
    }

    return Math.abs(targetCamX - camX) > CAM_EPSILON ||
      Math.abs(targetCamY - camY) > CAM_EPSILON ||
      Math.abs(targetZoom - zoom) > ZOOM_EPSILON;
  }

  function resizeCanvas() {
    dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    glDpr = Math.max(1, Math.min(window.devicePixelRatio || 1, TERRAIN_DPR_LIMIT));
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${FONT_SIZE}px "Space Mono", "Consolas", monospace`;
    charStepX = Math.max(6.5, ctx.measureText("M").width + LETTER_GAP);

    if (glCanvas) {
      glCanvas.width = Math.floor(width * glDpr);
      glCanvas.height = Math.floor(height * glDpr);
      glCanvas.style.width = `${width}px`;
      glCanvas.style.height = `${height}px`;
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    }

    scheduleRender();
  }

  function drawBackground() {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);
  }

  function drawTerrainWebGL() {
    if (!gl || !glProgram || !glPosBuffer) {
      drawBackground();
      return;
    }

    gl.useProgram(glProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER, glPosBuffer);
    gl.enableVertexAttribArray(glAttrPos);
    gl.vertexAttribPointer(glAttrPos, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(glUniResolution, width, height);
    gl.uniform2f(glUniCamera, camX, camY);
    gl.uniform1f(glUniZoom, zoom);
    gl.uniform1f(glUniBaseScale, BASE_CELL_SIZE);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function drawTerrain() {
    const scale = BASE_CELL_SIZE * zoom;
    const cols = Math.ceil(width / charStepX) + 2;
    const rows = Math.ceil(height / LINE_HEIGHT) + 2;
    const worldCharStepX = charStepX / scale;
    const worldCharStepY = LINE_HEIGHT / scale;

    const startX = -charStepX;
    const startY = -LINE_HEIGHT;

    ctx.font = `${FONT_SIZE}px "Space Mono", "Consolas", monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    for (let row = 0; row < rows; row += 1) {
      const sy = startY + row * LINE_HEIGHT;

      for (let col = 0; col < cols; col += 1) {
        const sx = startX + col * charStepX;

        const wx = camX + (sx - width * 0.5) / scale;
        const wy = camY + (sy - height * 0.5) / scale;

        const h = terrainHeight(wx, wy);
        const region = sectorName(h);

        // Seas are represented as empty space. Only exposed landmass gets text.
        if (region !== "land") continue;

        const ch = textCharForPoint(wx, wy, worldCharStepX, worldCharStepY);

        if (ch === " ") continue;

        ctx.fillStyle = colorForHeight(h);
        ctx.fillText(ch, sx, sy);
      }
    }
  }

  function draw() {
    drawTerrainWebGL();
    ctx.clearRect(0, 0, width, height);
    drawTerrain();
    updateHud();
  }

  function renderFrame() {
    renderQueued = false;
    if (!needsRender) return;

    needsRender = false;
    const stillAnimating = stepCamera();
    draw();

    if (stillAnimating || needsRender) {
      scheduleRender();
    }
  }

  function scheduleRender() {
    needsRender = true;
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(renderFrame);
  }

  canvas.addEventListener("pointerdown", (event) => {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
    scheduleRender();
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [event];
    const latest = events[events.length - 1];
    const dx = latest.clientX - lastX;
    const dy = latest.clientY - lastY;

    targetCamX -= dx / (BASE_CELL_SIZE * targetZoom);
    targetCamY -= dy / (BASE_CELL_SIZE * targetZoom);

    lastX = latest.clientX;
    lastY = latest.clientY;
    scheduleRender();
  });

  function stopDrag(event) {
    dragging = false;
    if (event && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("pointerleave", stopDrag);

  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();

      const oldZoom = targetZoom;
      const nextZoom = clamp(oldZoom * Math.exp(-event.deltaY * 0.0013), MIN_ZOOM, MAX_ZOOM);
      if (nextZoom === oldZoom) return;

      const rect = canvas.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;

      const worldPoint = screenToWorld(px, py, targetCamX, targetCamY, oldZoom);

      targetZoom = nextZoom;

      targetCamX = worldPoint.x - (px - width * 0.5) / (BASE_CELL_SIZE * targetZoom);
      targetCamY = worldPoint.y - (py - height * 0.5) / (BASE_CELL_SIZE * targetZoom);
      scheduleRender();
    },
    { passive: false }
  );

  window.addEventListener("keydown", (event) => {
    if (event.key === "+" || event.key === "=") {
      targetZoom = clamp(targetZoom * 1.12, MIN_ZOOM, MAX_ZOOM);
      scheduleRender();
    }
    if (event.key === "-" || event.key === "_") {
      targetZoom = clamp(targetZoom / 1.12, MIN_ZOOM, MAX_ZOOM);
      scheduleRender();
    }
  });

  async function initHudGlassWebGL() {
    if (!window.WebGLRenderingContext) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hudCards = Array.from(document.querySelectorAll(".hud"));
    if (!hudCards.length) return;

    try {
      const THREE = await import("https://unpkg.com/three@0.162.0/build/three.module.js");
      const cards = [];

      for (const hud of hudCards) {
        const hudCanvas = hud.querySelector(".hud-webgl");
        if (!hudCanvas) continue;

        const renderer = new THREE.WebGLRenderer({
          canvas: hudCanvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power"
        });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const uniforms = {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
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
            uniform vec2 uResolution;

            void main() {
              vec2 uv = vUv;
              vec2 centered = uv - 0.5;
              centered.x *= uResolution.x / max(1.0, uResolution.y);
              float dist = length(centered);

              float wave = sin((uv.x * 14.0 + uv.y * 9.0) + uTime * 1.7) * 0.5 + 0.5;
              float wave2 = cos((uv.y * 18.0 - uv.x * 6.0) - uTime * 1.2) * 0.5 + 0.5;
              float pointer = exp(-14.0 * distance(uv, uPointer));

              vec3 tint = vec3(0.72, 0.72, 0.72);
              tint += vec3(0.1, 0.1, 0.1) * wave * 0.12;
              tint += vec3(0.08, 0.08, 0.08) * wave2 * 0.2;

              float fresnel = pow(1.0 - smoothstep(0.1, 0.9, dist), 1.55);
              float alpha = 0.2 * fresnel + pointer * 0.08;

              gl_FragColor = vec4(tint, alpha);
            }
          `
        });

        scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

        const pointerTarget = new THREE.Vector2(0.5, 0.5);
        const pointerCurrent = new THREE.Vector2(0.5, 0.5);

        function resize() {
          const rect = hud.getBoundingClientRect();
          const w = Math.max(1, Math.floor(rect.width));
          const h = Math.max(1, Math.floor(rect.height));
          renderer.setSize(w, h, false);
          uniforms.uResolution.value.set(w, h);
        }

        resize();
        if ("ResizeObserver" in window) {
          const ro = new ResizeObserver(resize);
          ro.observe(hud);
        }

        hud.addEventListener("pointermove", (e) => {
          const rect = hud.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          pointerTarget.set(
            clamp((e.clientX - rect.left) / rect.width, 0, 1),
            clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1)
          );
        }, { passive: true });

        hud.addEventListener("pointerleave", () => {
          pointerTarget.set(0.5, 0.5);
        }, { passive: true });

        cards.push({ renderer, scene, camera, uniforms, pointerTarget, pointerCurrent });
      }

      if (!cards.length) return;

      let last = performance.now();
      function animate(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;

        if (!document.hidden) {
          for (const card of cards) {
            card.uniforms.uTime.value += dt;
            card.pointerCurrent.lerp(card.pointerTarget, 0.15);
            card.uniforms.uPointer.value.copy(card.pointerCurrent);
            card.renderer.render(card.scene, card.camera);
          }
        }

        requestAnimationFrame(animate);
      }

      requestAnimationFrame(animate);
    } catch (error) {
      console.warn("HUD WebGL glass fallback to CSS only.", error);
    }
  }

  window.addEventListener("resize", resizeCanvas);

  initTerrainWebGL();
  resizeCanvas();
  updateHud();
  scheduleRender();
  initHudGlassWebGL();
})();
