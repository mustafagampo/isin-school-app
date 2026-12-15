from pathlib import Path
from PIL import Image

source = Path("/home/ubuntu/isin-school-app/assets/images/official-school-icon.png")
target = Path("/home/ubuntu/isin-school-app/assets/images/android-icon-foreground.png")
canvas_size = 1024
safe_size = 700

logo = Image.open(source).convert("RGBA")
logo.thumbnail((safe_size, safe_size), Image.Resampling.LANCZOS)
canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
offset = ((canvas_size - logo.width) // 2, (canvas_size - logo.height) // 2)
canvas.alpha_composite(logo, offset)
canvas.save(target, format="PNG", optimize=True, compress_level=9)
print(f"foreground={canvas.size}; logo={logo.size}; offset={offset}")
