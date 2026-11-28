import os
import sys
from pathlib import Path

from PIL import Image  # type: ignore

CURRENT_DIR = Path(__file__).resolve().parent
ROOT_DIR = CURRENT_DIR.parent
for p in (str(ROOT_DIR), str(CURRENT_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend.model.predict import predict
except ImportError:
    from model.predict import predict  # type: ignore[import-not-found]

# Create a test authentic image if missing
test_img_path = str(CURRENT_DIR / "test_image.jpg")
if not os.path.exists(test_img_path):
    img = Image.new("RGB", (300, 300), color=(150, 100, 50))
    img.save(test_img_path, "JPEG")

print("Calling predict on test image:", test_img_path)
res = predict(test_img_path, debug=True)
print("Result:", res)
