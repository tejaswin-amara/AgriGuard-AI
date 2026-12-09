import io

from PIL import Image, UnidentifiedImageError


class DiseaseInference:
    def __init__(self):
        # We don't load a real weights file since this is a demo.
        # In a real scenario, we'd load: self.model.load_state_dict(...)
        self.is_demo = True
        self.version = "demo-mobilenet-v1"
        self.classes = ["Healthy", "Leaf Blight", "Rust"]

        # We'll use a deterministic fallback instead of random outputs for demo

    def predict(self, image_bytes: bytes) -> dict:
        """
        Simulate a prediction. In demo mode, we validate image bytes and return
        a deterministic result so the evaluator has a consistent experience.
        """
        if not image_bytes:
            raise ValueError("Invalid or empty image file.")

        try:
            with Image.open(io.BytesIO(image_bytes)) as img:
                img.convert("RGB")
            return {
                "class": "Leaf Blight",
                "confidence": 0.85,
                "version": self.version,
                "is_demo": self.is_demo,
                "limitation": "Demo output. Not a real agricultural diagnosis.",
            }
        except (UnidentifiedImageError, OSError, ValueError) as exc:
            raise ValueError("Invalid or corrupted image file.") from exc
