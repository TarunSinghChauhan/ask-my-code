import { useEffect, useRef } from 'react';

// The title drawn as particles: they flee the pointer, burst on click, then reform.
export function Title({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -999, y: -999 };
    let dots = [], frame, width, height;

    function build() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.font = `800 ${Math.min(width / 6.2, 110)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff';
      ctx.fillText(text, width / 2, height / 2);
      const { data } = ctx.getImageData(0, 0, width, height);
      dots = [];
      for (let y = 0; y < height; y += 3) {
        for (let x = 0; x < width; x += 3) {
          if (data[(y * width + x) * 4 + 3] < 128) continue;
          const shade = 150 + Math.floor(Math.random() * 106);
          dots.push({ hx: x, hy: y, x: still ? x : Math.random() * width, y: still ? y : Math.random() * height,
            vx: 0, vy: 0, color: `rgb(${shade},${shade},${shade})` });
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const d of dots) {
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
        if (!still && dist < 70 && dist > 0) {
          const push = (70 - dist) / 14;
          d.vx += (dx / dist) * push;
          d.vy += (dy / dist) * push;
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.02) * 0.88;
        d.vy = (d.vy + (d.hy - d.y) * 0.02) * 0.88;
        d.x += d.vx;
        d.y += d.vy;
        ctx.fillStyle = d.color;
        ctx.fillRect(d.x, d.y, 2, 2);
      }
      frame = requestAnimationFrame(draw);
    }

    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      mouse.x = e.clientX - box.left;
      mouse.y = e.clientY - box.top;
    };
    const leave = () => { mouse.x = mouse.y = -999; };
    const burst = () => {
      if (still) return;
      for (const d of dots) { d.vx += (Math.random() - 0.5) * 40; d.vy += (Math.random() - 0.5) * 30; }
    };

    build();
    draw();
    canvas.addEventListener('pointermove', at);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointerdown', burst);
    addEventListener('resize', build);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', at);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointerdown', burst);
      removeEventListener('resize', build);
    };
  }, [text]);

  return <h1><canvas ref={ref} role="img" aria-label={text} /></h1>;
}
