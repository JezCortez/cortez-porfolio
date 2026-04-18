import * as THREE from "https://unpkg.com/three@0.165.0/build/three.module.js";

const FHEX = [0xffffff, 0xffd500, 0x009b48, 0x0046ad, 0xff5900, 0xb71234];
const DARK = 0x101010;

const FI = { U: 0, D: 1, F: 2, B: 3, L: 4, R: 5 };

const FACE_INFO = [
  { d: 0, coords: [[-1, 1, -1], [0, 1, -1], [1, 1, -1], [-1, 1, 0], [0, 1, 0], [1, 1, 0], [-1, 1, 1], [0, 1, 1], [1, 1, 1]] },
  { d: 1, coords: [[-1, -1, 1], [0, -1, 1], [1, -1, 1], [-1, -1, 0], [0, -1, 0], [1, -1, 0], [-1, -1, -1], [0, -1, -1], [1, -1, -1]] },
  { d: 2, coords: [[-1, 1, 1], [0, 1, 1], [1, 1, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [-1, -1, 1], [0, -1, 1], [1, -1, 1]] },
  { d: 3, coords: [[1, 1, -1], [0, 1, -1], [-1, 1, -1], [1, 0, -1], [0, 0, -1], [-1, 0, -1], [1, -1, -1], [0, -1, -1], [-1, -1, -1]] },
  { d: 4, coords: [[-1, 1, 1], [-1, 1, 0], [-1, 1, -1], [-1, 0, 1], [-1, 0, 0], [-1, 0, -1], [-1, -1, 1], [-1, -1, 0], [-1, -1, -1]] },
  { d: 5, coords: [[1, 1, -1], [1, 1, 0], [1, 1, 1], [1, 0, -1], [1, 0, 0], [1, 0, 1], [1, -1, -1], [1, -1, 0], [1, -1, 1]] }
];

const FACE_AXIS = [
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, -1, 0),
  new THREE.Vector3(0, 0, 1),
  new THREE.Vector3(0, 0, -1),
  new THREE.Vector3(-1, 0, 0),
  new THREE.Vector3(1, 0, 0)
];

const DIR_NORMALS = [
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, -1, 0),
  new THREE.Vector3(0, 0, 1),
  new THREE.Vector3(0, 0, -1),
  new THREE.Vector3(-1, 0, 0),
  new THREE.Vector3(1, 0, 0)
];

const canvas = document.getElementById("cube-canvas");
const infoEl = document.getElementById("info");
const phaseEl = document.getElementById("phase");
const moveEl = document.getElementById("move-display");
const scrambleBtn = document.getElementById("scramble-btn");

function mkSolved() {
  return [0, 1, 2, 3, 4, 5].map((f) => Array(9).fill(f));
}

function cloneState(s) {
  return s.map((f) => f.slice());
}

function rotateFaceCW(f) {
  return [f[6], f[3], f[0], f[7], f[4], f[1], f[8], f[5], f[2]];
}

