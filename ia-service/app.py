"""Triagem inicial local — não depende de OpenRouter para o MVP."""
import os
from flask import Flask, jsonify, request
from dotenv import load_dotenv
from classifier import classify, get_model
from guidance import build_response

load_dotenv()
app = Flask(__name__)
app.json.ensure_ascii = False
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024


@app.get("/health")
def health():
    try:
        get_model()
        return jsonify({"status": "ok", "engine": "classificador_local", "model_loaded": True})
    except RuntimeError as exc:
        return jsonify({"status": "indisponivel", "model_loaded": False, "erro": str(exc)}), 503


def analyze_payload():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"erro": "Envie um JSON válido."}), 400
    descricao = data.get("descricao")
    if not isinstance(descricao, str) or not 20 <= len(descricao.strip()) <= 4000:
        return jsonify({"erro": "Descrição deve conter entre 20 e 4000 caracteres."}), 400
    try:
        area, needs_clarification = classify(descricao)
    except RuntimeError:
        return jsonify({"erro": "Classificador não treinado."}), 503
    return jsonify(build_response(descricao, area, needs_clarification))


@app.post("/analyze")
def analyze():
    return analyze_payload()


@app.post("/analyze-contract")
def analyze_contract():
    # Na V1 contrato não recebe julgamento sobre validade ou abusividade.
    return analyze_payload()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5001")), debug=False)
