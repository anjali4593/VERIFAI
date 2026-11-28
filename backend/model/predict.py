import io
import os
import sys
import logging
import numpy as np
import torch
import timm
from PIL import Image, ImageChops
import torchvision.transforms as T

# Configure module logger
logger = logging.getLogger("VERIFAI_Predict")
if not logger.handlers:
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(logging.Formatter("[%(asctime)s] [VERIFAI_MODEL] %(message)s", datefmt="%H:%M:%S"))
    logger.addHandler(handler)
    logger.setLevel(logging.INFO)

DEV = "cuda" if torch.cuda.is_available() else "cpu"
MODEL = timm.create_model("efficientnet_b0", pretrained=False, num_classes=2)

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
WEIGHTS_PATH = os.path.join(MODEL_DIR, "forgery_effb0_ela.pth")
if not os.path.exists(WEIGHTS_PATH) and os.path.exists("forgery_effb0_ela.pth"):
    WEIGHTS_PATH = "forgery_effb0_ela.pth"

if not os.path.exists(WEIGHTS_PATH):
    raise FileNotFoundError(f"Model weights file not found at {WEIGHTS_PATH}")

MODEL.load_state_dict(torch.load(WEIGHTS_PATH, map_location=DEV))
MODEL.to(DEV).eval()

# Standard ELA transformation pipeline matching CASIA v2 training
TF = T.Compose([
    T.Resize((224, 224)),
    T.ToTensor(),
    T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

def ela_image(img: Image.Image, q: int = 90, scale: int = 15) -> Image.Image:
    """
    Error Level Analysis (ELA) Preprocessing:
    1. Re-save image to in-memory JPEG at quality Q=90
    2. Compute absolute difference between original and re-saved
    3. Amplify residual pixel differences by scale factor 15
    """
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=q)
    buf.seek(0)
    diff = ImageChops.difference(img, Image.open(buf))
    arr = np.asarray(diff).astype(np.float32) * scale
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

def predict(image_path: str, debug: bool = True) -> dict:
    """
    Run inference on an image path.
    Class 0 = authentic
    Class 1 = forged / tampered
    """
    img = Image.open(image_path).convert("RGB")
    ela = ela_image(img)
    x = TF(ela).unsqueeze(0).to(DEV)
    
    with torch.no_grad():
        logits = MODEL(x)
        prob = torch.softmax(logits, 1)[0].cpu().tolist()
    
    # Class 0: authentic, Class 1: forged
    p_auth = float(prob[0])
    p_forged = float(prob[1])
    is_forged = p_forged > p_auth
    
    label = "forged" if is_forged else "authentic"
    verdict = "Likely Forged" if is_forged else "Likely Authentic"
    confidence = round(max(p_auth, p_forged), 4)
    
    if debug or os.environ.get("VERIFAI_DEBUG") == "1":
        logger.info(
            f"Image: {os.path.basename(image_path)} | "
            f"Logits: [{logits[0][0]:.4f}, {logits[0][1]:.4f}] | "
            f"Probabilities -> Class 0 (Authentic): {p_auth:.4f}, Class 1 (Forged): {p_forged:.4f} | "
            f"Verdict: {verdict} ({confidence*100:.2f}%)"
        )
    
    return {
        "label": label,
        "verdict": verdict,
        "confidence": confidence,
        "probabilities": {
            "authentic": round(p_auth, 4),
            "forged": round(p_forged, 4),
        },
        "raw_probabilities": [round(p_auth, 6), round(p_forged, 6)],
        "class_mapping": {
            "0": "authentic",
            "1": "forged"
        },
        "image_score": round(p_forged, 4)  # P(forged) as 0..1 anomaly score
    }

if __name__ == "__main__":
    if len(sys.argv) > 1:
        test_path = sys.argv[1]
    else:
        test_path = os.path.join(MODEL_DIR, "..", "test_image.jpg")
    if os.path.exists(test_path):
        res = predict(test_path, debug=True)
        print("Prediction Output:\n", res)
    else:
        print(f"Path not found: {test_path}")