function applyQTurn(s, fi) {
  const n = cloneState(s);
  n[fi] = rotateFaceCW(s[fi]);

  switch (fi) {
    case 0:
      [n[2][0], n[2][1], n[2][2]] = [s[4][0], s[4][1], s[4][2]];
      [n[5][0], n[5][1], n[5][2]] = [s[2][0], s[2][1], s[2][2]];
      [n[3][0], n[3][1], n[3][2]] = [s[5][0], s[5][1], s[5][2]];
      [n[4][0], n[4][1], n[4][2]] = [s[3][0], s[3][1], s[3][2]];
      break;
    case 1:
      [n[4][6], n[4][7], n[4][8]] = [s[2][6], s[2][7], s[2][8]];
      [n[3][6], n[3][7], n[3][8]] = [s[4][6], s[4][7], s[4][8]];
      [n[5][6], n[5][7], n[5][8]] = [s[3][6], s[3][7], s[3][8]];
      [n[2][6], n[2][7], n[2][8]] = [s[5][6], s[5][7], s[5][8]];
      break;
    case 2:
      [n[5][0], n[5][3], n[5][6]] = [s[0][6], s[0][7], s[0][8]];
      [n[1][0], n[1][1], n[1][2]] = [s[5][6], s[5][3], s[5][0]];
      [n[4][2], n[4][5], n[4][8]] = [s[1][0], s[1][1], s[1][2]];
      [n[0][6], n[0][7], n[0][8]] = [s[4][8], s[4][5], s[4][2]];
      break;
    case 3:
      [n[4][0], n[4][3], n[4][6]] = [s[0][2], s[0][1], s[0][0]];
      [n[1][6], n[1][7], n[1][8]] = [s[4][6], s[4][3], s[4][0]];
      [n[5][2], n[5][5], n[5][8]] = [s[1][8], s[1][7], s[1][6]];
      [n[0][0], n[0][1], n[0][2]] = [s[5][8], s[5][5], s[5][2]];
      break;
    case 4:
      [n[2][0], n[2][3], n[2][6]] = [s[0][0], s[0][3], s[0][6]];
      [n[1][0], n[1][3], n[1][6]] = [s[2][0], s[2][3], s[2][6]];
      [n[3][8], n[3][5], n[3][2]] = [s[1][0], s[1][3], s[1][6]];
      [n[0][0], n[0][3], n[0][6]] = [s[3][8], s[3][5], s[3][2]];
      break;
    case 5:
      [n[3][6], n[3][3], n[3][0]] = [s[0][2], s[0][5], s[0][8]];
      [n[1][2], n[1][5], n[1][8]] = [s[3][6], s[3][3], s[3][0]];
      [n[2][2], n[2][5], n[2][8]] = [s[1][2], s[1][5], s[1][8]];
      [n[0][2], n[0][5], n[0][8]] = [s[2][2], s[2][5], s[2][8]];
      break;
  }

  return n;
}

function applyMove(s, mv) {
  const fi = FI[mv[0]];
  const turns = mv.endsWith("'") ? 3 : mv.endsWith("2") ? 2 : 1;
  for (let i = 0; i < turns; i += 1) {
    s = applyQTurn(s, fi);
  }
  return s;
}

function makeScramble(n = 20) {
  const base = ["U", "D", "F", "B", "L", "R"];
  const suffix = ["", "'", "2"];
  const out = [];
  let last = null;

  while (out.length < n) {
    const b = base[Math.floor(Math.random() * base.length)];
    if (b === last) continue;
    last = b;
    out.push(b + suffix[Math.floor(Math.random() * suffix.length)]);
  }
  return out;
}

function invertMove(mv) {
  if (mv.endsWith("2")) return mv;
  if (mv.endsWith("'")) return mv[0];
  return mv + "'";
}

function inverseSequence(moves) {
  return moves.slice().reverse().map(invertMove);
}

function isSolved(state) {
  return state.every((f) => f.every((c) => c === f[0]));
}

function applyMoves(state, moves) {
  let next = cloneState(state);
  for (const mv of moves) {
    next = applyMove(next, mv);
  }
  return next;
}

let cubeJsReady = false;
let cubeJsInitAttempted = false;

function ensureCubeJsSolver() {
  if (cubeJsReady) return true;
  if (cubeJsInitAttempted) return false;
  cubeJsInitAttempted = true;

  if (!window.Cube || typeof window.Cube.initSolver !== "function") {
    return false;
  }

  try {
    window.Cube.initSolver();
    cubeJsReady = true;
    return true;
  } catch (_error) {
    return false;
  }
}

