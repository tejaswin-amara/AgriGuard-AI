from app.core.config import settings
from app.schemas import ModelProvenance, RiskContextSchema
from app.services.rag import rag_service
from models.disease.inference import DiseaseInference

disease_inference = DiseaseInference()


def analyze_disease_image(
    image_bytes: bytes,
    crop: str = "General",
    risk_context: RiskContextSchema | None = None,
    weather_summary: str | None = None,
    content_type: str = "image/jpeg",
) -> dict:
    # 1. Preserve ML model prediction contract
    prediction = disease_inference.predict(
        image_bytes,
        content_type=content_type,
        hf_api_token=settings.hf_api_token,
        hf_model_id=settings.hf_disease_model_id,
        timeout_s=settings.hf_inference_timeout_s,
    )

    predicted_class = prediction["class"]
    confidence = prediction["confidence"]
    version = prediction["version"]
    is_demo = prediction["is_demo"]
    provider = prediction.get("provider", "local-demo")
    is_fallback = prediction.get("is_fallback", False)

    # 2. Query RAG for disease management citations
    query = f"{crop} {predicted_class} leaf disease management guidelines"
    rag_res = rag_service.generate_advisory(
        query=query,
        weather_summary=weather_summary,
        risk_summary=risk_context.fungal_pressure if risk_context else None,
    )

    if provider == "huggingface-inference":
        provenance = ModelProvenance(
            model_name="HuggingFace-Inference",
            model_version=version,
            inference_mode="huggingface-inference",
            training_data=f"Hugging Face Hub ({version})",
            field_validated=False,
            limitation=prediction["limitation"],
        )
    else:
        provenance = ModelProvenance(
            model_name="DiseaseInference-Demo",
            model_version=version,
            inference_mode="demo-fallback" if is_fallback else "demo",
            training_data="PlantVillage Public Leaf Dataset",
            field_validated=False,
            limitation=prediction["limitation"]
            if is_fallback
            else "Demo model output. Not a validated field diagnosis.",
        )

    return {
        "crop": crop,
        "predicted_class": predicted_class,
        "confidence": confidence,
        "model_version": version,
        "is_demo": is_demo,
        "limitation": prediction["limitation"],
        "risk_context": risk_context,
        "weather_summary": weather_summary,
        "citations": rag_res["citations"],
        "model_provenance": provenance,
        "top_predictions": prediction.get("top_predictions", []),
        "is_fallback": is_fallback,
    }
