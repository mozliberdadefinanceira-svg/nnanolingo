import { useLayoutEffect, useRef, useState } from "react";
import { drawProgress, morningFrame } from "@/lib/good-morning-sample";

type Stroke = { d: string; start: number; duration: number; kind?: string };
const STROKES: Stroke[] = [
  { d: "M90 438 L880 438", start: 0.4, duration: 0.5 },
  {
    d: "M112 434 V267 L232 179 L354 267 V434 M96 268 L232 165 L370 268",
    start: 0.9,
    duration: 0.85,
  },
  {
    d: "M212 435 V342 Q232 326 252 342 V435 M144 302 H178 V339 H144 Z M287 302 H321 V339 H287 Z M214 248 H250 V282 H214 Z",
    start: 1.75,
    duration: 0.65,
  },
  { d: "M216 213 V198 Q224 196 232 201 Q240 196 248 198 V213 Q239 211 232 216 Q224 211 216 213 M232 201 V216", start: 2.4, duration: 0.3 },
  {
    d: "M448 328 C421 328 421 276 448 276 C479 276 479 328 448 328 Z M423 282 Q427 256 458 265 L472 284",
    start: 3.7,
    duration: 0.55,
    kind: "student",
  },
  {
    d: "M432 329 L412 353 L419 385 H475 L481 350 L462 329 M430 384 L426 435 H443 L451 392 L459 435 H478 L470 384 M426 435 L416 444 H445 M459 435 L457 444 H486",
    start: 4.25,
    duration: 0.9,
    kind: "student",
  },
  {
    d: "M411 346 Q395 359 407 381 M481 349 L492 369",
    start: 5.15,
    duration: 0.35,
    kind: "student",
  },
  {
    d: "M651 288 C617 288 617 230 651 230 C683 230 683 288 651 288 Z M623 250 Q620 223 643 221 Q674 217 680 246 M653 220 Q659 194 676 208 Q688 222 668 227",
    start: 5.55,
    duration: 0.65,
    kind: "teacher",
  },
  {
    d: "M636 288 L617 326 L628 355 L610 398 H691 L675 354 L684 326 L666 289 M632 398 L632 440 H650 V399 M669 398 V440 H685 M632 440 L619 447 H650 M669 440 H697",
    start: 6.2,
    duration: 0.9,
    kind: "teacher",
  },
  { d: "M617 320 L600 343 M684 321 Q705 343 683 352", start: 7.1, duration: 0.4, kind: "teacher" },
  {
    d: "M735 197 A41 41 0 1 1 817 197 A41 41 0 1 1 735 197",
    start: 8.1,
    duration: 0.65,
    kind: "sun",
  },
  {
    d: "M776 138 V126 M776 256 V268 M717 197 H705 M835 197 H847 M734 154 L725 145 M817 154 L826 145 M734 239 L725 248 M817 239 L826 248",
    start: 8.75,
    duration: 0.65,
    kind: "sun",
  },
  {
    d: "M80 430 Q158 375 235 410 Q297 361 369 413 M734 430 Q797 374 876 422",
    start: 9.4,
    duration: 0.5,
    kind: "landscape",
  },
  {
    d: "M372 196 Q372 178 390 178 H699 Q718 178 718 196 V213 Q718 231 699 231 H514 L491 247 L495 231 H390 Q372 231 372 213 Z",
    start: 10.65,
    duration: 0.6,
    kind: "bubble",
  },
];

function DrawnStroke({
  stroke,
  time,
  reduced,
}: {
  stroke: Stroke;
  time: number;
  reduced: boolean;
}) {
  const progress = drawProgress(time, stroke.start, stroke.duration);
  return (
    <path
      data-start={stroke.start}
      data-duration={stroke.duration}
      className={`morning-stroke ${stroke.kind ?? ""}`}
      d={stroke.d}
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - (reduced && progress > 0 ? 1 : progress)}
      opacity={progress > 0 ? 1 : 0}
    />
  );
}

