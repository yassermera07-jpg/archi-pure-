from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "public" / "projects"
OUTPUT = ROOT / "public" / "projects-watermarked"
LOGO_PATH = ROOT / "public" / "archi-pure-watermark.png"

CATEGORIES = [
    "exterior-renders",
    "interior-renders",
    "national-competitions",
]

SUPPORTED = {".jpg", ".jpeg", ".png", ".webp"}

if not LOGO_PATH.exists():
    raise FileNotFoundError(f"Watermark not found: {LOGO_PATH}")

logo = Image.open(LOGO_PATH).convert("RGBA")

processed = 0

for category in CATEGORIES:
    source_folder = SOURCE / category
    output_folder = OUTPUT / category
    output_folder.mkdir(parents=True, exist_ok=True)

    for source_path in source_folder.iterdir():
        if not source_path.is_file() or source_path.suffix.lower() not in SUPPORTED:
            continue

        with Image.open(source_path) as original:
            image = original.convert("RGBA")

        width, height = image.size

        watermark_width = max(1, int(width * 0.16))
        watermark_height = max(
            1,
            round(logo.height * watermark_width / logo.width)
        )

        watermark = logo.resize(
            (watermark_width, watermark_height),
            Image.Resampling.LANCZOS
        )

        alpha = watermark.getchannel("A").point(
            lambda value: int(value * 0.88)
        )
        watermark.putalpha(alpha)

        margin = max(12, int(width * 0.025))
        position = (
            margin,
            height - watermark_height - margin
        )

        image.alpha_composite(watermark, position)

        output_path = output_folder / source_path.name
        extension = source_path.suffix.lower()

        if extension in {".jpg", ".jpeg"}:
            image.convert("RGB").save(
                output_path,
                "JPEG",
                quality=95,
                optimize=True
            )
        elif extension == ".webp":
            image.save(output_path, "WEBP", quality=95, method=6)
        else:
            image.save(output_path, "PNG", optimize=True)

        processed += 1
        print(f"Watermarked: {category}/{source_path.name}")

print(f"\nFinished. Total images watermarked: {processed}")
print(f"Output folder: {OUTPUT}")
