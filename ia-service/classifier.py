"""Classificador de intenção jurídica, não consultoria ou diagnóstico de direitos."""
import os
import re
import unicodedata
from pathlib import Path

from joblib import load

ROOT = Path(__file__).resolve().parent
_MODEL = None


def normalize_text(text):
    return "".join(c for c in unicodedata.normalize("NFKD", text.lower()) if not unicodedata.combining(c))


def get_model():
    global _MODEL
    if _MODEL is None:
        model_file = ROOT / "models" / "triagem.joblib"
        if not model_file.exists():
            raise RuntimeError("Modelo não treinado. Execute: python train_model.py")
        _MODEL = load(model_file)  # Carregar apenas artefatos treinados localmente e confiáveis.
    return _MODEL


def classify(description):
    text = description.strip()
    normalized = normalize_text(text)
    # Assuntos ainda fora das especialidades cadastradas precisam de revisão humana.
    other_areas = [r"\b(inss|previdenciari[oa]|aposentadoria|bpc|loas)\b",
                   r"\b(crime|criminal|homicidio|processo penal)\b",
                   r"\b(imposto de renda|tributari[oa]|iptu|icms)\b",
                   r"\b(violencia domestica|ameaca|agressao|medida protetiva|abuso sexual)\b"]
    if any(re.search(pattern, normalized) for pattern in other_areas):
        return None, True
    model = get_model()
    scores = model.predict_proba([text])[0]
    ranked = sorted(zip(model.classes_, scores), key=lambda x: x[1], reverse=True)
    area, best = ranked[0]
    runner_up = ranked[1][1]
    # Limiares heurísticos para DEMONSTRAÇÃO; não equivalem a confiança jurídica.
    min_score = float(os.getenv("MIN_CLASSIFIER_SCORE", "0.25"))
    min_margin = float(os.getenv("MIN_CLASSIFIER_MARGIN", "0.075"))
    unknown = best < min_score or (best - runner_up) < min_margin
    return (None, True) if unknown else (str(area), False)
