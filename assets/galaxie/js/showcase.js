export function showcase(T, group, center, links, urls, colors) {
  const screen = new T.Mesh(
    new T.PlaneGeometry(4.65, 2.98),
    new T.MeshBasicMaterial({ color: 0xffffff })
  );
  screen.position.copy(center).add(new T.Vector3(0, 0, 0.1));
  group.add(screen);

  const canvas = document.createElement('canvas');
  canvas.width = 768; canvas.height = 492;
  const ctx = canvas.getContext('2d');
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  screen.material.map = tex;
  screen.material.needsUpdate = true;

  const light = new T.PointLight(0xffffff, 1.2, 8, 2);
  light.position.copy(screen.position).add(new T.Vector3(0, 0, 0.5));
  group.add(light);

  let active = 0, enabled = true, sos = null, depuis = 0, tic = 0;
  const fond = document.createElement('canvas'); fond.width = 768; fond.height = 492;
  const images = urls.map(url => {
    if (!url) return null;
    const image = new Image();
    image.onload = () => draw(active);
    image.src = url;
    return image;
  });
  function draw(i) {
    if (!enabled || (sos && i)) return;
    active = i;
    const tone = colors[i];
    ctx.fillStyle = '#101631';
    ctx.fillRect(0,0,768,492);
    ctx.shadowColor = tone;
    ctx.shadowBlur = 32;
    light.color.set(tone);
    light.intensity = 14;
    const photo = (idx,x,y,w,h) => {
      const img = images[idx];
      if (!img?.naturalWidth) return;
      const scale = Math.min(w/img.naturalWidth,h/img.naturalHeight);
      const dw = img.naturalWidth*scale, dh = img.naturalHeight*scale;
      ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
    };
    if (i === 0) {
      photo(0,30,20,244,452);
      photo(4,494,20,244,452);
    } else if (i === 1) {
      photo(1,400,16,320,460);
      ctx.fillStyle=tone;
      ctx.fill(new Path2D('M60 234L207 99L354 234H322V385H242V276H172V385H94V234Z'));
    } else if (i === 2) {
      ctx.fillStyle='#fff2da';
      ctx.fillRect(150,105,468,282);
      ctx.strokeStyle='#ab7640';ctx.lineWidth=10;
      ctx.stroke(new Path2D('M150 105L384 270L618 105'));
      ctx.fillStyle=tone;
      ctx.beginPath();ctx.arc(384,250,46,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#462407';ctx.font='bold 48px monospace';ctx.fillText('0042',325,364);
    } else photo(3,16,16,736,460);
    ctx.shadowBlur = 0;
    fond.getContext('2d').drawImage(canvas, 0, 0);
    if (!i) liaison(0);
    tex.needsUpdate = true;
  }

  /** La liaison entre les deux téléphones : elle passe, elle attend, elle repart. */
  const A = 292, B = 476, Y = 168;
  function liaison(t) {
    ctx.drawImage(fond, 0, 0);
    const u = sos === 'retour' ? Math.min(1, depuis / .7) : 0, recu = sos === 'retour' && u >= 1;
    if (sos === 'coupe' || (sos === 'retour' && !recu)) { ctx.fillStyle = '#060919e8'; ctx.fillRect(500, 12, 232, 468); }
    for (let x = A; x <= B; x += 23) {
      const milieu = Math.abs(x - 384) < 40; if (sos === 'coupe' && milieu) continue;
      ctx.fillStyle = sos === 'coupe' ? '#7a3348' : '#9ff5e4'; ctx.fillRect(x - 6, Y - 6, 12, 12);
    }
    if (sos === 'coupe') {
      ctx.fillStyle = '#ff5a6e'; for (const d of [-24, -12, 0, 12, 24]) { ctx.fillRect(390 + d - 8, Y + d - 8, 16, 16); ctx.fillRect(390 + d - 8, Y - d - 8, 16, 16); }
      ctx.font = '700 88px Sora,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(Math.floor(depuis) + ' s', 384, 100); ctx.textAlign = 'start';
    }
    if (recu) { ctx.strokeStyle = '#5dffc9'; ctx.lineWidth = 10; ctx.strokeRect(506, 14, 220, 464); ctx.lineWidth = 26; ctx.stroke(new Path2D('M322 168L366 212L446 116')); return; }
    // Le message : rouge, bien visible, jamais perdu
    const x = sos === 'coupe' ? A + 14 + (Math.sin(t * 9) * 3) : sos === 'retour' ? A + (B - A) * u * u * (3 - 2 * u) : A + (B - A) * ((t * .55) % 1);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 30, Y - 30, 60, 60); ctx.fillStyle = '#e3263d'; ctx.fillRect(x - 24, Y - 24, 48, 48); ctx.fillStyle = '#fff'; ctx.fillRect(x - 16, Y - 5, 32, 10); ctx.fillRect(x - 5, Y - 16, 10, 32);
  }
  links.forEach((el, i) => {
    el.addEventListener('pointerenter', () => draw(i));
    el.addEventListener('focus', () => draw(i), true);
  });

  draw(0);

  const ecran = on => {
    enabled = on;
    screen.visible = on;
    light.visible = on;
    if (on) draw(active);
  };
  ecran.projet = () => active;
  /** Coupure vécue à l'écran : 'coupe', 'retour', ou null pour la vie normale. */
  ecran.sos = etape => { sos = null; if (active) draw(0); sos = etape; depuis = 0; tic = 0; if (!etape) draw(0); };
  ecran.image = (dt, t, calme) => {
    depuis += dt; if (sos === 'retour' && depuis > 4) ecran.sos(null);   // la fête ne dure pas, quoi que fasse le visiteur
    if (!enabled || active || (tic -= dt) > 0) return;
    tic = sos ? .05 : .1; liaison(calme ? .5 : t); tex.needsUpdate = true;
  };
  return ecran;
}
