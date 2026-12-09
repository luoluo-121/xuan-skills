#!/usr/bin/env node
import {readFileSync} from "node:fs";

const [compactPath,halfPath,fullscreenPath]=process.argv.slice(2,5);
const durationIndex=process.argv.indexOf("--duration");
const duration=durationIndex>=0?Number(process.argv[durationIndex+1]):NaN;
const evidenceIndex=process.argv.indexOf("--evidence");
const evidencePath=evidenceIndex>=0?process.argv[evidenceIndex+1]:null;
if(!compactPath||!halfPath||!fullscreenPath||!Number.isFinite(duration)||evidenceIndex>=0&&!evidencePath) throw new Error("Usage: validate_triple_plan.mjs COMPACT.json HALF.json FULLSCREEN.json --duration SECONDS [--evidence SCREENRECORD.json]");

const load=(path,pkg)=>JSON.parse(readFileSync(path,"utf8")).map((card)=>({...card,package:pkg}));
const compact=load(compactPath,"compact"),half=load(halfPath,"half"),fullscreen=load(fullscreenPath,"fullscreen"),evidence=evidencePath?load(evidencePath,"evidence"):[];
const timeline=[...compact,...half,...fullscreen,...evidence].sort((a,b)=>a.start-b.start);
const errors=[],warnings=[],frame=1/30,roundingEpsilon=1e-4;
const allowed={compact:new Set(["left-top","right-top","right-bottom"]),half:new Set(["right-half"]),fullscreen:new Set(["fullscreen"]),evidence:new Set(["fullscreen"])};

timeline.forEach((card,index)=>{
  if(!allowed[card.package].has(card.position)) errors.push(`${card.id}: forbidden ${card.package} position ${card.position}`);
  if(card.package!=="evidence"&&!card.sfx) errors.push(`${card.id}: missing one-to-one sfx`);
  if(card.duration<=0) errors.push(`${card.id}: invalid duration`);
  if(card.package==="compact"&&(card.duration<3-frame||card.duration>6+frame)) errors.push(`${card.id}: compact duration ${card.duration.toFixed(3)}s outside 3-6s`);
  if(card.package==="half"&&(card.duration<10-frame||card.duration>30+frame)) {
    if(card.semanticParagraph===true&&card.duration>=10-frame) warnings.push(`${card.id}: ${card.duration.toFixed(3)}s approved as one complete semantic paragraph`);
    else errors.push(`${card.id}: knowledge-dense half duration ${card.duration.toFixed(3)}s outside 10-30s`);
  }
  if(card.package==="fullscreen"&&(!Array.isArray(card.sourceSubtitleIds)||!card.sourceSubtitleIds.length)) errors.push(`${card.id}: fullscreen card needs sourceSubtitleIds`);
  if(card.package==="evidence") {
    const required=["asset","sourceIn","sourceSubtitleIds","software","action","expectedResult","audioPolicy","purpose"];
    for(const key of required) if(!(key in card)||card[key]===null||card[key]==="") errors.push(`${card.id}: evidence missing ${key}`);
    if(!["operation","proof"].includes(card.purpose)) errors.push(`${card.id}: invalid evidence purpose ${card.purpose}`);
    if(!["narration-only","preserve-system-audio"].includes(card.audioPolicy)) errors.push(`${card.id}: invalid evidence audioPolicy ${card.audioPolicy}`);
    if(card.duration<3-frame||card.duration>8+frame) warnings.push(`${card.id}: evidence duration ${card.duration.toFixed(3)}s outside normal 3-8s; verify semantic necessity`);
  }
  if(index===0&&Math.abs(card.start)>frame) errors.push(`timeline starts at ${card.start.toFixed(3)}s, expected 0`);
  if(index){
    const previous=timeline[index-1];
    const delta=card.start-(previous.start+previous.duration);
    if(delta>frame) errors.push(`${card.id}: uncovered gap ${delta.toFixed(3)}s`);
    if(delta<-roundingEpsilon) errors.push(`${card.id}: overlap ${(-delta).toFixed(3)}s; crossfades are forbidden`);
    if(card.package==="fullscreen"&&previous.package==="fullscreen") warnings.push(`${card.id}: adjacent fullscreen thesis cards; verify both are core points`);
  }
});

const finalEnd=timeline.length?timeline.at(-1).start+timeline.at(-1).duration:0;
if(Math.abs(finalEnd-duration)>frame) errors.push(`timeline ends at ${finalEnd.toFixed(3)}s, expected ${duration.toFixed(3)}s`);
const report={valid:errors.length===0,durationSeconds:duration,totalSegments:timeline.length,compactCards:compact.length,halfCards:half.length,fullscreenCards:fullscreen.length,evidenceClips:evidence.length,fullscreenWindows:fullscreen.map((card)=>({id:card.id,start:card.start,end:card.start+card.duration,sourceSubtitleIds:card.sourceSubtitleIds})),evidenceWindows:evidence.map((card)=>({id:card.id,start:card.start,end:card.start+card.duration,asset:card.asset,purpose:card.purpose,sourceSubtitleIds:card.sourceSubtitleIds})),combinedStartSeconds:timeline[0]?.start??null,combinedEndSeconds:finalEnd,totalSfxEvents:timeline.filter((card)=>card.sfx).length,warnings,errors};
console.log(JSON.stringify(report,null,2));
if(errors.length) process.exit(1);
