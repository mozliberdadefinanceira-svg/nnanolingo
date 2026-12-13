import { useLayoutEffect, useRef, useState } from "react";
import type { Scene } from "@/lib/class-one-lessons";
import { clamp01, drawProgress } from "@/lib/good-morning-sample";

type Shape = { d: string; fill?: "gold" | "green" | "sky" | "paper" | "skin" | "orange" };
const FACE: Shape[] = [
  { d: "M-43 0 A43 43 0 1 1 43 0 A43 43 0 1 1-43 0", fill: "skin" },
  { d: "M-20-8 V-6 M20-8 V-6 M-19 15 Q0 32 19 15 M-30-31 Q0-52 30-31" },
];
const HAND: Shape[] = [
  { d: "M-26 49 L-39 5 Q-42-5-34-8 Q-27-10-22 2 L-15 19 L-22-39 Q-23-50-14-50 Q-7-50-5-39 L1-10 L3-51 Q4-60 12-58 Q19-57 18-46 L17-8 L24-43 Q27-53 35-49 Q41-46 38-35 L31-2 L40-25 Q45-35 52-29 Q57-25 52-13 L37 30 Q29 54 4 59 Q-14 62-26 49 Z", fill: "skin" },
];
const SHAPES: Record<string, Shape[]> = {
  "👋": HAND,
  "🤏": HAND,
  "👈": HAND,
  "👉": HAND,
  "🙏": HAND,
  "🙂": FACE,
  "😊": FACE,
  "😄": FACE,
  "😕": FACE,
  "🤔": FACE,
  "🤷": FACE,
  "🙅": FACE,
  "🙇": FACE,
  "🙋": FACE,
  "🙋‍♀️": FACE,
  "🧑": FACE,
  "👩": FACE,
  "🧔": FACE,
  "🚶": FACE,
  "🧑‍🏫": FACE,
  "🧑‍🤝‍🧑": FACE,
  "👥": FACE,
  "➕": [{ d: "M-48 0 H48 M0-48 V48" }],
  "📱": [
    { d: "M-30-54 Q-30-62-22-62 H22 Q30-62 30-54 V54 Q30 62 22 62 H-22 Q-30 62-30 54 Z", fill: "green" },
    { d: "M-21-43 H21 V37 H-21 Z M-8 49 H8", fill: "paper" },
  ],
  "🚗": [
    { d: "M-61 19 L-51-13 Q-47-27-31-29 H25 Q40-27 48-12 L59 10 Q66 14 66 26 V38 H-65 V25 Q-65 20-61 19 Z", fill: "orange" },
    { d: "M-38-17 H-5 V5 H-49 Z M3-17 H25 Q33-15 39 5 H3 Z M-45 38 A13 13 0 1 1-19 38 A13 13 0 1 1-45 38 M25 38 A13 13 0 1 1 51 38 A13 13 0 1 1 25 38", fill: "sky" },
  ],
  "🛏️": [
    { d: "M-65-38 V45 M-65 12 H65 V45 M-55 12 V-8 Q-55-20-42-20 H44 Q58-20 58-7 V12", fill: "paper" },
    { d: "M-51-9 Q-51-17-42-17 H-16 Q-7-17-7-9 V4 H-51 Z M-7-8 H53 V12 H-7 Z", fill: "sky" },
  ],
  "🪑": [{ d: "M-35-55 H35 V3 H-35 Z M-42 3 H42 V20 H-42 Z M-30 20 L-38 59 M30 20 L38 59 M-30-38 H30", fill: "orange" }],
  "▰": [{ d: "M-63-20 H63 V4 H-63 Z M-48 4 L-55 55 M48 4 L55 55 M-35 4 V45 M35 4 V45", fill: "orange" }],
  "🚪": [{ d: "M-39-59 H39 V59 H-39 Z M-25-45 H25 V59 H-25 Z M12 8 V10", fill: "paper" }],
  "🗺️": [{ d: "M-59-42 L-20-54 L20-42 L59-54 V42 L20 54 L-20 42 L-59 54 Z M-20-54 V42 M20-42 V54", fill: "paper" }],
  "🏙️": [{ d: "M-57 49 V-22 H-22 V49 M-22 49 V-55 H17 V49 M17 49 V-35 H55 V49 M-45-8 H-34 M-45 7 H-34 M-9-37 H4 M-9-18 H4 M-9 1 H4 M29-20 H43 M29-3 H43 M-67 49 H67", fill: "sky" }],
  "💧": [{ d: "M0-65 C-9-39-43-4-43 22 A43 43 0 1 0 43 22 C43-4 9-39 0-65 Z M-22 25 Q-18 43 1 46", fill: "sky" }],
  "🌅": [
    { d: "M-42 25 A42 42 0 0 1 42 25 M-58 28 H58 M-52 43 H52 M0-58 V-39 M-48-36 L-34-23 M48-36 L34-23 M-67-4 H-48 M67-4 H48", fill: "gold" },
  ],
  "☀️": [
    { d: "M-37 0 A37 37 0 1 1 37 0 A37 37 0 1 1-37 0 M0-65 V-51 M0 65 V51 M-65 0 H-51 M65 0 H51 M-46-46 L-36-36 M46 46 L36 36 M46-46 L36-36 M-46 46 L-36 36", fill: "gold" },
  ],
  "🌙": [{ d: "M27-54 C-25-48-45 8-17 44 C4 70 43 56 55 28 C20 42-8 17-4-14 C-1-35 12-47 27-54 Z", fill: "gold" }],
  "🏠": [
    { d: "M-58-3 L0-54 L58-3 M-45-14 V53 H45 V-14 M-12 53 V13 H12 V53 M-36 4 H-18 V23 H-36 Z M20 4 H38 V23 H20 Z", fill: "paper" },
  ],
  "🎁": [
    { d: "M-52-11 H52 V53 H-52 Z M-60-30 H60 V-10 H-60 Z M0-30 V53 M0-30 C-32-31-45-55-26-59 C-10-62 0-30 0-30 C0-30 10-62 26-59 C45-55 32-31 0-30", fill: "orange" },
  ],
  "🕒": [
    { d: "M-50 0 A50 50 0 1 1 50 0 A50 50 0 1 1-50 0 M0-32 V3 L25 19", fill: "paper" },
  ],
  "🪪": [
    { d: "M-59-40 H59 V43 H-59 Z M-44-23 H-13 V9 H-44 Z M-2-23 H42 M-2-8 H30 M-44 25 H42", fill: "paper" },
  ],
  "💬": [
    { d: "M-59-42 H59 Q69-42 69-31 V21 Q69 32 58 32 H9 L-20 53 L-14 32 H-59 Q-69 32-69 21 V-31 Q-69-42-59-42 Z M-38-8 H38 M-38 10 H20", fill: "paper" },
  ],
  "❓": [
    { d: "M-28-28 Q-25-58 4-58 Q38-58 40-31 Q42-11 20 1 Q4 10 4 29 M4 52 V54", fill: "paper" },
  ],
  "✅": [{ d: "M-54 1 L-15 39 L58-43", fill: "paper" }],
  "❌": [{ d: "M-43-43 L43 43 M43-43 L-43 43", fill: "paper" }],
  "🔁": [{ d: "M-48-8 Q-35-46 6-43 Q37-41 49-15 M49-15 L48-40 M49-15 L24-17 M48 10 Q35 47-6 44 Q-37 42-49 16 M-49 16 L-48 41 M-49 16 L-24 18", fill: "paper" }],
  "💡": [{ d: "M-35-8 A35 35 0 1 1 35-8 Q34 13 17 27 L14 43 H-14 L-17 27 Q-34 13-35-8 M-14 54 H14 M0-63 V-52", fill: "gold" }],
  "📍": [{ d: "M0 60 C-8 43-43 6-43-23 A43 43 0 1 1 43-23 C43 6 8 43 0 60 Z M-14-23 A14 14 0 1 1 14-23 A14 14 0 1 1-14-23", fill: "orange" }],
  "1️⃣": [{ d: "M-12-39 L9-55 V54 M-17 54 H34", fill: "paper" }],
};

