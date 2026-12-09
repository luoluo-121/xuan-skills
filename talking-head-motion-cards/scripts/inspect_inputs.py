#!/usr/bin/env python3
import argparse
import json
import re
import subprocess
from pathlib import Path


def stamp(value: str) -> float:
    hours, minutes, rest = value.replace(",", ".").split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(rest)


def parse_srt(path: Path):
    raw = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    entries = []
    for block in re.split(r"\n{2,}", raw.strip()):
        lines = block.splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        start, end = [stamp(v.strip()) for v in lines[1].split("-->")]
        entries.append({"id": int(lines[0]) if lines[0].isdigit() else len(entries) + 1, "start": start, "end": end, "text": " ".join(lines[2:]).strip()})
    return entries


parser = argparse.ArgumentParser()
parser.add_argument("video")
parser.add_argument("srt")
parser.add_argument("--out", required=True)
args = parser.parse_args()
video, srt, out = Path(args.video).resolve(), Path(args.srt).resolve(), Path(args.out).resolve()
probe = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)], check=True, capture_output=True, text=True)
media = json.loads(probe.stdout)
entries = parse_srt(srt)
vstream = next(s for s in media["streams"] if s["codec_type"] == "video")
duration = float(media["format"]["duration"])
report = {
    "video": str(video), "srt": str(srt), "durationSeconds": duration,
    "width": int(vstream["width"]), "height": int(vstream["height"]), "fps": vstream.get("avg_frame_rate"),
    "subtitleCount": len(entries), "subtitleStart": entries[0]["start"] if entries else None,
    "subtitleEnd": entries[-1]["end"] if entries else None,
    "subtitleTailGapSeconds": duration - entries[-1]["end"] if entries else None,
    "transcript": "".join(e["text"] for e in entries), "entries": entries,
}
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({k: report[k] for k in ["durationSeconds", "width", "height", "fps", "subtitleCount", "subtitleEnd", "subtitleTailGapSeconds"]}, ensure_ascii=False, indent=2))

