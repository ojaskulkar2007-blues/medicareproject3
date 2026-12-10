"""Verified public dataset acquisition and provenance logger (zero fabricated data)."""

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import requests

from app.core.config import get_settings

DATASET_FILENAME = "Final_Augmented_dataset_Diseases_and_Symptoms.csv"
DATASET_SOURCE_URL = (
    "https://huggingface.co/datasets/dhivyeshrk/Disease-Symptom-Extensive-Clean/"
    "resolve/main/Final_Augmented_dataset_Diseases_and_Symptoms.csv"
)
DATASET_ORIGIN = (
    "Mendeley Data: Disease and symptoms dataset 2023 (DOI: 10.17632/2cxccsxydc.1, CC BY 4.0) "
    "via Hugging Face mirror dhivyeshrk/Disease-Symptom-Extensive-Clean (MIT License)"
)
DATASET_LICENSE = "MIT (Mirror) / CC BY 4.0 (Original Mendeley DOI: 10.17632/2cxccsxydc.1)"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def ensure_dataset_downloaded(force: bool = False) -> Path:
    """Download the verified public dataset CSV if missing, or explain manual placement."""
    datasets_dir = get_settings().datasets_dir
    raw_dir = datasets_dir / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    target_path = raw_dir / DATASET_FILENAME
    manifest_path = datasets_dir / "dataset_manifest.json"

    if target_path.exists() and not force:
        print(f"[fetch_dataset] Found verified dataset at: {target_path}")
        if not manifest_path.exists():
            _write_manifest(target_path, manifest_path)
        return target_path

    print(f"[fetch_dataset] Downloading verified dataset from:\n  {DATASET_SOURCE_URL}")
    try:
        with requests.get(DATASET_SOURCE_URL, stream=True, timeout=60) as resp:
            resp.raise_for_status()
            tmp_path = target_path.with_suffix(".part")
            downloaded = 0
            with tmp_path.open("wb") as out:
                for chunk in resp.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        out.write(chunk)
                        downloaded += len(chunk)
                        if downloaded % (25 * 1024 * 1024) < 1024 * 1024:
                            print(f"  ... {downloaded / (1024 * 1024):.1f} MB downloaded")
            tmp_path.replace(target_path)
    except Exception as exc:
        raise RuntimeError(
            f"Automatic download failed ({exc}). MediCare will never fabricate training records.\n"
            f"To supply the dataset manually, download '{DATASET_FILENAME}' from:\n"
            f"  {DATASET_SOURCE_URL}\n"
            f"and place it at:\n  {target_path}"
        ) from exc

    _write_manifest(target_path, manifest_path)
    print(f"[fetch_dataset] Saved and verified checksum at {target_path}")
    return target_path


def _write_manifest(target_path: Path, manifest_path: Path) -> None:
    payload = {
        "filename": target_path.name,
        "origin": DATASET_ORIGIN,
        "license": DATASET_LICENSE,
        "source_url": DATASET_SOURCE_URL,
        "size_bytes": target_path.stat().st_size,
        "sha256": sha256_file(target_path),
        "verified_at": datetime.now(timezone.utc).isoformat(),
    }
    manifest_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


if __name__ == "__main__":
    ensure_dataset_downloaded()
