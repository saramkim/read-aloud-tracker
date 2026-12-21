"""Build a small, fixed evaluation from two public archives. No extraction or downloads."""

import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
import tarfile
import zipfile

import soundfile


AUDIO = "176ec501490eced2d6c1f89f4f0ddc7dfe799e649e5322f8ba49fe3ff50c8012"
ALIGNMENTS = "6ac1d003cf54dbf7968adc8f3a0ce59e0345d8458847477bb70d57f49c577b16"


def verify(path, digest):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != digest:
            raise ValueError(f"Unexpected archive: {path}")


def alignments(archive, key, tokens):
    speaker, chapter, _ = key.split("-")
    try:
        data = archive.read(f"dev-clean/{speaker}/{chapter}/{key}.TextGrid")
    except KeyError:
        return None
    tier = data.decode("utf-8-sig").split('name = "phones"')[0]
    words = re.findall(r'xmin = ([\d.]+)\s+xmax = ([\d.]+)\s+text = "([^"]+)"', tier)
    if not words or [w[2].upper() for w in words] != tokens:
        return None
    if not all(re.fullmatch("[A-Z]+(?:'[A-Z]+)*", token) for token in tokens):
        return None
    return [[round(float(a) * 16000), round(float(b) * 16000)] for a, b, _ in words]


def select(texts, archive):
    # Earliest matching four consecutive clips in one chapter per reader.
    # Decide the list before loading the tracker or looking at predictions.
    selection = {}
    for key in sorted(texts):
        speaker, chapter, number = key.split("-")
        if speaker in selection:
            continue
        clips = []
        for i in range(int(number), int(number) + 4):
            name = f"{speaker}-{chapter}-{i:04d}"
            if name not in texts:
                break
            times = alignments(archive, name, texts[name])
            if times is None:
                break
            clips.append(dict(name=name, text=" ".join(texts[name]), times=times))
        if len(clips) == 4:
            selection[speaker] = clips
    if len(selection) != 26:
        raise ValueError(f"Found {len(selection)} readers, expected 26")
    return list(selection.values())


def read_corpus(audio_path, labels_path):
    verify(audio_path, AUDIO)
    verify(labels_path, ALIGNMENTS)
    texts = {}
    with tarfile.open(audio_path, "r|gz") as audio:
        for entry in audio:
            if entry.name.endswith(".trans.txt"):
                for line in audio.extractfile(entry).read().decode().splitlines():
                    name, *tokens = line.split()
                    texts[name] = tokens
    with zipfile.ZipFile(labels_path) as archive:
        readers = select(texts, archive)
    wanted = {clip["name"]: clip for clips in readers for clip in clips}
    with tarfile.open(audio_path, "r|gz") as audio:
        for entry in audio:
            clip = wanted.get(Path(entry.name).stem)
            if clip is None or not entry.name.endswith(".flac"):
                continue
            raw = io.BytesIO(audio.extractfile(entry).read())
            pcm, rate = soundfile.read(raw, dtype="int16")
            if rate != 16000 or pcm.ndim != 1:
                raise ValueError("Expected mono 16 kHz input")
            # The last endpoint in a grid can be rounded up to a 10 ms tick.
            clip["times"][-1][1] = min(clip["times"][-1][1], len(pcm))
            clip["audio"] = base64.b64encode(pcm.astype("<i2").tobytes()).decode()
    return readers


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path, help="dev-clean-2.tar.gz")
    parser.add_argument("labels", type=Path, help="librispeech_alignments.zip")
    args = parser.parse_args()
    corpus = read_corpus(args.audio, args.labels)
    subprocess.run(
        ["node", Path(__file__).with_suffix(".mjs")],
        input=json.dumps(corpus).encode(),
        check=True,
    )
