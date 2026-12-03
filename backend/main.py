import logging
import os
import sys
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, Query, UploadFile  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import JSONResponse  # type: ignore

# Ensure root and backend directory are in sys.path so modules resolve cleanly
CURRENT_DIR = Path(__file__).resolve().parent
ROOT_DIR = CURRENT_DIR.parent
for p in (str(ROOT_DIR), str(CURRENT_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend.model.predict import predict  # type: ignore
except ImportError:
    from model.predict import predict  # type: ignore

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] [%(levelname)s] %(message)s")
logger = logging.getLogger("VERIFAI_API")

app = FastAPI(
    title="VERIFAI Image Forgery Detection API",
    description="Error Level Analysis (Q=90, scale=15) + EfficientNet-B0 (CASIA v2 fine-tuned)",
    version="2.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(HTTPException)
async def custom_http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.detail, "detail": exc.detail}
    )

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "VERIFAI Forensics API",
        "model": "EfficientNet-B0 + ELA (Q=90, scale=15)",
        "classes": {"0": "authentic", "1": "forged"}
    }

@app.post("/predict")
async def run_predict(
    file: UploadFile = File(...),
    debug: bool = Query(default=False, description="Enable verbose diagnostic prob logging")
):
    if file.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(400, f"Disallowed format: {file.content_type}. Only JPG, PNG, and WEBP images are allowed.")
    
    data = await file.read()
    if len(data) == 0:
        raise HTTPException(400, "Uploaded file is empty")
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(400, "File too large (max 10 MB)")
    
    suffix = ".png" if file.content_type == "image/png" else ".webp" if file.content_type == "image/webp" else ".jpg"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(data)
        path = tmp.name
    
    try:
        result = predict(path, debug=debug, original_filename=file.filename)
        return result
    except Exception as e:
        logger.error(f"Inference error on {file.filename}: {e}")
        raise HTTPException(400, f"Could not process image: {e!s}")
    finally:
        if os.path.exists(path):
            try:
                os.remove(path)
            except OSError:
                pass

if __name__ == "__main__":
    import uvicorn # type: ignore
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
