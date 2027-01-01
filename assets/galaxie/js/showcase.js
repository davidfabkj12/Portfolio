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

  let active = 0, enabled = true;
  const images = urls.map(url => {
    if (!url) return null;
    const image = new Image();
    image.onload = () => draw(active);
    image.src = url;
    return image;
  });
  function draw(i) {
    if (!enabled) return;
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
      photo(0,80,20,244,452);
      photo(4,444,20,244,452);
      ctx.fillStyle=tone;
      ctx.fillRect(333,230,102,32);
      ctx.fillRect(368,195,32,102);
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
    tex.needsUpdate = true;
  }
  links.forEach((el, i) => {
    el.addEventListener('pointerenter', () => draw(i));
    el.addEventListener('focus', () => draw(i), true);
  });

  draw(0);

  return (on) => {
    enabled = on;
    screen.visible = on;
    light.visible = on;
    if (on) draw(active);
  };
}
