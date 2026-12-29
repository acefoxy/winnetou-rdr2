#!/usr/bin/env python3
"""
Offline Nederlandse audio-pipeline voor Winnetou I (Prisma Pockets vertellingen).
Leest src/data/narration/book01_narration.json als single source of truth,
past een fonetisch Karl May-uitspraakwoordenboek toe voor edge-tts (nl-NL-MaartenNeural),
cached per alinea met SHA-256 en schrijft public/assets/audio/narration/manifest.json.

Gebruik:
  pip install edge-tts
  python3 scripts/generate_narration.py
"""
import asyncio
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_JSON = ROOT / "src/data/narration/book01_narration.json"
OUT_DIR = ROOT / "public/assets/audio/narration"
MANIFEST_PATH = OUT_DIR / "manifest.json"
VOICE = "nl-NL-MaartenNeural"

# Alleen voor TTS-invoer (ondertiteling blijft originele spelling!)
PHONETIC_MAP = {
    "Intschu-tschuna": "Intsjoe-tsjoena",
    "Nscho-tschi": "Ntsjo-tsjie",
    "Klekih-petra": "Klekig-petra",
    "Hatatitla": "Hata-tietla",
    "Iltschi": "Iltsjie",
    "Nugget-tsil": "Nugget-tsiel",
    "Schar-lih": "Sjar-lie",
    "Tangua": "Tangoea",
    "Bärentöter": "Berentoter",
    "Henrystutzen": "Henrie-stoetsen",
    "Silberbüchse": "Zilber-buksje",
    "Winnetou": "Winnetoe",
    "Hawkens": "Hokens",
    "Old Shatterhand": "Old Sjetterhend",
    "greenhorn": "grienhorn",
    "Greenhorn": "Grienhorn",
}


def apply_phonetics(text: str) -> str:
    out = text
    for src, dst in PHONETIC_MAP.items():
        out = out.replace(src, dst)
    return out


async def main() -> None:
    try:
        import edge_tts  # type: ignore
    except ImportError:
        raise SystemExit("edge-tts ontbreekt. Installeer met: pip install edge-tts")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(SRC_JSON.read_text(encoding="utf-8"))
    old_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"entries": {}}
    new_entries = {}

    for block in data.get("blocks", []):
        bid = block["id"]
        chunks = []
        old_chunks = {c["index"]: c for c in old_manifest.get("entries", {}).get(bid, {}).get("chunks", [])}
        for idx, para in enumerate(block.get("paragraphs", [])):
            spoken = apply_phonetics(para)
            h = hashlib.sha256(f"{VOICE}|{spoken}".encode("utf-8")).hexdigest()[:16]
            filename = f"{bid}_p{idx:02d}.mp3"
            out_file = OUT_DIR / filename
            if old_chunks.get(idx, {}).get("hash") == h and out_file.exists():
                print(f"[skip] {filename}")
            else:
                print(f"[tts]  {filename}")
                comm = edge_tts.Communicate(spoken, VOICE, rate="-4%")
                await comm.save(str(out_file))
            chunks.append({"index": idx, "file": f"./assets/audio/narration/{filename}", "hash": h})
        new_entries[bid] = {"id": bid, "chunks": chunks}

    MANIFEST_PATH.write_text(json.dumps({"entries": new_entries}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Klaar! Manifest bijgewerkt: {MANIFEST_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