const POSITIONS = [
  [{ x: 480, y: 256, scale: 1.25 }],
  [{ x: 355, y: 265, scale: 1.05 }, { x: 605, y: 265, scale: 1.05 }],
  [{ x: 315, y: 270, scale: .85 }, { x: 480, y: 245, scale: .95 }, { x: 650, y: 270, scale: .85 }],
];

function StudioCharacter({ x, teacher, speaking, time }: { x: number; teacher: boolean; speaking: boolean; time: number }) {
  const bob = speaking ? Math.sin(time * 8) * 3 : Math.sin(time * 2) * 1.2;
  const wave = speaking ? Math.sin(time * 7) * 10 : 0;
  return (
    <g transform={`translate(${x} ${390 + bob})`} className={teacher ? "studio-teacher" : "studio-student"}>
      <path className="studio-character-body" d={teacher ? "M-43-77 L-65 12 H65 L43-77 Z" : "M-43-77 L-58 12 H58 L43-77 Z"} />
      <ellipse className="studio-skin" cx="0" cy="-115" rx="37" ry="43" />
      <path className="studio-hair" d={teacher ? "M-36-126 Q-34-169 4-161 Q42-158 36-117 Q22-145-7-139 Q-27-132-36-126" : "M-36-127 Q-26-163 8-157 Q39-151 36-121 Q10-145-36-127"} />
      <ellipse className="studio-ink" cx="-13" cy="-116" rx="2.8" ry="3.5" />
      <ellipse className="studio-ink" cx="13" cy="-116" rx="2.8" ry="3.5" />
      <path className="studio-stroke" d={speaking ? "M-12-94 Q0-80 12-94 Q0-76-12-94" : "M-12-94 Q0-85 12-94"} />
      <path className="studio-stroke" d="M-40-66 L-66-28" />
      <g transform={`rotate(${wave} 42 -66)`}>
        <path className="studio-stroke" d="M42-66 L69-96 L70-119 M70-108 L61-119 M70-110 L80-121" />
      </g>
    </g>
  );
}

