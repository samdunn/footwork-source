// The same artwork paints the lacquer on the model and the deck picker.
export const designs = [
  { name: 'Poppy', base: '#e73300' },
  {
    name: 'Checker',
    base: '#244bd3',
    paint(c, w, h) {
      const s = h / 4;
      c.fillStyle = '#fff7df';
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) c.fillRect(i * s, j * s, s, s);
    },
  },
  {
    name: 'Sundown',
    base: '#efc486',
    paint(c, w, h) {
      c.fillStyle = '#e84a2d';
      c.beginPath();
      c.arc(w * 0.5, h * 0.39, h * 0.31, 0, 2 * Math.PI);
      c.fill();
      c.fillStyle = '#172d53';
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        for (let x = 0; x <= w; x += 2)
          c.lineTo(x, h * (0.5 + i * 0.102 + 0.062 * Math.sin(x * 0.014 + i * 0.26)));
        c.lineTo(w, h);
        c.lineTo(0, h);
        c.closePath();
        c.fill();
        c.fillStyle = i % 2 ? '#172d53' : '#ffedc7';
      }
    },
  },
  {
    name: 'Orbit',
    base: '#22222d',
    paint(c, w, h) {
      c.save();
      c.translate(w / 2, h / 2);
      c.rotate(-0.19);
      c.strokeStyle = '#d2fa62';
      c.lineWidth = 15;
      for (let i = 0; i < 9; i++) {
        c.beginPath();
        c.ellipse((i - 4) * 51, 0, 116, 163, 0, 0, 2 * Math.PI);
        c.stroke();
      }
      c.restore();
    },
  },
];
export const wheels = [
  ['Cream', '#f2dfbb'],
  ['Graphite', '#33343e'],
  ['Cobalt', '#3263eb'],
  ['Tangerine', '#ff572b'],
  ['Lime', '#c8ef58'],
];
export function artwork(ctx, w, h, index) {
  const design = designs[index];
  ctx.fillStyle = design.base;
  ctx.fillRect(0, 0, w, h);
  design.paint?.(ctx, w, h);
}
