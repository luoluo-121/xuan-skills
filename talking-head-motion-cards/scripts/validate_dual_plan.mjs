#!/usr/bin/env node
import {readFileSync} from "node:fs";

const compactPath=process.argv[2],halfPath=process.argv[3];
const durationIndex=process.argv.indexOf("--duration");
const duration=durationIndex>=0?Number(process.argv[durationIndex+1]):NaN;
if(!compactPath||!halfPath||!Number.isFinite(duration)) throw new Error("Usage: validate_dual_plan.mjs COMPACT.json HALF.json --duration SECONDS");
const compact=JSON.parse(readFileSync(compactPath,"utf8")).map((card)=>({...card,package:"compact"}));
const half=JSON.parse(readFileSync(halfPath,"utf8")).map((card)=>({...card,package:"half"}));
const merged=[...compact,...half].sort((a,b)=>a.start-b.start);
const errors=[],warnings=[],frame=1/30,roundingEpsilon=1e-4;
if(!merged.length) errors.push("combined plan is empty");
if(merged.length&&Math.abs(merged[0].start)>frame) errors.push(`combined timeline starts at ${merged[0].start.toFixed(3)}s, expected 0`);
merged.forEach((card,i)=>{
  if(card.duration<3-frame) errors.push(`${card.id}: duration ${card.duration.toFixed(3)}s < 3s`);
  if(card.duration>5+frame) errors.push(`${card.id}: duration ${card.duration.toFixed(3)}s > 5s`);
  if(!card.sfx) errors.push(`${card.id}: missing one-to-one sfx`);
  if(i&&card.package===merged[i-1].package) errors.push(`${card.id}: package does not alternate after ${merged[i-1].id}`);
  if(i){const previousEnd=merged[i-1].start+merged[i-1].duration;const delta=card.start-previousEnd;if(delta>frame) errors.push(`${card.id}: uncovered gap ${delta.toFixed(3)}s`);if(delta<-roundingEpsilon) errors.push(`${card.id}: overlap ${(-delta).toFixed(3)}s; crossfades are forbidden`);}
});
const lastEnd=merged.length?merged.at(-1).start+merged.at(-1).duration:0;
if(Math.abs(lastEnd-duration)>frame) errors.push(`combined timeline ends at ${lastEnd.toFixed(3)}s, expected ${duration.toFixed(3)}s`);
const report={valid:errors.length===0,durationSeconds:duration,combinedSegmentCount:merged.length,compactCardCount:compact.length,halfCardCount:half.length,totalSfxEventCount:merged.filter(c=>c.sfx).length,minSegmentDurationSeconds:merged.length?Math.min(...merged.map(c=>c.duration)):0,maxSegmentDurationSeconds:merged.length?Math.max(...merged.map(c=>c.duration)):0,combinedStartSeconds:merged[0]?.start??null,combinedEndSeconds:lastEnd,packageOrder:merged.map(c=>c.package),timeline:merged.map(c=>({id:c.id,package:c.package,start:c.start,end:c.start+c.duration,duration:c.duration,sfx:c.sfx})),warnings,errors};
console.log(JSON.stringify(report,null,2));
if(errors.length) process.exit(1);