function getOptimizedSolution(scrambleMoves) {
  const fallback = inverseSequence(scrambleMoves);

  if (!ensureCubeJsSolver()) {
    return { moves: fallback, method: "reverse" };
  }

  try {
    const c = new window.Cube();
    c.move(scrambleMoves.join(" "));
    const raw = c.solve();
    const candidate = (raw || "").trim().split(/\s+/).filter(Boolean);

    if (!candidate.length) {
      return { moves: fallback, method: "reverse" };
    }

    // Trust the optimized path only if it solves this app's move model and improves length.
    const solved = isSolved(applyMoves(cubeState, candidate));
    if (solved && candidate.length < fallback.length) {
      return { moves: candidate, method: "optimized" };
    }
  } catch (_error) {
    // Fallback below.
  }

  return { moves: fallback, method: "reverse" };
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(6, 5, 7);
camera.lookAt(0, 0, 0);

scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(8, 12, 8);
scene.add(sun);
const fill = new THREE.DirectionalLight(0x888888, 0.25);
fill.position.set(-5, -5, -5);
scene.add(fill);

const SP = 1.04;
const BODY_GEO = new THREE.BoxGeometry(0.92, 0.92, 0.92);
const STICKER_GEO = new THREE.PlaneGeometry(0.8, 0.8);

const rootGrp = new THREE.Group();
scene.add(rootGrp);

const allCubies = [];
const pos2cubie = Array.from({ length: 3 }, () =>
  Array.from({ length: 3 }, () => Array(3).fill(null))
);

function updatePosLookup() {
  for (let x = 0; x < 3; x += 1) {
    for (let y = 0; y < 3; y += 1) {
      for (let z = 0; z < 3; z += 1) {
        pos2cubie[x][y][z] = null;
      }
    }
  }

  for (const c of allCubies) {
    pos2cubie[c.gx + 1][c.gy + 1][c.gz + 1] = c;
  }
}

for (let x = -1; x <= 1; x += 1) {
  for (let y = -1; y <= 1; y += 1) {
    for (let z = -1; z <= 1; z += 1) {
      const grp = new THREE.Group();
      grp.position.set(x * SP, y * SP, z * SP);

      grp.add(new THREE.Mesh(BODY_GEO, new THREE.MeshLambertMaterial({ color: DARK })));

      const mats = [];
      for (let d = 0; d < 6; d += 1) {
        const mat = new THREE.MeshLambertMaterial({ color: DARK, side: THREE.FrontSide });
        const mesh = new THREE.Mesh(STICKER_GEO, mat);
        const n = DIR_NORMALS[d];
        mesh.position.set(n.x * 0.462, n.y * 0.462, n.z * 0.462);
        mesh.lookAt(n.clone().multiplyScalar(2));
        grp.add(mesh);
        mats.push(mat);
      }

      const cubie = {
        grp,
        mats,
        gx: x,
        gy: y,
        gz: z,
        ori: new THREE.Quaternion()
      };
      allCubies.push(cubie);
      rootGrp.add(grp);
    }
  }
}
updatePosLookup();

function paintState(state) {
  for (const c of allCubies) {
    for (const m of c.mats) {
      m.color.setHex(DARK);
    }
  }

  for (let fi = 0; fi < 6; fi += 1) {
    const face = FACE_INFO[fi];
    for (let s = 0; s < 9; s += 1) {
      const coord = face.coords[s];
      const cubie = pos2cubie[coord[0] + 1][coord[1] + 1][coord[2] + 1];
      if (!cubie) continue;
      cubie.mats[face.d].color.setHex(FHEX[state[fi][s]]);
    }
  }
}

let cubeState = mkSolved();
paintState(cubeState);

let isAnimating = false;

function setInfo(text) {
  infoEl.textContent = text;
}

function setPhase(text) {
  phaseEl.textContent = text;
}

function setMoveDisplay(text) {
  moveEl.textContent = text;
}

function setButtonDisabled(disabled) {
  scrambleBtn.disabled = disabled;
}

function animateMove(mv, onDone) {
  const fi = FI[mv[0]];
  const ccw = mv.endsWith("'");
  const two = mv.endsWith("2");
  const angle = (ccw ? 1 : -1) * (two ? Math.PI : Math.PI * 0.5);
  const axis = FACE_AXIS[fi];
  const turnQuat = new THREE.Quaternion().setFromAxisAngle(axis, angle);
  const dur = two ? 340 : 240;

  const coords = FACE_INFO[fi].coords;
  const faceCubies = coords.map(([x, y, z]) => pos2cubie[x + 1][y + 1][z + 1]);
  if (faceCubies.some((c) => !c)) {
    isAnimating = false;
    if (onDone) onDone();
    return;
  }
  const origGridPos = faceCubies.map((c) => new THREE.Vector3(c.gx, c.gy, c.gz));

  const pivot = new THREE.Group();
  rootGrp.add(pivot);
  for (const c of faceCubies) {
    pivot.add(c.grp);
  }

  const t0 = performance.now();

  function tick() {
    const t = Math.min((performance.now() - t0) / dur, 1);
    const e = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    pivot.setRotationFromAxisAngle(axis, angle * e);

    if (t < 1) {
      requestAnimationFrame(tick);
      return;
    }

    // Snap to integer grid derived from the same axis-angle transform used for animation.
    for (let i = 0; i < 9; i += 1) {
      const c = faceCubies[i];
      const newGridPos = origGridPos[i].clone().applyAxisAngle(axis, angle);
      const nx = Math.round(newGridPos.x);
      const ny = Math.round(newGridPos.y);
      const nz = Math.round(newGridPos.z);
      rootGrp.add(c.grp);
      c.grp.position.set(nx * SP, ny * SP, nz * SP);
      c.ori.premultiply(turnQuat);
      c.ori.normalize();
      c.grp.quaternion.copy(c.ori);
      c.gx = nx;
      c.gy = ny;
      c.gz = nz;
    }

    rootGrp.remove(pivot);
    cubeState = applyMove(cubeState, mv);
    updatePosLookup();

    isAnimating = false;
    if (onDone) onDone();
  }

  requestAnimationFrame(tick);
}

function resetCube() {
  let i = 0;
  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        const c = allCubies[i];
        i += 1;
        c.gx = x;
        c.gy = y;
        c.gz = z;
        c.ori.identity();
        c.grp.position.set(x * SP, y * SP, z * SP);
        c.grp.quaternion.copy(c.ori);
        if (c.grp.parent !== rootGrp) rootGrp.add(c.grp);
      }
    }
  }
  updatePosLookup();
  cubeState = mkSolved();
  paintState(cubeState);
}

