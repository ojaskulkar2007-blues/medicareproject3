"""Trusted ML model loader and prediction inference service."""

import json
import logging
from pathlib import Path
from typing import Any
import joblib
import numpy as np

from app.core.config import get_settings

logger = logging.getLogger("medicare.ml")


class ModelNotTrainedError(RuntimeError):
    """Raised when no verified trained model manifest/artifact is available."""


class ModelRegistryService:
    """Loads active model artifact, preprocessing vocabulary, and held-out metrics."""

    def __init__(self) -> None:
        self._loaded = False
        self._manifest: dict[str, Any] | None = None
        self._model: Any = None
        self._label_classes: list[str] = []
        self._feature_columns: list[str] = []
        self._disease_symptom_profiles: dict[str, list[str]] = {}
        self._analytics_payload: dict[str, Any] | None = None

    def _manifest_path(self) -> Path:
        return get_settings().trained_models_dir / "active_manifest.json"

    def _analytics_path(self) -> Path:
        return get_settings().trained_models_dir / "evaluation_report.json"

    def reload(self) -> bool:
        manifest_file = self._manifest_path()
        analytics_file = self._analytics_path()

        if analytics_file.exists():
            try:
                self._analytics_payload = json.loads(analytics_file.read_text(encoding="utf-8"))
            except Exception as exc:
                logger.warning("Failed reading evaluation report: %s", exc)
                self._analytics_payload = None
        else:
            self._analytics_payload = None

        if not manifest_file.exists():
            self._loaded = False
            self._model = None
            return False

        try:
            manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
            trained_dir = get_settings().trained_models_dir.resolve()
            artifact_path = (trained_dir / manifest["artifact_filename"]).resolve()
            # Prevent loading untrusted paths outside trained_models_dir
            if trained_dir not in artifact_path.parents or not artifact_path.exists():
                logger.error("Model artifact path invalid or missing: %s", artifact_path)
                self._loaded = False
                return False

            bundle = joblib.load(artifact_path)
            self._manifest = manifest
            self._model = bundle["model"]
            self._feature_columns = list(bundle["feature_columns"])
            self._label_classes = list(bundle["classes"])
            self._disease_symptom_profiles = bundle.get("disease_symptom_profiles", {})
            self._loaded = True
            logger.info(
                "Loaded active ML model: %s (%s) with %d features and %d classes",
                manifest.get("algorithm_name"),
                manifest.get("version_tag"),
                len(self._feature_columns),
                len(self._label_classes),
            )
            return True
        except Exception as exc:
            logger.error("Failed loading active ML model bundle: %s", exc)
            self._loaded = False
            self._model = None
            return False

    def ensure_loaded(self) -> bool:
        if not self._loaded:
            return self.reload()
        return True

    @property
    def is_ready(self) -> bool:
        return self.ensure_loaded()

    @property
    def active_manifest(self) -> dict[str, Any] | None:
        self.ensure_loaded()
        return self._manifest

    @property
    def feature_columns(self) -> list[str]:
        self.ensure_loaded()
        return self._feature_columns

    def get_analytics_report(self) -> dict[str, Any] | None:
        if self._analytics_payload is None:
            self.ensure_loaded()
        return self._analytics_payload

    def predict(
        self,
        symptoms: list[str],
        top_k: int = 5,
        min_score_threshold: float = 0.08,
    ) -> dict[str, Any]:
        if not self.ensure_loaded() or self._model is None or self._manifest is None:
            raise ModelNotTrainedError(
                "No trained ML model artifact is currently loaded. Run the training pipeline first."
            )

        vocab_index = {col: idx for idx, col in enumerate(self._feature_columns)}
        validated: list[str] = []
        unsupported: list[str] = []

        vector = np.zeros((1, len(self._feature_columns)), dtype=np.float32)
        for sym in symptoms:
            norm = " ".join(sym.strip().lower().replace("_", " ").replace("-", " ").split())
            if norm in vocab_index:
                if norm not in validated:
                    validated.append(norm)
                vector[0, vocab_index[norm]] = 1.0
            else:
                if sym not in unsupported:
                    unsupported.append(sym)

        if len(validated) == 0:
            return {
                "validated_symptoms": [],
                "unsupported_symptoms": unsupported,
                "abstention_triggered": True,
                "abstention_reason": (
                    "None of the provided symptoms matched the trained dataset vocabulary. "
                    "Select supported clinical symptoms from the catalog."
                ),
                "predictions": [],
                "model_identifier": self._manifest["model_identifier"],
                "model_algorithm": self._manifest["algorithm_name"],
                "model_version": self._manifest["version_tag"],
            }

        probs = self._model.predict_proba(vector)[0]
        ranked_indices = np.argsort(probs)[::-1]

        predictions: list[dict[str, Any]] = []
        top_score = float(probs[ranked_indices[0]]) if len(ranked_indices) > 0 else 0.0

        # Abstain when too few symptoms AND very weak score separation
        abstention_triggered = False
        abstention_reason: str | None = None
        if len(validated) < 2:
            abstention_triggered = True
            abstention_reason = (
                "Only 1 validated symptom was matched. Many conditions overlap on a single symptom; "
                "add additional symptoms for a more informative comparison."
            )
        elif top_score < min_score_threshold:
            abstention_triggered = True
            abstention_reason = (
                f"Top model score ({top_score * 100:.1f}%) fell below the minimum confidence margin "
                f"({min_score_threshold * 100:.0f}%), indicating high uncertainty for this symptom combination."
            )

        for rank_idx, cls_idx in enumerate(ranked_indices[:top_k], start=1):
            score = float(probs[cls_idx])
            if score < 0.02 and len(predictions) >= 1:
                break
            disease_name = str(self._label_classes[cls_idx])
            typical = set(self._disease_symptom_profiles.get(disease_name, []))
            matched = [s for s in validated if s in typical] if typical else validated[:3]
            if not matched and len(validated) > 0:
                explanation = (
                    f"Statistical feature similarity produced an uncalibrated score of {score * 100:.1f}% "
                    f"across the {len(validated)} validated symptoms, though top hallmark symptoms for this "
                    f"condition were absent."
                )
            else:
                explanation = (
                    f"Matched {len(matched)} of your {len(validated)} validated symptom(s) "
                    f"({', '.join(matched)}) against dataset patterns for {disease_name}."
                )
            predictions.append(
                {
                    "rank": rank_idx,
                    "disease_name": disease_name,
                    "model_score": round(score, 4),
                    "score_label": f"Uncalibrated {self._manifest['algorithm_name']} score",
                    "matched_symptoms": matched,
                    "explanation": explanation,
                }
            )

        return {
            "validated_symptoms": validated,
            "unsupported_symptoms": unsupported,
            "abstention_triggered": abstention_triggered,
            "abstention_reason": abstention_reason,
            "predictions": predictions,
            "model_identifier": self._manifest["model_identifier"],
            "model_algorithm": self._manifest["algorithm_name"],
            "model_version": self._manifest["version_tag"],
        }


model_registry = ModelRegistryService()
