import os
import torch
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

app = Flask(__name__)
CORS(app)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
HF_FINETUNED = "Oumaima03/nllb-zgh-arb-V2"
BASE_MODEL = "facebook/nllb-200-distilled-600M"
HF_TOKEN = os.environ.get("HF_TOKEN", None)

SOURCE_LANG = "zgh_Tfng"
PIVOT_LANG = "arb_Arab"
TARGET_LANG = "fra_Latn"
MAX_LENGTH = 128

device = "cuda" if torch.cuda.is_available() else "cpu"

# ---------------------------------------------------------------------------
# Model loading (lazy – loaded once on first request or at startup)
# ---------------------------------------------------------------------------
model_tif = None
tokenizer_tif = None
model_base = None
tokenizer_base = None


def load_models():
    global model_tif, tokenizer_tif, model_base, tokenizer_base

    if model_tif is not None:
        return

    print("Loading fine-tuned model (Tifinagh -> Arabic)...")
    tokenizer_tif = AutoTokenizer.from_pretrained(HF_FINETUNED, token=HF_TOKEN)
    model_tif = AutoModelForSeq2SeqLM.from_pretrained(
        HF_FINETUNED, token=HF_TOKEN
    ).to(device)
    model_tif.eval()
    print(f"Fine-tuned model loaded on {device}")

    print("Loading base NLLB model (Arabic -> French)...")
    tokenizer_base = AutoTokenizer.from_pretrained(BASE_MODEL)
    model_base = AutoModelForSeq2SeqLM.from_pretrained(BASE_MODEL).to(device)
    model_base.eval()
    print(f"Base NLLB model loaded on {device}")


# ---------------------------------------------------------------------------
# Translation helpers (mirroring notebook logic exactly)
# ---------------------------------------------------------------------------
def tifinagh_to_arabic(text):
    tokenizer_tif.src_lang = SOURCE_LANG
    inputs = tokenizer_tif(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=MAX_LENGTH,
    ).to(device)

    with torch.no_grad():
        outputs = model_tif.generate(
            **inputs,
            forced_bos_token_id=tokenizer_tif.convert_tokens_to_ids(PIVOT_LANG),
            max_length=MAX_LENGTH,
            num_beams=4,
            early_stopping=True,
            output_scores=True,
            return_dict_in_generate=True,
        )

    translation = tokenizer_tif.decode(outputs.sequences[0], skip_special_tokens=True)

    # Confidence score from sequence scores
    scores = outputs.sequences_scores if hasattr(outputs, "sequences_scores") else None
    if scores is not None:
        confidence = round(float(torch.sigmoid(scores[0])) * 100, 1)
    else:
        # Fallback: compute from token log-probs
        if outputs.scores:
            log_probs = []
            for i, score in enumerate(outputs.scores):
                token_id = outputs.sequences[0][i + 1]
                prob = torch.softmax(score[0], dim=-1)
                log_probs.append(float(prob[token_id]))
            confidence = round(float(np.mean(log_probs)) * 100, 1)
        else:
            confidence = 75.0

    confidence = max(0.0, min(100.0, confidence))
    return translation, confidence


def arabic_to_french(text):
    tokenizer_base.src_lang = PIVOT_LANG
    inputs = tokenizer_base(
        text,
        return_tensors="pt",
        truncation=True,
        max_length=MAX_LENGTH,
    ).to(device)

    with torch.no_grad():
        outputs = model_base.generate(
            **inputs,
            forced_bos_token_id=tokenizer_base.convert_tokens_to_ids(TARGET_LANG),
            max_length=MAX_LENGTH,
            num_beams=4,
            early_stopping=True,
            output_scores=True,
            return_dict_in_generate=True,
        )

    translation = tokenizer_base.decode(outputs.sequences[0], skip_special_tokens=True)

    scores = outputs.sequences_scores if hasattr(outputs, "sequences_scores") else None
    if scores is not None:
        confidence = round(float(torch.sigmoid(scores[0])) * 100, 1)
    else:
        if outputs.scores:
            log_probs = []
            for i, score in enumerate(outputs.scores):
                token_id = outputs.sequences[0][i + 1]
                prob = torch.softmax(score[0], dim=-1)
                log_probs.append(float(prob[token_id]))
            confidence = round(float(np.mean(log_probs)) * 100, 1)
        else:
            confidence = 75.0

    confidence = max(0.0, min(100.0, confidence))
    return translation, confidence


# ---------------------------------------------------------------------------
# API routes
# ---------------------------------------------------------------------------
@app.route("/api/translate", methods=["POST"])
def translate():
    load_models()

    data = request.get_json()
    text = data.get("text", "").strip()
    target = data.get("target", "ar")  # "ar" or "fr"

    if not text:
        return jsonify({"error": "No text provided"}), 400

    if len(text) > 500:
        return jsonify({"error": "Text too long (max 500 characters)"}), 400

    try:
        arabic_text, confidence_ar = tifinagh_to_arabic(text)

        if target == "ar":
            return jsonify({
                "translation": arabic_text,
                "confidence": confidence_ar,
                "source": text,
                "target_lang": "ar",
            })

        # Pipeline: Tifinagh -> Arabic -> French
        french_text, confidence_fr = arabic_to_french(arabic_text)
        combined_confidence = round((confidence_ar + confidence_fr) / 2, 1)

        return jsonify({
            "translation": french_text,
            "intermediate": arabic_text,
            "confidence": combined_confidence,
            "source": text,
            "target_lang": "fr",
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/feedback", methods=["POST"])
def feedback():
    data = request.get_json()
    # In a real app this would be stored; here we just acknowledge
    return jsonify({"status": "ok", "message": "Feedback received"})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "device": device})


if __name__ == "__main__":
    print("Pre-loading models...")
    load_models()
    print("Starting Flask server on port 5000...")
    app.run(host="0.0.0.0", port=5000, debug=False)