export function GoodMorningBoard({
  time,
  poster = false,
  reduced = false,
}: {
  time: number;
  poster?: boolean;
  reduced?: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [pen, setPen] = useState<{ x: number; y: number } | null>(null);
  const t = poster ? 10.5 : time;
  const frame = morningFrame(t);
  useLayoutEffect(() => {
    if (poster || reduced) {
      setPen(null);
      return;
    }
    const paths = svg.current?.querySelectorAll<SVGPathElement>("path[data-start]");
    let next: { x: number; y: number } | null = null;
    paths?.forEach((path) => {
      const start = Number(path.dataset["start"]);
      const duration = Number(path.dataset["duration"]);
      const progress = drawProgress(t, start, duration);
      if (progress > 0 && progress < 1) {
        const point = path.getPointAtLength(path.getTotalLength() * progress);
        const pathMatrix = path.getCTM();
        const boardMatrix = svg.current?.getCTM();
        const placed = pathMatrix && boardMatrix
          ? point.matrixTransform(boardMatrix.inverse().multiply(pathMatrix))
          : point;
        next = { x: placed.x, y: placed.y };
      }
    });
    setPen(next);
  }, [t, poster, reduced]);
  const studentWave = !reduced && frame.speaker === "student" ? Math.sin(t * 11) * 12 : 0;
  const blink = !reduced && t % 3.7 < 0.13 ? 0.2 : 1;
  const bob = reduced ? 0 : Math.sin(t * 2.2) * 1.6;
  const praise = drawProgress(t, 16.4, 0.8);
  const zoom = reduced ? 1 : 1 + 0.06 * frame.greeting * (1 - drawProgress(t, 15.5, 1.5));
  const teacherWave = !reduced && frame.speaker === "teacher" ? Math.sin(t * 11) * 12 : 0;
  return (
    <svg
      ref={svg}
      viewBox="0 0 960 540"
      role="img"
      aria-label="Um aluno e uma professora cumprimentam-se à entrada da escola, enquanto o sol nasce."
      className="morning-board"
    >
      <defs>
        <linearGradient id="gm-dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--morning-dawn-top)" />
          <stop offset="1" stopColor="var(--morning-dawn-low)" />
        </linearGradient>
        <linearGradient id="gm-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--morning-day-top)" />
          <stop offset="0.75" stopColor="var(--morning-day-low)" />
          <stop offset="1" stopColor="var(--morning-horizon)" />
        </linearGradient>
        <radialGradient id="gm-glow">
          <stop offset="0" stopColor="var(--morning-sun)" stopOpacity="0.75" />
          <stop offset="1" stopColor="var(--morning-sun)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gm-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--morning-hill)" />
          <stop offset="1" stopColor="var(--morning-grass)" />
        </linearGradient>
        <clipPath id="morning-sky">
          <rect x="60" y="125" width="840" height="312" rx="16" />
        </clipPath>
      </defs>
      <g className="morning-camera" transform={`translate(560 300) scale(${zoom}) translate(-560 -300)`}>
      <g clipPath="url(#morning-sky)">
        <rect x="60" y="125" width="840" height="312" fill="url(#gm-dawn)" opacity={drawProgress(t, 0.2, 1.2) * (1 - frame.sunrise)} />
        <rect x="60" y="125" width="840" height="312" fill="url(#gm-day)" opacity={frame.sunrise} />
        <circle cx="776" cy={197 + (reduced ? 0 : (1 - frame.sunrise) * 65)} r={150 + frame.sunrise * 40} fill="url(#gm-glow)" opacity={frame.sunrise} />
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            className="morning-cloud"
            opacity={drawProgress(t, 1 + i * 0.6, 1.2) * 0.9}
            transform={`translate(${(reduced ? 0 : (t * (6 + i * 3)) % 120) + [140, 470, 560][i]!} ${[160, 150, 205][i]!}) scale(${[1, 0.7, 0.55][i]!})`}
          >
            <path d="M0 30 Q2 8 26 12 Q36 -6 60 4 Q84 -4 92 18 Q114 18 112 34 Q112 44 98 44 H12 Q-2 44 0 30 Z" />
          </g>
        ))}
        <path className="morning-hill" d="M60 437 V372 Q170 330 300 368 Q430 404 560 356 Q720 300 900 362 V437 Z" opacity={drawProgress(t, 9.2, 1.2) * 0.9} />
        {[0, 1].map((i) => {
          const p = drawProgress(t, 9.6 + i * 0.4, 6);
          return (
            <path
              key={`bird-${i}`}
              className="morning-bird"
              opacity={p > 0 && p < 1 ? 1 : 0}
              transform={`translate(${520 + p * 300 + i * 30} ${170 - p * 40 + i * 14})`}
              d={Math.sin(t * 9 + i) > 0 ? "M0 0 Q7 -8 14 0 Q21 -8 28 0" : "M0 0 Q7 5 14 0 Q21 5 28 0"}
            />
          );
        })}
        <g transform={`translate(0 ${reduced ? 0 : (1 - frame.sunrise) * 65})`}>
          <circle className="morning-sun-fill" cx="776" cy="197" r="39" opacity={frame.sunrise} />
          {STROKES.filter((s) => s.kind === "sun").map((s) => (
            <DrawnStroke key={s.start} stroke={s} time={t} reduced={reduced} />
          ))}
        </g>
        <path
          className="morning-ground"
          d="M60 437 V424 Q180 408 280 424 T550 423 T900 424 V437 Z"
          opacity={frame.sunrise}
        />
      </g>
      <g opacity={1 - frame.greeting * 0.47}>
        <path
          className="morning-school-fill"
          d="M113 433 V268 L233 180 L354 268 V433 Z"
          opacity={drawProgress(t, 2.65, 0.8)}
        />
        {STROKES.filter((s) => !s.kind || s.kind === "landscape").map((s) => (
          <DrawnStroke key={s.start} stroke={s} time={t} reduced={reduced} />
        ))}
        <text x="232" y="320" className="morning-school-label" opacity={drawProgress(t, 2.6, 0.4)}>
          ESCOLA
        </text>
      </g>
      <g className="morning-student" transform={`translate(0 ${frame.speaker === "student" ? bob * 2 - 3 : bob})`}>
        <path
          className="morning-skin"
          d="M448 328 C421 328 421 276 448 276 C479 276 479 328 448 328"
          opacity={drawProgress(t, 4.2, 0.4)}
        />
        <path
          className="morning-shirt"
          d="M432 329 L412 353 L419 385 H475 L481 350 L462 329 Z"
          opacity={drawProgress(t, 5.1, 0.4)}
        />
        {STROKES.filter((s) => s.kind === "student").map((s) => (
          <DrawnStroke key={s.start} stroke={s} time={t} reduced={reduced} />
        ))}
        <g opacity={drawProgress(t, 5.4, 0.3)}>
          <ellipse className="morning-ink-fill" cx="440" cy="297" rx="2.5" ry={2.5 * blink} />
          <ellipse className="morning-ink-fill" cx="458" cy="297" rx="2.5" ry={2.5 * blink} />
          <circle className="morning-cheek" cx="434" cy="306" r="4" /><circle className="morning-cheek" cx="464" cy="306" r="4" />
          <path
            className="morning-stroke"
            d={
              frame.speaker === "student"
                ? "M439 310 Q449 323 458 310 Q449 330 439 310"
                : "M440 311 Q449 319 458 310"
            }
          />
          <g transform={`rotate(${studentWave} 480 350)`}>
            <path
              className="morning-stroke"
              d="M480 350 L498 327 L499 311 M499 320 L492 311 M499 315 L507 307"
            />
          </g>
        </g>
      </g>
      <g className="morning-teacher" transform={`translate(0 ${frame.speaker === "teacher" ? -bob * 2 - 3 : -bob})`}>
        <path
          className="morning-skin"
          d="M651 288 C617 288 617 230 651 230 C683 230 683 288 651 288"
          opacity={drawProgress(t, 6.1, 0.4)}
        />
        <path
          className="morning-dress"
          d="M636 288 L617 326 L628 355 L610 398 H691 L675 354 L684 326 L666 289 Z"
          opacity={drawProgress(t, 7, 0.4)}
        />
        {STROKES.filter((s) => s.kind === "teacher").map((s) => (
          <DrawnStroke key={s.start} stroke={s} time={t} reduced={reduced} />
        ))}
        <g opacity={drawProgress(t, 7.5, 0.3)}>
          <ellipse className="morning-ink-fill" cx="640" cy="255" rx="2.5" ry={2.5 * blink} />
          <ellipse className="morning-ink-fill" cx="658" cy="255" rx="2.5" ry={2.5 * blink} />
          <circle className="morning-cheek" cx="634" cy="264" r="4" /><circle className="morning-cheek" cx="664" cy="264" r="4" />
          <path
            className="morning-stroke"
            d={
              frame.speaker === "teacher"
                ? "M640 270 Q650 284 660 270 Q650 291 640 270"
                : "M640 271 Q650 280 660 270"
            }
          />
          <g transform={`rotate(${teacherWave} 616 320)`}>
            <path
              className="morning-stroke"
              d="M616 320 L593 297 L593 281 M593 287 L586 280 M593 283 L601 274"
            />
          </g>
        </g>
      </g>
      {STROKES.filter((s) => s.kind === "bubble").map((s) => (
        <DrawnStroke key={s.start} stroke={s} time={t} reduced={reduced} />
      ))}
      <g opacity={frame.greeting}>
        <text x="545" y="215" className="morning-bubble-word">
          Good morning!
        </text>
        <text x="480" y="81" className="morning-key-word">
          Good morning
        </text>
        <path
          className="morning-underline"
          d="M287 94 Q480 106 674 94"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - drawProgress(t, 11.15, 0.6)}
        />
        <text x="480" y="121" className="morning-meaning">
          Bom dia · gúd mór-ning
        </text>
      </g>
      <g opacity={drawProgress(t, 16.5, 1)}>
        <path className="morning-check" d="M785 352 L799 366 L827 336" />
        <text x="805" y="397" className="morning-school-label">
          Bom dia!
        </text>
      </g>
      {praise > 0 &&
        [
          [742, 320],
          [850, 330],
          [760, 410],
          [868, 404],
          [805, 300],
        ].map(([x, y], i) => (
          <path
            key={`spark-${i}`}
            className="morning-spark"
            transform={`translate(${x} ${y}) scale(${praise * (0.8 + (i % 3) * 0.2)}) rotate(${reduced ? 0 : t * 40 + i * 30})`}
            opacity={1 - drawProgress(t, 18.5, 1.2)}
            d="M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z"
          />
        ))}
      </g>
      {pen && (
        <g
          transform={`translate(${pen.x} ${pen.y})`}
          aria-hidden="true"
          className="morning-drawing-hand"
        >
          <path
            className="morning-hand"
            d="M18 15 L24 0 Q27 -7 33 -4 L56 10 Q61 14 65 25 L81 63 L47 84 L23 50 Q9 48 8 36 L9 20 Q9 11 18 15 Z"
          />
          <path className="morning-pen" d="M0 0 L29 -43 L37 -38 L8 4 Z" />
          <path className="morning-pen-tip" d="M0 0 L8 4 L-3 7 Z" />
          <path
            className="morning-hand"
            d="M18 15 L22 3 Q25 -3 30 0 L43 13 Q50 20 42 26 L31 20 L28 32"
          />
          <path className="morning-stroke" d="M45 31 L58 39 M39 40 L53 49" />
        </g>
      )}
    </svg>
  );
}
