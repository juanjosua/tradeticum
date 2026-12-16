// A shaded price band between two prices over a range of bars, plus an optional pill label at its left edge,
// drawn as a lightweight-charts (v4.1+) series primitive. Bars are logical indexes, so the band can cover bars
// that haven't been revealed yet (no future data is needed to draw it).
export function bandPrimitive({ top, bottom, from, to, fill, label, labelColor = "#a5b4fc", pillColor = "#1a2338" }) {
  let chart, series;
  const renderer = {
    draw: target => target.useBitmapCoordinateSpace(({ context: c, horizontalPixelRatio: hr, verticalPixelRatio: vr }) => {
      const ts = chart.timeScale(), x1 = ts.logicalToCoordinate(from), x2 = ts.logicalToCoordinate(to);
      const y1 = series.priceToCoordinate(top), y2 = series.priceToCoordinate(bottom);
      if ([x1, x2, y1, y2].some(v => v == null)) return;
      c.fillStyle = fill;
      c.fillRect(Math.round(x1 * hr), Math.round(Math.min(y1, y2) * vr), Math.round((x2 - x1) * hr), Math.round(Math.abs(y2 - y1) * vr));
      if (!label) return;
      c.font = `bold ${Math.round(10 * vr)}px system-ui, sans-serif`;
      const w = c.measureText(label).width + 12 * hr, h = 16 * vr, x = Math.round(x1 * hr - w / 2), y = Math.round(6 * vr);
      c.fillStyle = pillColor; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, h / 2) : c.rect(x, y, w, h); c.fill();
      c.fillStyle = labelColor; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, x + w / 2, y + h / 2 + vr / 2);
    }),
  };
  const view = { renderer: () => renderer, zOrder: () => "bottom" };
  return {
    attached: p => { chart = p.chart; series = p.series; },
    detached: () => { chart = series = null; },
    updateAllViews: () => {},
    paneViews: () => [view],
  };
}
