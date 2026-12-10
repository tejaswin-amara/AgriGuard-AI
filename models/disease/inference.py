import io

import httpx
from PIL import Image, UnidentifiedImageError

HF_INFERENCE_BASE_URL = "https://router.huggingface.co/hf-inference/models"


class DiseaseInference:
    def __init__(self):
        self.is_demo = True
        self.version = "demo-mobilenet-v1"
        self.classes = ["Healthy", "Leaf Blight", "Rust"]

    def _demo_result(
        self,
        *,
        provider: str = "local-demo",
        is_fallback: bool = False,
        limitation: str = "Demo output. Not a real agricultural diagnosis.",
    ) -> dict:
        return {
            "class": "Leaf Blight",
            "confidence": 0.85,
            "version": self.version,
            "is_demo": True,
            "provider": provider,
            "is_fallback": is_fallback,
            "top_predictions": [],
            "limitation": limitation,
        }

    def predict(
        self,
        image_bytes: bytes,
        *,
        content_type: str = "image/jpeg",
        hf_api_token: str = "",
        hf_model_id: str = "wambugu71/crop_leaf_diseases_vit",
        timeout_s: float = 15.0,
    ) -> dict:
        """Validate image bytes with Pillow, then run HF Inference if configured."""
        if not image_bytes:
            raise ValueError("Invalid or empty image file.")

        try:
            with Image.open(io.BytesIO(image_bytes)) as img:
                img.convert("RGB")
        except (UnidentifiedImageError, OSError, ValueError) as exc:
            raise ValueError("Invalid or corrupted image file.") from exc

        token = hf_api_token.strip()
        if not token:
            return self._demo_result()

        endpoint = f"{HF_INFERENCE_BASE_URL}/{hf_model_id.strip()}"
        try:
            response = httpx.post(
                endpoint,
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": content_type or "application/octet-stream",
                },
                content=image_bytes,
                timeout=timeout_s,
            )
            if response.status_code != 200:
                return self._demo_result(
                    provider="local-demo (hf-fallback)",
                    is_fallback=True,
                    limitation=(
                        "Hugging Face inference unavailable; returned deterministic demo "
                        "fallback. Not a real agricultural diagnosis."
                    ),
                )
            payload = response.json()
            if not isinstance(payload, list) or not payload:
                raise ValueError("Malformed HF inference response")
            parsed = [
                {
                    "label": str(item["label"]),
                    "score": round(float(item["score"]), 4),
                }
                for item in payload
                if isinstance(item, dict) and "label" in item and "score" in item
            ]
            if not parsed:
                raise ValueError("Empty HF inference predictions")
            parsed.sort(key=lambda item: item["score"], reverse=True)
            top = parsed[0]
            return {
                "class": top["label"],
                "confidence": top["score"],
                "version": hf_model_id.strip(),
                "is_demo": False,
                "provider": "huggingface-inference",
                "is_fallback": False,
                "top_predictions": parsed[:3],
                "limitation": (
                    "Research model output via Hugging Face Inference API. "
                    "Not a field-validated agricultural diagnosis."
                ),
            }
        except (httpx.HTTPError, ValueError, TypeError, KeyError):
            return self._demo_result(
                provider="local-demo (hf-fallback)",
                is_fallback=True,
                limitation=(
                    "Hugging Face inference unavailable; returned deterministic demo "
                    "fallback. Not a real agricultural diagnosis."
                ),
            )
