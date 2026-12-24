import { iniciar, foto } from './nucleo.js'; import { MODELOS, ARMAS, materiales, piloto, fusil, ENEMIGOS, JEFES } from './robots.js';
export default async () => {
  iniciar(); const c = document.createElement('canvas'); c.width = 1500; c.height = 1130; const g = c.getContext('2d'); g.fillStyle = '#6d675f'; g.fillRect(0, 0, 1500, 1130); const f = { a: .9 }, B = { x0: -60, y0: -12, w: 120, h: 96, px: 3.6, ss: 2 };
  let x = 0; for (const t of ['yunque', 'garza', 'topo']) { const m = materiales('propia'); g.drawImage(foto(MODELOS[t](m, f), B), x, 0); const a = foto(ARMAS[t](m, 0), { ...B, x0: -20, y0: -16, w: 80, h: 32 }), [px, py] = { yunque: [-5, 43], garza: [6, 36], topo: [17, 24] }[t]; g.drawImage(a, x + (60 + px - 20) * 3.6, (84 - py - 16) * 3.6); x += 400; }
  g.drawImage(foto(piloto({ a: .9 }), { x0: -12, y0: -3, w: 24, h: 36, px: 9, ss: 2 }), 1200, 20); g.drawImage(foto(fusil(), { x0: -4, y0: -5, w: 24, h: 10, px: 9, ss: 2 }), 1200 + 9 * 8, 20 + 9 * 7); const o = materiales('oxido');
  g.drawImage(foto(MODELOS.yunque(o, { quieto: 1, a: 0 }), { ...B, px: 2.6 }), 0, 350); let i = 0; for (const [t, y0] of [['cangrejo', -4], ['boya', -20], ['mortero', -4]]) g.drawImage(foto(ENEMIGOS[t](o, { a: .6 }), { x0: -36, y0, w: 72, h: 44, px: 4.4, ss: 2 }), 330 + i++ * 330, 380);
  i = 0; for (const J of JEFES) g.drawImage(foto(J(o, .5), { x0: -120, y0: -84, w: 240, h: 200, px: 2.05, ss: 2, giro: i === 1 ? -.25 : -.3 }), i++ * 500, 700); return { '/tmp/claude-0/s/844426559828/scratchpad/lamina.png': c.toDataURL('image/png') };
};