export function ClassOneStudioScene({
  scene,
  topicId,
  time,
  localTime,
  speaking,
  speaker,
  title,
  quiz = false,
}: {
  scene: Scene;
  topicId: string;
  time: number;
  localTime: number;
  speaking: boolean;
  speaker: "teacher" | "student";
  title: string;
  quiz?: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [pen, setPen] = useState<{ x: number; y: number } | null>(null);
  const icons = scene.icons.slice(0, 3);
  const positions = POSITIONS[Math.max(0, icons.length - 1)] ?? POSITIONS[0]!;
  const drawTime = quiz ? 2 : localTime;
  useLayoutEffect(() => {
    const paths = svg.current?.querySelectorAll<SVGPathElement>("path[data-studio-draw]");
    let next: { x: number; y: number } | null = null;
    paths?.forEach((path) => {
      const start = Number(path.dataset["start"] ?? 0);
      const progress = drawProgress(drawTime, start, 1.25);
      if (progress <= 0 || progress >= 1) return;
      try {
        const point = path.getPointAtLength(path.getTotalLength() * progress);
        const matrix = path.getCTM();
        const board = svg.current?.getCTM();
        next = matrix && board ? point.matrixTransform(board.inverse().multiply(matrix)) : point;
      } catch { next = null; }
    });
    setPen(next);
  }, [drawTime, scene, topicId]);
  return (
    <svg ref={svg} viewBox="0 0 960 540" className="morning-board studio-scene" role={quiz ? undefined : "img"} aria-hidden={quiz || undefined} aria-label={quiz ? undefined : `Cena ilustrada: ${title}`} data-topic={topicId}>
      <defs>
        <linearGradient id={`studio-wall-${topicId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--studio-wall-a)" /><stop offset="1" stopColor="var(--studio-wall-b)" />
        </linearGradient>
        <radialGradient id={`studio-light-${topicId}`}><stop offset="0" stopColor="var(--morning-paper)" stopOpacity=".9" /><stop offset="1" stopColor="var(--morning-paper)" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="960" height="540" rx="24" fill={`url(#studio-wall-${topicId})`} />
      <ellipse cx="480" cy="155" rx="390" ry="260" fill={`url(#studio-light-${topicId})`} />
      <path className="studio-window" d="M60 82 Q60 56 86 56 H256 Q282 56 282 82 V229 H60 Z M171 57 V229 M61 145 H281" />
      <path className="studio-floor" d="M0 420 Q230 394 480 420 T960 414 V540 H0 Z" />
      <path className="studio-floor-line" d="M0 442 Q240 420 480 442 T960 438" />
      {!quiz && <StudioCharacter x={132} teacher speaking={speaking && speaker === "teacher"} time={time} />}
      {!quiz && <StudioCharacter x={828} teacher={false} speaking={speaking && speaker === "student"} time={time} />}
      <g className={scene.near === false ? "studio-far-objects" : "studio-near-objects"}>
        {icons.map((icon, index) => {
          const position = positions[index] ?? positions[0]!;
          const shapes = SHAPES[icon];
          return (
            <g key={`${icon}-${index}`} transform={`translate(${position.x} ${position.y}) scale(${position.scale})`}>
              <ellipse className="studio-object-shadow" cx="0" cy="74" rx="67" ry="12" opacity={drawProgress(drawTime, .5, .8)} />
              {shapes ? shapes.map((shape, shapeIndex) => {
                const start = index * .12 + shapeIndex * .13;
                const progress = drawProgress(drawTime, start, 1.25);
                return (
                  <g key={shape.d}>
                    <path className={`studio-object-fill studio-fill-${shape.fill ?? "paper"}`} d={shape.d} opacity={drawProgress(drawTime, start + .35, .65)} />
                    <path className="studio-stroke studio-object-line" d={shape.d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} opacity={progress > 0 ? 1 : 0} data-studio-draw data-start={start} />
                  </g>
                );
              }) : (
                <text className="studio-icon-fallback" x="0" y="28" textAnchor="middle" opacity={clamp01(drawTime)}>{icon}</text>
              )}
            </g>
          );
        })}
      </g>
      {scene.near === true && <path className="studio-distance-line" d="M302 405 Q480 436 658 405" opacity={drawProgress(drawTime, .5, 1)} />}
      {scene.near === false && <path className="studio-distance-line" d="M255 410 H704 M280 400 L255 410 L280 420 M679 400 L704 410 L679 420" opacity={drawProgress(drawTime, .5, 1)} />}
      {pen && !quiz && (
        <g transform={`translate(${pen.x} ${pen.y})`} className="morning-drawing-hand" aria-hidden="true">
          <path className="morning-hand" d="M18 15 L24 0 Q27-7 33-4 L56 10 Q61 14 65 25 L81 63 L47 84 L23 50 Q9 48 8 36 L9 20 Q9 11 18 15 Z" />
          <path className="morning-pen" d="M0 0 L29-43 L37-38 L8 4 Z" /><path className="morning-pen-tip" d="M0 0 L8 4 L-3 7 Z" />
          <path className="morning-hand" d="M18 15 L22 3 Q25-3 30 0 L43 13 Q50 20 42 26 L31 20 L28 32" />
        </g>
      )}
    </svg>
  );
}
