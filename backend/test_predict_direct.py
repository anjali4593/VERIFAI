import sys
import os
from PIL import Image

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(CURRENT_DIR, "model")
if MODEL_DIR not in sys.path:
    sys.path.insert(0, MODEL_DIR)

try:
    from model.predict import predict
except ImportError:
    try:
        from backend.model.predict import predict
    except ImportError:
        from predict import predict  # type: ignore[import-not-found]

# Create a test authentic image
test_img_path = os.path.join(CURRENT_DIR, "test_image.jpg")
if not os.path.exists(test_img_path):
    img = Image.new("RGB", (300, 300), color=(150, 100, 50))
    img.save(test_img_path, "JPEG")

print("Calling predict on test image:", test_img_path)
res = predict(test_img_path, debug=True)
print("Result:", res)
