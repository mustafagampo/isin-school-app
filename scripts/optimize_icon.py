from pathlib import Path
from PIL import Image, ImageChops

source = Path("/home/ubuntu/upload/1000020434.png")
target = Path("/home/ubuntu/isin-school-app/assets/images/official-school-icon.png")
original = Image.open(source).convert("RGBA")
original.save(target, format="PNG", optimize=True, compress_level=9)
optimized = Image.open(target).convert("RGBA")
if ImageChops.difference(original, optimized).getbbox() is not None:
    raise RuntimeError("The optimized PNG differs from the original pixels")
print(f"{target.stat().st_size}")
