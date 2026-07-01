import os
import sys
import time
import torch
import numpy as np
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from huggingface_hub import snapshot_download
import huggingface_hub.constants

# ---------------------------------------------------------------------------
# Load .env file (if python-dotenv is installed)
# ---------------------------------------------------------------------------
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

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
# Hugging Face download configuration
# ---------------------------------------------------------------------------
# Increase default timeouts for large model downloads (default is 10s)
huggingface_hub.constants.HF_HUB_DOWNLOAD_TIMEOUT = 300

# Cache directory (defaults to ~/.cache/huggingface/hub)
HF_CACHE_DIR = os.environ.get(
    "HF_CACHE_DIR",
    os.path.join(Path.home(), ".cache", "huggingface", "hub"),
)

# Model sizes for progress reporting
MODEL_SIZES = {
    HF_FINETUNED: "~2.46 GB",
    BASE_MODEL: "~2.48 GB",
}

# ---------------------------------------------------------------------------
# Enable hf_xet for faster downloads (if available)
# ---------------------------------------------------------------------------
try:
    import hf_xet  # noqa: F401
    print("hf_xet detected: accelerated downloads enabled")
except ImportError:
    print("hf_xet not installed: using standard HTTP downloads")
    print("  Install with: pip install hf_xet")
    print("  For faster model downloads on slow connections")

# ---------------------------------------------------------------------------
# Model loading (loaded once, cached on disk, never re-downloaded)
# ---------------------------------------------------------------------------
model_tif = None
tokenizer_tif = None
model_base = None
tokenizer_base = None


def download_with_retry(repo_id, token=None, max_retries=3):
    """Download model with retry logic and progress reporting."""
    size_str = MODEL_SIZES.get(repo_id, "unknown size")
    print(f"  Repository: {repo_id} ({size_str})")
    print(f"  Cache dir: {HF_CACHE_DIR}")

    for attempt in range(1, max_retries + 1):
        try:
            print(f"  Download attempt {attempt}/{max_retries}...")
            start = time.time()
            path = snapshot_download(
                repo_id,
                token=token,
                cache_dir=HF_CACHE_DIR,
            )
            elapsed = time.time() - start
            print(f"  Model ready in {elapsed:.1f}s (from cache or download)")
            return path
        except Exception as e:
            error_name = type(e).__name__
            if attempt < max_retries:
                wait = 10 * attempt
                print(f"  Attempt {attempt} failed ({error_name}): {e}")
                print(f"  Retrying in {wait}s... (download resumes where it left off)")
                time.sleep(wait)
            else:
                print(f"  All {max_retries} attempts failed for {repo_id}")
                raise


def load_models():
    global model_tif, tokenizer_tif, model_base, tokenizer_base

    if model_tif is not None:
        return

    print("=" * 60)
    print("Loading models (first launch downloads ~4.98 GB total)")
    print("Models are cached locally after first download.")
    print("=" * 60)

    print("\n[1/2] Fine-tuned model (Tifinagh -> Arabic)...")
    download_with_retry(HF_FINETUNED, token=HF_TOKEN)
    tokenizer_tif = AutoTokenizer.from_pretrained(
        HF_FINETUNED, token=HF_TOKEN, cache_dir=HF_CACHE_DIR,
    )
    model_tif = AutoModelForSeq2SeqLM.from_pretrained(
        HF_FINETUNED, token=HF_TOKEN, cache_dir=HF_CACHE_DIR,
    ).to(device)
    model_tif.eval()
    print(f"  Fine-tuned model loaded on {device}")

    print("\n[2/2] Base NLLB model (Arabic -> French)...")
    download_with_retry(BASE_MODEL)
    tokenizer_base = AutoTokenizer.from_pretrained(
        BASE_MODEL, cache_dir=HF_CACHE_DIR,
    )
    model_base = AutoModelForSeq2SeqLM.from_pretrained(
        BASE_MODEL, cache_dir=HF_CACHE_DIR,
    ).to(device)
    model_base.eval()
    print(f"  Base NLLB model loaded on {device}")

    print("\nAll models loaded successfully.")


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
