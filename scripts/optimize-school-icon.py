from pathlib import Path
from PIL import Image

SOURCE = Path("/home/ubuntu/upload/1000020434.png")
OUTPUTS = {
    Path("/home/ubuntu/isin-school-app/assets/images/icon.png"): 512,
    Path("/home/ubuntu/isin-school-app/assets/images/splash-icon.png"): 512,
    Path("/home/ubuntu/isin-school-app/assets/images/favicon.png"): 192,
    Path("/home/ubuntu/isin-school-app/assets/images/android-icon-foreground.png"): 512,
}

source = Image.open(SOURCE).convert("RGBA")

for destination, canvas_size in OUTPUTS.items():
    scale = min(canvas_size / source.width, canvas_size / source.height)
    resized = source.resize(
        (round(source.width * scale), round(source.height * scale)),
        Image.Resampling.LANCZOS,
    )
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 255))
    offset = ((canvas_size - resized.width) // 2, (canvas_size - resized.height) // 2)
    canvas.alpha_composite(resized, offset)
    canvas.save(destination, "PNG", optimize=True, compress_level=9)
    print(f"{destination.name}: {canvas.size[0]}x{canvas.size[1]}, {destination.stat().st_size} bytes")
