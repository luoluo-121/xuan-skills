#!/usr/bin/env node
import {mkdirSync, readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {dirname, resolve} from "node:path";

const planPath = process.argv[2];
const outputPath = process.argv[3];
if (!planPath || !outputPath) throw new Error("Usage: build_sfx_track.mjs PLAN.json OUTPUT.wav");
const plan = JSON.parse(readFileSync(planPath, "utf8"));
const durationArg = process.argv.indexOf("--duration");
const duration = durationArg >= 0 ? Number(process.argv[durationArg + 1]) : Math.max(...plan.map((c) => c.start + c.duration));
const out = resolve(outputPath);
const assetDir = resolve(dirname(out), ".generated-sfx");
mkdirSync(assetDir, {recursive: true}); mkdirSync(dirname(out), {recursive: true});
const run = (args) => { const r = spawnSync("ffmpeg", ["-hide_banner","-loglevel","error","-y",...args], {stdio:"inherit"}); if (r.status) process.exit(r.status); };
const specs = {
  impact:["sine=frequency=92:duration=0.38:sample_rate=48000","volume=0.8,afade=t=out:st=0.08:d=0.30"],
  whoosh:["anoisesrc=color=pink:duration=0.42:sample_rate=48000","highpass=f=280,lowpass=f=6500,volume=0.19,afade=t=in:st=0:d=0.15,afade=t=out:st=0.22:d=0.20"],
  blip:["aevalsrc=0.32*sin(2*PI*(620+1600*t)*t):s=48000:d=0.20","afade=t=out:st=0.06:d=0.14"],
  page:["anoisesrc=color=brown:duration=0.28:sample_rate=48000","highpass=f=750,lowpass=f=8000,volume=0.34,afade=t=out:st=0.06:d=0.22"],
  tick:["sine=frequency=1450:duration=0.085:sample_rate=48000","volume=0.30,afade=t=out:st=0.015:d=0.07"],
  pop:["aevalsrc=0.30*sin(2*PI*(720-1700*t)*t):s=48000:d=0.18","afade=t=out:st=0.04:d=0.14"],
  swirl:["aevalsrc=0.18*sin(2*PI*(320+1100*t)*t)+0.10*sin(2*PI*(610+700*t)*t):s=48000:d=0.46","afade=t=in:st=0:d=0.06,afade=t=out:st=0.25:d=0.21"],
  warning:["aevalsrc=0.20*sin(2*PI*210*t)+0.10*sin(2*PI*420*t):s=48000:d=0.46","tremolo=f=8:d=0.65,afade=t=out:st=0.30:d=0.16"],
  chime:["aevalsrc=0.19*sin(2*PI*660*t)+0.12*sin(2*PI*990*t)+0.07*sin(2*PI*1320*t):s=48000:d=0.62","afade=t=out:st=0.12:d=0.50"],
};
for (const name of new Set(plan.map((c) => c.sfx))) { const [src, filter] = specs[name] ?? specs.tick; run(["-f","lavfi","-i",src,"-af",filter,"-c:a","pcm_s24le",resolve(assetDir,`${name}.wav`)]); }
const args=["-f","lavfi","-t",String(duration),"-i","anullsrc=r=48000:cl=stereo"];
for(const card of plan) args.push("-i",resolve(assetDir,`${card.sfx}.wav`));
const filters=["[0:a]volume=0[base]"], labels=["[base]"];
plan.forEach((card,i)=>{const label=`s${i+1}`,delay=Math.round(card.start*1000);filters.push(`[${i+1}:a]adelay=${delay}:all=1,volume=0.62[${label}]`);labels.push(`[${label}]`);});
filters.push(`${labels.join("")}amix=inputs=${labels.length}:duration=first:normalize=0,volume=2.2,alimiter=limit=0.92,aformat=sample_rates=48000:channel_layouts=stereo[out]`);
run([...args,"-filter_complex",filters.join(";"),"-map","[out]","-t",String(duration),"-c:a","pcm_s24le",out]);
