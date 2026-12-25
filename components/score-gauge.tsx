import { LEVEL_WORDS, levelOf } from "../lib/strength-score";

const RADIUS = 100;
const CENTER = { x: 120, y: 114 };
const ARC = `M${CENTER.x - RADIUS} ${CENTER.y}A${RADIUS} ${RADIUS} 0 0 1 ${CENTER.x + RADIUS} ${CENTER.y}`;

/** A dot and a few words for how close to good she is. */
export function LevelTag({ score }: { score: number }) {
  const level = levelOf(score);
  return <span className={`level ${level}`}><i aria-hidden="true" />{LEVEL_WORDS[level]}</span>;
}

/** Her total on a scale from red through yellow to the good level. "at" is where the reveal has reached. */
export function ScoreGauge({ score, at }: { score: number; at: number }) {
  const angle = Math.PI * (1 - at / 100);
  return (
    <div className={`gauge ${levelOf(score)}`}>
      <svg viewBox="0 0 240 142" aria-hidden="true">
        <path className="zone low" d={ARC} pathLength={100} strokeDasharray="49.500 100" />
        <path className="zone building" d={ARC} pathLength={100} strokeDasharray="49.500 100" strokeDashoffset={-50.5} />
        {at > 0 && <path className="reached" d={ARC} pathLength={100} strokeDasharray={`${at} 200`} />}
        <circle cx={CENTER.x + RADIUS * Math.cos(angle)} cy={CENTER.y - RADIUS * Math.sin(angle)} r={11} />
        <text x={CENTER.x - RADIUS} y={138}>0</text>
        <text x={CENTER.x + RADIUS} y={138}>100</text>
      </svg>
      <p className="huge">
        <b className="spoken">{score} out of 100</b>
        <b aria-hidden="true">{Math.round(at)}</b>
      </p>
      <LevelTag score={score} />
    </div>
  );
}
