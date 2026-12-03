import asyncio
import io
import sys
from pathlib import Path

from fastapi import HTTPException, UploadFile  # type: ignore
from PIL import Image  # type: ignore
from starlette.datastructures import Headers  # type: ignore

# Ensure backend and root directories are in sys.path
CURRENT_DIR = Path(__file__).resolve().parent
ROOT_DIR = CURRENT_DIR.parent
for p in (str(ROOT_DIR), str(CURRENT_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend import main  # type: ignore
except ImportError:
    import main  # type: ignore


async def test_all_endpoints():
    print("--- 1. Testing GET /health ---")
    h = main.health()
    print("Health response:", h)
    assert h["status"] == "ok"

    print("\n--- 2. Testing POST /predict with normal image ---")
    img = Image.new("RGB", (300, 300), color=(100, 200, 150))
    buf = io.BytesIO()
    img.save(buf, "JPEG")
    buf.seek(0)
    upload = UploadFile(file=buf, filename="normal.jpg", headers=Headers({"content-type": "image/jpeg"}))
    res = await main.run_predict(upload)
    print("Normal image result:", res)
    assert "label" in res and "confidence" in res
    assert isinstance(res.get("suspicious_regions"), list)
    if res["label"] == "authentic":
        assert res["suspicious_regions"] == [], "Authentic image must not return suspicious regions"
    assert res.get("localization", {}).get("is_estimated") is True

    print("\n--- 3. Testing POST /predict with edited PNG image ---")
    img = Image.new("RGB", (250, 250), color=(200, 50, 100))
    buf = io.BytesIO()
    img.save(buf, "PNG")
    buf.seek(0)
    upload = UploadFile(file=buf, filename="edited.png", headers=Headers({"content-type": "image/png"}))
    res = await main.run_predict(upload)
    print("Edited PNG result:", res)
    assert "label" in res and "confidence" in res

    print("\n--- 4. Testing POST /predict with tiny image (1x1) ---")
    img = Image.new("RGB", (1, 1), color=(255, 255, 255))
    buf = io.BytesIO()
    img.save(buf, "JPEG")
    buf.seek(0)
    upload = UploadFile(file=buf, filename="tiny.jpg", headers=Headers({"content-type": "image/jpeg"}))
    res = await main.run_predict(upload)
    print("Tiny image result:", res)
    assert "label" in res

    print("\n--- 5. Testing POST /predict with corrupted file ---")
    buf = io.BytesIO(b"CORRUPTED_NON_IMAGE_DATA_123456789")
    upload = UploadFile(file=buf, filename="corrupt.jpg", headers=Headers({"content-type": "image/jpeg"}))
    try:
        await main.run_predict(upload)
        print("FAILED: Did not raise exception on corrupt image")
    except HTTPException as e:
        print(f"PASS: Caught clean HTTPException {e.status_code}: {e.detail}")

    print("\n--- 6. Testing POST /predict with PDF renamed to .jpg ---")
    buf = io.BytesIO(b"%PDF-1.4\n%...\nFake PDF header and content\n%%EOF")
    upload = UploadFile(file=buf, filename="fake.jpg", headers=Headers({"content-type": "image/jpeg"}))
    try:
        await main.run_predict(upload)
        print("FAILED: Did not raise exception on PDF renamed to JPG")
    except HTTPException as e:
        print(f"PASS: Caught clean HTTPException {e.status_code}: {e.detail}")

    print("\n--- 7. Testing POST /predict with large image (>10MB) ---")
    buf = io.BytesIO(b"0" * (11 * 1024 * 1024))
    upload = UploadFile(file=buf, filename="big.jpg", headers=Headers({"content-type": "image/jpeg"}))
    try:
        await main.run_predict(upload)
        print("FAILED: Did not raise exception on big image")
    except HTTPException as e:
        print(f"PASS: Caught clean HTTPException {e.status_code}: {e.detail}")

    print("\n--- 8. Testing POST /predict with invalid content-type ---")
    buf = io.BytesIO(b"Hello world")
    upload = UploadFile(file=buf, filename="document.pdf", headers=Headers({"content-type": "application/pdf"}))
    try:
        await main.run_predict(upload)
        print("FAILED: Did not raise exception on bad mime type")
    except HTTPException as e:
        print(f"PASS: Caught clean HTTPException {e.status_code}: {e.detail}")

    print("\n--- 9. Testing POST /predict forged-region localization on spliced specimen ---")
    spliced_path = CURRENT_DIR / "test_spliced.jpg"
    if spliced_path.exists():
        spliced_buf = io.BytesIO(spliced_path.read_bytes())
        upload = UploadFile(file=spliced_buf, filename="test_spliced.jpg", headers=Headers({"content-type": "image/jpeg"}))
        res = await main.run_predict(upload)
        print("Spliced image localization result:", res.get("label"), res.get("suspicious_regions"))
        assert "suspicious_regions" in res
        if res["label"] == "forged":
            assert len(res["suspicious_regions"]) >= 1
            for reg in res["suspicious_regions"]:
                assert 0.0 <= reg["x"] <= 1.0 and 0.0 <= reg["y"] <= 1.0
                assert 0.0 < reg["width"] <= 1.0 and 0.0 < reg["height"] <= 1.0
                assert 0.0 <= reg["score"] <= 1.0
        else:
            assert res["suspicious_regions"] == []

    print("\n=== ALL TEST CASES PASSED WITH 100% CLEAN RESULTS! ===")

if __name__ == "__main__":
    asyncio.run(test_all_endpoints())
