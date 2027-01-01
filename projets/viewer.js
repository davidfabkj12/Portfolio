import { preview } from "./preview.js";
import { navigation } from './navigation.js';
export function exhibit(T, build, host, eye) {
  const canvas = host.querySelector('canvas');
  const controls = host.querySelector('.controls');
  const viewBtns = [...controls.querySelectorAll('button[data-view]')];

  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));

  const scene = new T.Scene();
  const root = new T.Group();
  scene.add(root);

  const cam = new T.OrthographicCamera();
  cam.zoom = 1;
  const [viewW,viewH] = host.dataset.frame.split(" ").map(Number);
  cam.left = -viewW / 2; cam.right = viewW / 2;
  cam.top = viewH / 2; cam.bottom = -viewH / 2;
  cam.near = 0.1; cam.far = 100;
  cam.position.set(...eye);
  cam.lookAt(0, 0, 0);
  cam.updateProjectionMatrix();

  const key = new T.DirectionalLight(0xfff0e0, 2.4);
  key.position.set(5, 9, 7);
  key.castShadow = true;
  const s = 9;
  key.shadow.camera.left = -s; key.shadow.camera.right = s;
  key.shadow.camera.top = s; key.shadow.camera.bottom = -s;
  key.shadow.camera.near = 1; key.shadow.camera.far = 25;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.00035;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  scene.add(new T.HemisphereLight(0xffffee, 0x222233, 1.6));
  const rim = new T.DirectionalLight(0xcce0ff, 1.0);
  rim.position.set(-4, 6, -8);
  scene.add(rim);

  const update = build(T, root);
  let phase = 0, targetPhase = 0, rotY = 0, targetRotY = 0;
  let rafId = null, lastT = 0, dirty = true;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  navigation(host, angle => { targetRotY += angle; });
  const step = prefersReduced ? 1 : 0.16;

  function setView(i, animate = true) {
    targetPhase = i;
    targetRotY = [0, -0.25, -0.55][i];
    viewBtns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    host.dispatchEvent(new CustomEvent('viewchange', { detail: i }));
    if (!animate) { phase = targetPhase; rotY = targetRotY; dirty = true; }
  }

  viewBtns.forEach((b, i) => b.addEventListener('click', () => setView(i)));

  canvas.addEventListener('keydown', e => {
    if (['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      targetRotY += e.key === 'ArrowRight' ? .35 : -.35;
    }
  });
  canvas.addEventListener('lostpointercapture', () => dragging = false);
  let dragging = false, lastX = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    dragging = true; lastX = e.clientX;
    e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.004;
    targetRotY = rotY;
    lastX = e.clientX;
    dirty = true;
  });
  canvas.addEventListener('pointerup', e => { dragging = false; canvas.releasePointerCapture(e.pointerId); });
  canvas.addEventListener('pointerleave', () => { dragging = false; });
  canvas.style.touchAction = 'pan-y';

  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w && h) { renderer.setSize(w, h, false);
    const halfHeight = Math.max(viewH, viewW*h/w)/2;
    cam.top = halfHeight;
    cam.bottom = -halfHeight;
    cam.right = halfHeight*w/h;
    cam.left = -cam.right;
    cam.updateProjectionMatrix(); dirty = true; }
  });
  ro.observe(canvas);

  function tick(t) {
    rafId = requestAnimationFrame(tick);
    const sec = t * 0.001;
    if (sec - lastT < 1 / 30) return;
    lastT = sec;

    let changed = false;
    if (prefersReduced) {
      if (phase !== targetPhase) { phase = targetPhase; changed = true; }
      if (rotY !== targetRotY) { rotY = targetRotY; changed = true; }
    } else {
      if (Math.abs(phase - targetPhase) > 0.001) { phase += (targetPhase - phase) * step; changed = true; }
      else if (phase !== targetPhase) { phase = targetPhase; changed = true; }
      if (Math.abs(rotY - targetRotY) > 0.0001) { rotY += (targetRotY - rotY) * step; changed = true; }
      else if (rotY !== targetRotY) { rotY = targetRotY; changed = true; }
    }
    dirty = dirty || changed;
    if (!dirty) return;

    root.rotation.y = rotY;
    update(phase, prefersReduced ? 0 : sec);
    renderer.render(scene, cam);

    if (!host.classList.contains('ready')) {
      host.classList.add('ready');
      requestAnimationFrame(() => window.atterrissage?.pret());
    }
    dirty = false;
  }

  function onVisibility() {
    if (document.hidden) cancelAnimationFrame(rafId);
    else { lastT = performance.now() * 0.001; tick(lastT * 1000); }
  }
  document.addEventListener('visibilitychange', onVisibility);

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    host.classList.remove('ready');
    cancelAnimationFrame(rafId);
  }, false);

  setView(0, false);
  preview(host, setView, () => { targetPhase = phase; targetRotY = rotY; });
  tick(performance.now());
}
