import sys
import os
import tempfile
import logging
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# Multi-path import resolution so predict is found regardless of execution working directory
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(CURRENT_DIR, "model")
PARENT_DIR = os.path.dirname(CURRENT_DIR)

for d in (MODEL_DIR, CURRENT_DIR, PARENT_DIR):
    if d and d not in sys.path:
        sys.path.insert(0, d)

try:
    from model.predict import predict
except ImportError:
    try:
        from backend.model.predict import predict
    except ImportError:
        from predict import predict  # type: ignore[import-not-found]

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
        result = predict(path, debug=debug)
        return result
    except Exception as e:
        logger.error(f"Inference error on {file.filename}: {e}")
        raise HTTPException(400, f"Could not process image: {str(e)}")
    finally:
        if os.path.exists(path):
            try:
                os.remove(path)
            except OSError:
                pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
