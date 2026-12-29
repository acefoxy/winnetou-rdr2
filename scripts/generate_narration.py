#!/usr/bin/env python3
"""
Offline Nederlandse audio-pipeline voor Winnetou I (Prisma Pockets vertellingen).
Leest src/data/narration/book01_narration.json als single source of truth,
past een fonetisch Karl May-uitspraakwoordenboek toe voor edge-tts (nl-NL-MaartenNeural),
cached per alinea met SHA-256 en schrijft public/assets/audio/narration/manifest.json.

Gebruik (PEP 668-veilig met venv, werkt ook zonder ensurepip/python3-venv):
  python3 -m venv --without-pip .venv
  pip --python .venv/bin/python install edge-tts
  .venv/bin/python scripts/generate_narration.py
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
    out = text.replace(" — ", ", ").replace("—", ", ")
    for src, dst in PHONETIC_MAP.items():
        out = out.replace(src, dst)
    return out


async def synthesize_with_retry(edge_tts, text: str, out_file: Path) -> None:
    backoffs = [2, 4, 6, 10, 15]
    tmp_file = out_file.with_suffix(".mp3.tmp")
    last_err: Exception | None = None
    for attempt in range(len(backoffs) + 1):
        try:
            if tmp_file.exists():
                tmp_file.unlink()
            comm = edge_tts.Communicate(text, VOICE, rate="-4%")
            await comm.save(str(tmp_file))
            if not tmp_file.exists() or tmp_file.stat().st_size <= 1024:
                raise RuntimeError("Leeg of te klein audiobestand ontvangen")
            tmp_file.replace(out_file)
            return
        except Exception as err:
            last_err = err
            if tmp_file.exists():
                tmp_file.unlink()
            if attempt < len(backoffs):
                wait = backoffs[attempt]
                print(f"  [retry {attempt + 1}/{len(backoffs)}] {out_file.name}: {type(err).__name__}, wacht {wait}s...")
                await asyncio.sleep(wait)
    raise RuntimeError(f"Mislukt na {len(backoffs) + 1} pogingen voor {out_file.name}: {last_err}")


async def main() -> None:
    try:
        import edge_tts  # type: ignore
    except ImportError:
        raise SystemExit(
            "edge-tts ontbreekt. Installeer in een venv met: "
            "python3 -m venv --without-pip .venv && pip --python .venv/bin/python install edge-tts && .venv/bin/python scripts/generate_narration.py"
        )

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(SRC_JSON.read_text(encoding="utf-8"))
    old_manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"entries": {}}
    new_entries = dict(old_manifest.get("entries", {}))

    for block in data.get("blocks", []):
        bid = block["id"]
        chunks = []
        old_chunks = {c["index"]: c for c in old_manifest.get("entries", {}).get(bid, {}).get("chunks", [])}
        for idx, para in enumerate(block.get("paragraphs", [])):
            spoken = apply_phonetics(para)
            h = hashlib.sha256(f"{VOICE}|{spoken}".encode("utf-8")).hexdigest()[:16]
            filename = f"{bid}_p{idx:02d}.mp3"
            out_file = OUT_DIR / filename
            valid_existing = out_file.exists() and out_file.stat().st_size > 1024
            if valid_existing and (old_chunks.get(idx, {}).get("hash") == h or not old_chunks):
                print(f"[skip] {filename}")
            else:
                print(f"[tts]  {filename}", flush=True)
                await synthesize_with_retry(edge_tts, spoken, out_file)
                await asyncio.sleep(0.75)
            chunks.append({"index": idx, "file": f"./assets/audio/narration/{filename}", "hash": h})
            new_entries[bid] = {"id": bid, "chunks": chunks}
            MANIFEST_PATH.write_text(json.dumps({"entries": new_entries}, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Klaar! Manifest bijgewerkt: {MANIFEST_PATH}")


if __name__ == "__main__":
    asyncio.run(main())
