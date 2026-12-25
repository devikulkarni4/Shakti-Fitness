// Draws her result as a picture she can keep. It happens in her browser, and nothing is sent.

import { AREAS, goalOf, LEVEL_WORDS, levelOf } from "./strength-score";
import type { Level, Score } from "./strength-score";

const WIDTH = 1080;
const HEIGHT = 1350;
const SIDE = 90;
const MIDDLE = WIDTH / 2;

type Details = { score: Score; women: string; date: string; sample: boolean };

export function drawResult({ score, women, date, sample }: Details): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const pen = canvas.getContext("2d")!;
  const styles = getComputedStyle(document.documentElement);
  const color = (name: string) => styles.getPropertyValue(`--${name}`).trim();
  const LEVELS: Record<Level, string> = { low: color("low"), building: color("building"), good: color("teal") };

  const write = (text: string, x: number, y: number, size: number, { bold = false, soft = false, align = "left" as CanvasTextAlign } = {}) => {
    pen.font = `${bold ? 600 : 400} ${size}px system-ui, sans-serif`;
    pen.fillStyle = color(soft ? "ink-soft" : "ink");
    pen.textAlign = align;
    pen.fillText(text, x, y);
  };
  const bar = (x: number, y: number, width: number, height: number, fill: string) => {
    pen.fillStyle = fill;
    pen.beginPath();
    pen.roundRect(x, y, width, height, height / 2);
    pen.fill();
  };

  pen.fillStyle = color("page");
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  write("Shakti", SIDE, 120, 44, { bold: true });
  write(sample ? `Sample, ${date}` : date, WIDTH - SIDE, 120, 32, { soft: true, align: "right" });

  const arc = (to: number, stroke: string) => {
    pen.beginPath();
    pen.arc(MIDDLE, 520, 270, Math.PI, Math.PI * (1 + to / 100));
    pen.lineWidth = 44;
    pen.strokeStyle = stroke;
    pen.stroke();
  };
  arc(100, color("line"));
  arc(score.total, LEVELS[levelOf(score.total)]);
  write(String(score.total), MIDDLE, 470, 190, { bold: true, align: "center" });
  write(LEVEL_WORDS[levelOf(score.total)], MIDDLE, 535, 38, { bold: true, align: "center" });
  write(`100 is a good level for ${women}.`, MIDDLE, 625, 36, { soft: true, align: "center" });

  score.parts.forEach(({ area, did, good, score: part }, i) => {
    const y = 740 + i * 125;
    write(AREAS[area].name, SIDE, y, 38, { bold: true });
    write(`${did} of ${good} ${AREAS[area].short}`, WIDTH - SIDE, y, 34, { soft: true, align: "right" });
    bar(SIDE, y + 24, WIDTH - SIDE * 2, 24, color("line"));
    if (part > 0) bar(SIDE, y + 24, Math.max(24, ((WIDTH - SIDE * 2) * part) / 100), 24, LEVELS[levelOf(part)]);
  });

  if (score.focus && score.weekOneGoal !== null) {
    write("My first goal", SIDE, 1135, 32, { soft: true });
    write(goalOf(score.focus, score.weekOneGoal), SIDE, 1185, 42, { bold: true });
  }
  write("A guide, not a medical test.", SIDE, 1265, 26, { soft: true });
  write("© 2026 Devi Kulkarni. Made for 8x's hiring review only.", SIDE, 1302, 24, { soft: true });
  return canvas;
}
