"""Generate the streaming assets for a static ITERA Learn build."""

import subprocess
import sys
from pathlib import Path
from shutil import copyfile

ROOT = Path(__file__).resolve().parents[1]


def main(site):
    vendor = site / "assets" / "vendor"
    hls = ROOT / "node_modules" / "hls.js"
    copyfile(hls / "dist" / "hls.light.min.js", vendor / "hls.light.min.js")
    copyfile(hls / "LICENSE", vendor / "licenses" / "Hlsjs-Apache-2.0.txt")

    for module in range(1, 9):
        name = f"Modulo_{module:02d}"
        stream = site / "videos" / name
        stream.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                "-i", str(ROOT / "videos" / f"{name}.mp4"),
                "-map", "0:v:0", "-map", "0:a:0", "-c", "copy",
                "-hls_time", "12", "-hls_playlist_type", "vod",
                "-hls_flags", "independent_segments",
                "-hls_segment_type", "fmp4",
                "-hls_segment_filename", "segment-%04d.mp4", "index.m3u8",
            ],
            cwd=stream,
            check=True,
        )

        page = site / f"modulo-{module}" / "index.html"
        html = page.read_bytes()
        script = b'video.js" defer'
        if html.count(script) != 1:
            raise ValueError(f"Expected one video script in {page}")
        page.write_bytes(html.replace(script, b'video.js?v=hls-2" defer data-streaming'))


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
