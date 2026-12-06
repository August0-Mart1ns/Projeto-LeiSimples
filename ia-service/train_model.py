"""Treinamento de DEMONSTRAÇÃO com descrições sintéticas.
Não interpreta direitos nem determina resultado jurídico.
"""
import json
from pathlib import Path

from joblib import dump
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

ROOT = Path(__file__).resolve().parent


def train():
    samples = json.loads((ROOT / "data" / "treino_exemplos.json").read_text(encoding="utf-8"))
    text, target = [], []
    for category, examples in samples.items():
        for example in examples:
            text.append(example)
            target.append(category)
    model = Pipeline([
        ("tfidf", TfidfVectorizer(strip_accents="unicode", lowercase=True, analyzer="char_wb", ngram_range=(2, 5), min_df=1)),
        ("classifier", LogisticRegression(max_iter=1500, class_weight="balanced", random_state=42)),
    ])
    model.fit(text, target)
    dest = ROOT / "models"
    dest.mkdir(exist_ok=True)
    dump(model, dest / "triagem.joblib")
    print(f"Modelo demonstrativo treinado com {len(text)} exemplos sintéticos e {len(samples)} classes.")
    print(f"Salvo em: {dest / 'triagem.joblib'}")
    print("ATENÇÃO: desempenho em dados reais não foi validado; obter dados rotulados antes de produção.")

if __name__ == "__main__":
    train()
