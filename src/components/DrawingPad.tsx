import { useRef, useState } from "react";

export type Stroke = { c: string; w: number; p: [number, number][] };

export const CANVAS_W = 400;
export const CANVAS_H = 300;
const COLORS = ["#ffffff", "#ff7ad9", "#2af1ff", "#b6ff3c", "#ffe066", "#ff8a3d", "#a78bfa", "#ff4d4d"];
const SIZES = [3, 6, 12];

export function DrawingView({ strokes, className = "" }: { strokes: Stroke[]; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
      className={`w-full block bg-[#16211d] ${className}`}
      role="img"
      aria-label="drawing"
    >
      {strokes.map((s, i) => (
        <polyline
          key={i}
          points={(s.p.length === 1 ? [s.p[0], s.p[0]] : s.p).map((pt) => pt.join(",")).join(" ")}
          fill="none"
          stroke={s.c}
          strokeWidth={s.w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

export function DrawingPad({ strokes, onChange }: { strokes: Stroke[]; onChange: (s: Stroke[]) => void }) {
  const [color, setColor] = useState(COLORS[1]);
  const [size, setSize] = useState(SIZES[1]);
  const drawing = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  function point(e: React.PointerEvent): [number, number] {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * CANVAS_W);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * CANVAS_H);
    return [Math.min(CANVAS_W, Math.max(0, x)), Math.min(CANVAS_H, Math.max(0, y))];
  }

  function down(e: React.PointerEvent) {
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drawing.current = true;
    if (strokes.length >= 80) return;
    onChange([...strokes, { c: color, w: size, p: [point(e)] }]);
  }

  function move(e: React.PointerEvent) {
    if (!drawing.current || strokes.length === 0) return;
    const last = strokes[strokes.length - 1];
    if (last.p.length >= 1500) return;
    const [x, y] = point(e);
    const [lx, ly] = last.p[last.p.length - 1];
    if (Math.abs(x - lx) + Math.abs(y - ly) < 2) return;
    onChange([...strokes.slice(0, -1), { ...last, p: [...last.p, [x, y]] }]);
  }

  function up() {
    drawing.current = false;
  }

  return (
    <div className="space-y-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
        className="w-full block bg-[#16211d] border-4 border-foreground cursor-crosshair"
        style={{ touchAction: "none" }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        data-testid="drawing-pad"
      >
        {strokes.map((s, i) => (
          <polyline
            key={i}
            points={(s.p.length === 1 ? [s.p[0], s.p[0]] : s.p).map((pt) => pt.join(",")).join(" ")}
            fill="none"
            stroke={s.c}
            strokeWidth={s.w}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <div className="flex flex-wrap items-center gap-2">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`color ${c}`}
            onClick={() => setColor(c)}
            className="w-6 h-6 border-2 border-foreground"
            style={{ background: c, outline: color === c ? "3px solid var(--hot)" : "none" }}
          />
        ))}
        <span className="mx-1 text-xs">|</span>
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            aria-label={`brush ${s}`}
            onClick={() => setSize(s)}
            className="y2k-button"
            style={{ padding: "2px 8px", opacity: size === s ? 1 : 0.6 }}
          >
            <span style={{ display: "inline-block", width: s + 2, height: s + 2, borderRadius: 99, background: "currentColor" }} />
          </button>
        ))}
        <button type="button" className="y2k-button" onClick={() => onChange(strokes.slice(0, -1))} disabled={!strokes.length}>
          ↶ undo
        </button>
        <button type="button" className="y2k-button" onClick={() => onChange([])} disabled={!strokes.length}>
          ✕ clear
        </button>
      </div>
    </div>
  );
}
