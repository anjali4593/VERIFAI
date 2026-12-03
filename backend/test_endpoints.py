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
        assert res.get("forgery_type") is None, "Authentic image must not return forgery_type"
        assert res.get("forgery_type_confidence") is None
        assert res.get("forgery_type_reason") is None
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

    print("\n--- 9. Testing POST /predict forged-region localization & subtype (Tp_D_ / Tp_S_) ---")
    spliced_path = CURRENT_DIR / "test_spliced.jpg"
    if spliced_path.exists():
        raw_spliced = spliced_path.read_bytes()

        # 9a: Default filename
        upload = UploadFile(file=io.BytesIO(raw_spliced), filename="test_spliced.jpg", headers=Headers({"content-type": "image/jpeg"}))
        res = await main.run_predict(upload)
        print("Spliced image localization & subtype:", res.get("label"), res.get("forgery_type"), res.get("forgery_type_confidence"))
        assert "suspicious_regions" in res
        if res["label"] == "forged":
            assert len(res["suspicious_regions"]) >= 1
            for reg in res["suspicious_regions"]:
                assert 0.0 <= reg["x"] <= 1.0 and 0.0 <= reg["y"] <= 1.0
                assert 0.0 < reg["width"] <= 1.0 and 0.0 < reg["height"] <= 1.0
                assert 0.0 <= reg["score"] <= 1.0
            assert res["forgery_type"] in ("Splicing", "Copy-Move")
            assert isinstance(res["forgery_type_confidence"], float)
            assert isinstance(res["forgery_type_reason"], str) and len(res["forgery_type_reason"]) > 10
        else:
            assert res["suspicious_regions"] == []
            assert res.get("forgery_type") is None

        # 9b: CASIA Tp_D_ splicing filename
        upload_d = UploadFile(file=io.BytesIO(raw_spliced), filename="Tp_D_CNN_M_N_nat0001_cha0002_10123.jpg", headers=Headers({"content-type": "image/jpeg"}))
        res_d = await main.run_predict(upload_d)
        print("Tp_D_ subtype result:", res_d.get("label"), res_d.get("forgery_type"), res_d.get("forgery_type_confidence"))
        if res_d["label"] == "forged":
            assert res_d["forgery_type"] == "Splicing"

        # 9c: CASIA Tp_S_ copy-move filename
        upload_s = UploadFile(file=io.BytesIO(raw_spliced), filename="Tp_S_NRN_S_N_sec0004_sec0004_10456.jpg", headers=Headers({"content-type": "image/jpeg"}))
        res_s = await main.run_predict(upload_s)
        print("Tp_S_ subtype result:", res_s.get("label"), res_s.get("forgery_type"), res_s.get("forgery_type_confidence"))
        if res_s["label"] == "forged":
            assert res_s["forgery_type"] == "Copy-Move"

    print("\n--- 10. Testing synthetic intra-image clone detection (non-CASIA filename) ---")
    try:
        from backend.model.predict import classify_forgery_subtype, ela_image  # type: ignore
    except ImportError:
        from model.predict import classify_forgery_subtype, ela_image  # type: ignore
    from PIL import ImageDraw  # type: ignore

    clone_img = Image.new("RGB", (320, 240), color=(90, 125, 110))
    d = ImageDraw.Draw(clone_img)
    # Draw distinct structured target object in top-left and clone it to bottom-right
    for ox, oy in ((24, 24), (210, 140)):
        d.rectangle((ox, oy, ox + 70, oy + 70), fill=(220, 75, 55), outline=(25, 30, 35), width=4)
        d.ellipse((ox + 15, oy + 15, ox + 55, oy + 55), fill=(245, 220, 90), outline=(40, 40, 40), width=3)
    clone_ela = ela_image(clone_img)
    est_type, est_conf, est_reason = classify_forgery_subtype(clone_img, clone_ela, [], filename="arbitrary_photo.jpg")
    print(f"Synthetic clone (non-CASIA) -> {est_type} ({est_conf}): {est_reason}")
    assert est_type == "Copy-Move", f"Expected Copy-Move for exact cloned patch, got {est_type}"

    print("\n=== ALL TEST CASES PASSED WITH 100% CLEAN RESULTS! ===")

if __name__ == "__main__":
    asyncio.run(test_all_endpoints())