function runSeq(moves, onEach, onDone) {
  let i = 0;

  function next() {
    if (i >= moves.length) {
      if (onDone) onDone();
      return;
    }

    const mv = moves[i];
    i += 1;

    if (onEach) onEach(mv, i, moves.length);
    isAnimating = true;
    animateMove(mv, () => setTimeout(next, 55));
  }

  next();
}

let dragging = false;
let lx = 0;
let ly = 0;
let targetRX = -0.3;
let targetRY = 0.4;
let currRX = -0.3;
let currRY = 0.4;
rootGrp.rotation.set(currRX, currRY, 0);

function pointerDown(x, y) {
  dragging = true;
  lx = x;
  ly = y;
}

function pointerMove(x, y) {
  if (!dragging) return;
  targetRY += (x - lx) * 0.009;
  targetRX += (y - ly) * 0.009;
  targetRX = Math.max(-1.4, Math.min(1.4, targetRX));
  lx = x;
  ly = y;
}

function pointerUp() {
  dragging = false;
}

canvas.addEventListener("mousedown", (e) => pointerDown(e.clientX, e.clientY));
canvas.addEventListener("mousemove", (e) => pointerMove(e.clientX, e.clientY));
canvas.addEventListener("mouseup", pointerUp);
canvas.addEventListener("mouseleave", pointerUp);
canvas.addEventListener("touchstart", (e) => pointerDown(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
canvas.addEventListener("touchmove", (e) => pointerMove(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
canvas.addEventListener("touchend", pointerUp);

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

function loop(t) {
  requestAnimationFrame(loop);
  currRX += (targetRX - currRX) * 0.12;
  currRY += (targetRY - currRY) * 0.12;
  rootGrp.rotation.set(currRX, currRY, 0);
  rootGrp.position.y = Math.sin(t * 0.0006) * 0.14;
  if (!dragging && !isAnimating) targetRY += 0.002;
  renderer.render(scene, camera);
}
requestAnimationFrame(loop);

scrambleBtn.addEventListener("click", () => {
  if (isAnimating) return;

  setButtonDisabled(true);
  setInfo("");
  setPhase("");
  setMoveDisplay("");

  resetCube();

  setTimeout(() => {
    setPhase("Generating Scramble");
    const sc = makeScramble(20);

    setTimeout(() => {
      setInfo(`Scramble: ${sc.join(" ")}`);
      setPhase("Scrambling");

      runSeq(
        sc,
        (mv, i, n) => {
          setMoveDisplay(`${mv}  (${i}/${n})`);
        },
        () => {
          setMoveDisplay("");
          setPhase("Computing Best Path");

          const result = getOptimizedSolution(sc);
          const sol = result.moves;
          const label = result.method === "optimized" ? "optimized" : "reverse";
          setInfo(`Scramble (${sc.length}) -> Solution (${sol.length} moves, ${label})`);
          setPhase("Solving");

          runSeq(
            sol,
            (mv, i, n) => {
              setMoveDisplay(`${mv}  (${i}/${n})`);
            },
            () => {
              setMoveDisplay("");
              setPhase("Solved");
              setTimeout(() => {
                setPhase("");
                setButtonDisabled(false);
              }, 1500);
            }
          );
        }
      );
    }, 500);
  }, 100);
});
