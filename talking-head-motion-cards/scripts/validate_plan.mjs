#!/usr/bin/env node
import {readFileSync} from "node:fs";

const planPath = process.argv[2];
const durationIndex = process.argv.indexOf("--duration");
const modeIndex = process.argv.indexOf("--mode");
const mode = modeIndex >= 0 ? process.argv[modeIndex + 1] : "compact";
const scheduleIndex = process.argv.indexOf("--schedule");
const schedule = scheduleIndex >= 0 ? process.argv[scheduleIndex + 1] : "complementary";
const videoDuration = durationIndex >= 0 ? Number(process.argv[durationIndex + 1]) : NaN;
if (!planPath || !Number.isFinite(videoDuration) || !["compact", "half"].includes(mode) || !["complementary", "independent"].includes(schedule)) throw new Error("Usage: validate_plan.mjs PLAN.json --duration SECONDS --mode compact|half [--schedule complementary|independent]");
const plan = JSON.parse(readFileSync(planPath, "utf8"));
const required = ["id","start","duration","template","position","kicker","title","subtitle","items","accent","sfx"];
const compactCycle = ["left-top", "right-top", "right-bottom"];
const allowedPositions = new Set(mode === "compact" ? compactCycle : ["right-half"]);
const errors = [];
const warnings = [];
plan.forEach((card, i) => {
  for (const key of required) if (!(key in card)) errors.push(`${card.id ?? i}: missing ${key}`);
  if (!allowedPositions.has(card.position)) errors.push(`${card.id}: forbidden position ${card.position}`);
  if (card.start < 0 || card.duration <= 0) errors.push(`${card.id}: invalid timing`);
  if (card.start + card.duration > videoDuration + 0.04) errors.push(`${card.id}: ends after video`);
  if (i && card.start < plan[i - 1].start) errors.push(`${card.id}: plan not sorted`);
  if (mode === "compact" && card.position !== compactCycle[i % compactCycle.length]) errors.push(`${card.id}: expected compact position ${compactCycle[i % compactCycle.length]}, got ${card.position}`);
  if (schedule === "independent" && i && card.start - plan[i - 1].start > 8.0001) errors.push(`${card.id}: start gap ${(card.start - plan[i - 1].start).toFixed(3)}s > hard maximum 8s`);
  else if (schedule === "independent" && i && card.start - plan[i - 1].start > 5.0001) warnings.push(`${card.id}: start gap ${(card.start - plan[i - 1].start).toFixed(3)}s > 5s target`);
  if (i && card.template === plan[i - 1].template) errors.push(`${card.id}: repeats adjacent template ${card.template}`);
});
const report = {
  valid: errors.length === 0, mode, schedule, cardCount: plan.length, sfxEventCount: plan.filter((card) => typeof card.sfx === "string" && card.sfx.length > 0).length,
  maxStartGapSeconds: plan.length > 1 ? Math.max(...plan.slice(1).map((card, i) => card.start - plan[i].start)) : 0,
  lastCardEndSeconds: plan.length ? plan.at(-1).start + plan.at(-1).duration : 0,
  gapsOverFiveSeconds: warnings.length,
  templates: [...new Set(plan.map((card) => card.template))], positions: [...new Set(plan.map((card) => card.position))], warnings, errors,
};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
