import * as THREE from '../../assets/galaxie/lib/three.module.min.js';
import { buildCity } from './diorama.js';
export function mount(THREE, buildCity, container) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = prefersReduced;
  let elapsed = 0;
  let lastFrame = performance.now();
  let rafId = null;
  let angle = 37;
  let frustumSize = 19;
  let contextLost = false;
  let inView = true;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.className = 'webgl';
  renderer.domElement.style.touchAction = 'pan-y';
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xc4dfff, 2.5);
  dir.position.set(-6, 14, 8);
  dir.castShadow = false;
  dir.shadow.mapSize.set(1024, 1024);
  dir.shadow.camera.near = 1;
  dir.shadow.camera.far = 40;
  dir.shadow.normalBias = 0.025;
  scene.add(dir);
  const camera = new THREE.OrthographicCamera();
  camera.position.set(12, 12, 16);
  camera.lookAt(0, 1, 0);
  camera.near = 0.1;
  camera.far = 50;
  const tick = buildCity(THREE, scene);
  const frameCamera = cinematography(THREE, camera);
  function updateCamera(dt = 0) {
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const moving = scene.userData.travel !== undefined;
    frameCamera(dt, moving ? -1 : scene.userData.frame ?? -1, moving ? 37 : angle, moving ? .87 : frustumSize / 19, aspect, paused || prefersReduced);
  }
  updateCamera();
  let dragging = false,
    lastX = 0;
  renderer.domElement.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true;
    lastX = e.clientX;
    renderer.domElement.setPointerCapture(e.pointerId);
  });
  renderer.domElement.addEventListener('pointermove', e => {
    if (!dragging) return;
    angle -= (e.clientX - lastX) * 0.3;
    lastX = e.clientX;
    updateCamera();
    renderNow();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => renderer.domElement.addEventListener(ev, () => dragging = false));
  const controls = container.querySelector('.controls');
  if (controls) {
    controls.addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'left') {
        angle -= 30;
        updateCamera();
        renderNow();
      } else if (act === 'right') {
        angle += 30;
        updateCamera();
        renderNow();
      } else if (act === 'pause') {
        lastFrame = performance.now();
        paused = !paused;
        btn.textContent = paused ? 'Lecture' : 'Pause';
      } else if (act === 'reset') {
        angle = 37;
        frustumSize = 19;
        elapsed = 0;
        paused = prefersReduced;
        updateCamera();
        renderNow();
        syncPauseBtn();
      } else if (act === 'zoom') {
        frustumSize = frustumSize === 19 ? 16 : 19;
        updateCamera();
        renderNow();
      }
    });
  }
  function syncPauseBtn() {
    const btn = controls?.querySelector('button[data-act="pause"]');
    if (btn) btn.textContent = paused ? 'Lecture' : 'Pause';
  }
  function renderNow() {
    if (tick) tick(elapsed, camera);
    renderer.render(scene, camera);
    if (!container.classList.contains('ready')) container.classList.add('ready');
  }
  function loop(now) {
    if (contextLost) return;
    rafId = requestAnimationFrame(loop);
    if (paused || document.hidden || !inView) return;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0;
    if (dt < 1 / 30) return;
    lastFrame = now;
    elapsed += dt;
    updateCamera(dt);
    if (tick) tick(elapsed, camera);
    renderer.render(scene, camera);
    if (!container.classList.contains('ready')) container.classList.add('ready');
  }
  rafId = requestAnimationFrame(loop);
  const iobs = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
  }, {
    rootMargin: '100px'
  });
  iobs.observe(container);
  const robs = new ResizeObserver(() => {
    const w = container.clientWidth,
      h = container.clientHeight;
    renderer.setSize(w, h, false);
    updateCamera();
    if (paused || document.hidden || !inView) renderNow();
  });
  robs.observe(container);
  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    contextLost = true;
    cancelAnimationFrame(rafId);
    iobs.disconnect();
    robs.disconnect();
    container.classList.remove('ready');
  }, false);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(loop);
    iobs.observe(container);
    robs.observe(container);
  }, false);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !paused && inView && !contextLost) lastFrame = performance.now();
  });
  syncPauseBtn();
  container.addEventListener('travel', event => {
    scene.userData.travel = event.detail;
    if (paused) {
      updateCamera();
      renderNow();
    }
  });
  const select = () => {
    delete scene.userData.travel;
    scene.userData.frame = Number(container.dataset.frame ?? -1);
    elapsed = 0;
    updateCamera();
    renderNow();
  };
  container.addEventListener('viewchange', select);
  select();
}
try {
  mount(THREE, buildCity, document.querySelector('.map'));
  immersion(document.querySelector('.map'));
  requestAnimationFrame(() => window.atterrissage?.pret());
} catch (error) {
  console.warn('Illustration statique conservée', error);
}
export function cinematography(T, camera) {
  const targets = [new T.Vector3(3, 2, 0), new T.Vector3(3, 2, 0), new T.Vector3(-4, 1, -1.5), new T.Vector3(-0.5, 1.5, -0.75), new T.Vector3(3, 2, 0), new T.Vector3(3, 2, 0), new T.Vector3(-0.5, 1.5, -0.75)];
  const zooms = [0.8, 0.8, 0.8, 1, 0.8, 0.8, 1];
  const tourAngles = [0, -9, 0, 13, 0, -6, 0];
  const homeTarget = new T.Vector3(0, 1, 0);
  const homeWidth = 17.5;
  const homeDist = 20;
  const homeHeight = 15;
  const minHeight = 11;
  let curT = homeTarget.clone();
  let curW = homeWidth;
  let curAng = 0,
    offsetAngle = 0;
  let curOff = 0;
  let first = true;
  let elapsed = 0;
  return (dt, frame, angle, zoom, aspect, reduced) => {
    const userRad = T.MathUtils.degToRad(angle);
    const isHome = frame < 0;
    let tgtT,
      tgtW,
      tgtZ,
      baseAng,
      tgtOff = 0;
    if (first) {
      curAng = userRad;
      first = false;
    } else if (!reduced) {
      curAng += (userRad - curAng) * (1 - Math.exp(-dt * 3));
    } else {
      curAng = userRad;
    }
    if (isHome) {
      tgtT = homeTarget;
      tgtW = Math.max(homeWidth, minHeight * aspect) * zoom;
      tgtZ = zoom;
      baseAng = curAng;
    } else {
      const i = Math.min(frame, targets.length - 1);
      tgtT = targets[i];
      tgtZ = zooms[i] * zoom;
      const vw = 17.5 * tgtZ;
      tgtW = Math.max(vw, minHeight * aspect * zoom);
      baseAng = curAng;
      tgtOff = (aspect > 1 ? .12 : 0) * tgtW;
    }
    offsetAngle += ((isHome ? 0 : T.MathUtils.degToRad(tourAngles[frame])) - offsetAngle) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
    let finalAng = baseAng + offsetAngle;
    if (!reduced) {
      elapsed += dt;
      finalAng += Math.sin(elapsed * 0.7) * T.MathUtils.degToRad(4);
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 8);
    curT.lerp(tgtT, k);
    curW += (tgtW - curW) * k;
    curOff += (tgtOff - curOff) * k;
    const dist = homeDist;
    const h = curT.y + homeHeight;
    camera.position.set(curT.x + Math.sin(finalAng) * dist, h, curT.z + Math.cos(finalAng) * dist);
    camera.lookAt(curT);
    const halfW = curW * 0.5;
    camera.left = -halfW - curOff;
    camera.right = halfW - curOff;
    camera.top = halfW / aspect;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
  };
}
export function immersion(container) {
  const btn = container.querySelector('button[data-expand]');
  const canvas = container.querySelector('canvas.webgl');
  if (!btn || !canvas) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'immersion';
  dialog.setAttribute('aria-label', 'Exploration de la ville en 3D');
  const marker = document.createComment('immersion-marker');
  let scrollY = 0,
    wasOpen = false;
  const syncBtn = open => {
    btn.setAttribute('aria-expanded', open);
    const label = open ? 'Réduire la carte' : 'Agrandir la carte';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  };
  const close = () => {
    if (!wasOpen) return;
    dialog.close();
    marker.replaceWith(container);
    document.body.style.overflow = '';
    window.scrollTo({
      top: scrollY,
      behavior: 'instant'
    });
    btn.focus({
      preventScroll: true
    });
    wasOpen = false;
    syncBtn(false);
  };
  const open = () => {
    scrollY = window.scrollY;
    document.body.style.overflow = 'hidden';
    container.before(marker);
    dialog.append(container);
    document.body.append(dialog);
    dialog.showModal();
    wasOpen = true;
    syncBtn(true);
  };
  btn.addEventListener('click', e => {
    e.stopPropagation();
    wasOpen ? close() : open();
  });
  dialog.addEventListener('click', e => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    close();
  });
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    close();
  });
  syncBtn(false);
}
