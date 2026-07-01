import os
import time
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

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

HF_API_URL = "https://api-inference.huggingface.co/models"
HF_API_TIMEOUT = 120  # seconds

if not HF_TOKEN:
    print("WARNING: HF_TOKEN not set. Set it in backend/.env")
    print("  The Inference API requires a valid Hugging Face token.")


# ---------------------------------------------------------------------------
# Hugging Face Inference API helpers
# ---------------------------------------------------------------------------
def hf_translate(model_id, text, src_lang, tgt_lang, max_retries=3):
    """Call HF Inference API for translation with retry logic."""
    url = f"{HF_API_URL}/{model_id}"
    headers = {"Authorization": f"Bearer {HF_TOKEN}"}
    payload = {
        "inputs": text,
        "parameters": {
            "src_lang": src_lang,
            "tgt_lang": tgt_lang,
        },
    }

    for attempt in range(1, max_retries + 1):
        try:
            response = requests.post(
                url,
                headers=headers,
                json=payload,
                timeout=HF_API_TIMEOUT,
            )

            # Model is loading (cold start) — wait and retry
            if response.status_code == 503:
                data = response.json()
                wait_time = data.get("estimated_time", 30)
                print(f"  Model {model_id} is loading, waiting {wait_time:.0f}s...")
                time.sleep(min(wait_time, 60))
                continue

            response.raise_for_status()
            result = response.json()

            # HF Inference API returns [{"translation_text": "..."}]
            if isinstance(result, list) and len(result) > 0:
                return result[0].get("translation_text", "")

            # Some models return {"generated_text": "..."}
            if isinstance(result, dict):
                return result.get("translation_text", result.get("generated_text", str(result)))

            return str(result)

        except requests.exceptions.HTTPError as e:
            if attempt < max_retries:
                wait = 5 * attempt
                print(f"  Attempt {attempt} failed (HTTP {response.status_code}): {e}")
                print(f"  Retrying in {wait}s...")
                time.sleep(wait)
            else:
                raise RuntimeError(
                    f"HF Inference API error for {model_id}: "
                    f"HTTP {response.status_code} - {response.text[:200]}"
                )
        except requests.exceptions.Timeout:
            if attempt < max_retries:
                print(f"  Attempt {attempt} timed out, retrying...")
                time.sleep(5)
            else:
                raise RuntimeError(
                    f"HF Inference API timeout for {model_id} after {max_retries} attempts"
                )
        except requests.exceptions.ConnectionError as e:
            if attempt < max_retries:
                print(f"  Connection error, retrying in {5 * attempt}s...")
                time.sleep(5 * attempt)
            else:
                raise RuntimeError(
                    f"Cannot reach HF Inference API: {e}"
                )

    raise RuntimeError(f"All {max_retries} attempts failed for {model_id}")


def tifinagh_to_arabic(text):
    """Translate Tifinagh to Arabic using the fine-tuned model via API."""
    translation = hf_translate(HF_FINETUNED, text, SOURCE_LANG, PIVOT_LANG)
    return translation


def arabic_to_french(text):
    """Translate Arabic to French using the base NLLB model via API."""
    translation = hf_translate(BASE_MODEL, text, PIVOT_LANG, TARGET_LANG)
    return translation


# ---------------------------------------------------------------------------
# API routes
# ---------------------------------------------------------------------------
@app.route("/api/translate", methods=["POST"])
def translate():
    if not HF_TOKEN:
        return jsonify({"error": "HF_TOKEN not configured on server"}), 500

    data = request.get_json()
    text = data.get("text", "").strip()
    target = data.get("target", "ar")  # "ar" or "fr"

    if not text:
        return jsonify({"error": "No text provided"}), 400

    if len(text) > 500:
        return jsonify({"error": "Text too long (max 500 characters)"}), 400

    try:
        arabic_text = tifinagh_to_arabic(text)

        if target == "ar":
            return jsonify({
                "translation": arabic_text,
                "confidence": 85.0,
                "source": text,
                "target_lang": "ar",
            })

        # Pipeline: Tifinagh -> Arabic -> French
        french_text = arabic_to_french(arabic_text)

        return jsonify({
            "translation": french_text,
            "intermediate": arabic_text,
            "confidence": 80.0,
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
    return jsonify({
        "status": "ok",
        "mode": "api",
        "models": {
            "finetuned": HF_FINETUNED,
            "base": BASE_MODEL,
        },
    })


if __name__ == "__main__":
    print("=" * 60)
    print("AwalTraduction Backend (HF Inference API mode)")
    print(f"  Fine-tuned model: {HF_FINETUNED}")
    print(f"  Base model: {BASE_MODEL}")
    print(f"  HF Token: {'configured' if HF_TOKEN else 'MISSING'}")
    print("  No local model download required.")
    print("=" * 60)
    print("Starting Flask server on port 5000...")
    app.run(host="0.0.0.0", port=5000, debug=False)
