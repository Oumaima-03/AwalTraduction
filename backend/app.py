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

HF_API_TIMEOUT = 120  # seconds per request

# ---------------------------------------------------------------------------
# Multi-endpoint configuration with automatic fallback
# Order: user-configured > router > standard api-inference
# ---------------------------------------------------------------------------
ENDPOINTS = []

# 1. User-configured endpoint (highest priority)
custom_url = os.environ.get("HF_API_URL", "").strip()
if custom_url:
    ENDPOINTS.append(custom_url.rstrip("/"))

# 2. Router-based endpoint (newer, different DNS)
ENDPOINTS.append("https://router.huggingface.co/hf-inference/models")

# 3. Standard Inference API
ENDPOINTS.append("https://api-inference.huggingface.co/models")

# 4. Alternative: direct via huggingface.co subdomain
ENDPOINTS.append("https://api-inference.hf.co/models")

if not HF_TOKEN:
    print("WARNING: HF_TOKEN not set. Set it in backend/.env")
    print("  The Inference API requires a valid Hugging Face token.")

# Track which endpoint works to avoid retrying broken ones
_working_endpoint = None


# ---------------------------------------------------------------------------
# Hugging Face Inference API helpers (multi-endpoint with fallback)
# ---------------------------------------------------------------------------
def hf_translate(model_id, text, src_lang, tgt_lang):
    """Call HF Inference API with automatic endpoint fallback."""
    global _working_endpoint

    headers = {"Authorization": f"Bearer {HF_TOKEN}"}
    payload = {
        "inputs": text,
        "parameters": {
            "src_lang": src_lang,
            "tgt_lang": tgt_lang,
        },
    }

    # Try the last working endpoint first, then fall back to the full list
    if _working_endpoint:
        endpoints_to_try = [_working_endpoint] + [
            e for e in ENDPOINTS if e != _working_endpoint
        ]
    else:
        endpoints_to_try = list(ENDPOINTS)

    last_error = None

    for endpoint in endpoints_to_try:
        url = f"{endpoint}/{model_id}"
        try:
            result = _call_endpoint(url, headers, payload)
            if result is not None:
                _working_endpoint = endpoint
                return result
        except _ColdStartError as e:
            # Model loading on this endpoint — wait and retry same endpoint
            print(f"  Model loading on {endpoint}, waiting {e.wait_time:.0f}s...")
            time.sleep(min(e.wait_time, 60))
            try:
                result = _call_endpoint(url, headers, payload)
                if result is not None:
                    _working_endpoint = endpoint
                    return result
            except Exception as retry_err:
                last_error = retry_err
                print(f"  Retry after cold start failed: {retry_err}")
                continue
        except _EndpointUnreachable as e:
            last_error = e
            print(f"  Endpoint unreachable: {endpoint} ({e})")
            continue
        except Exception as e:
            last_error = e
            print(f"  Error with {endpoint}: {e}")
            continue

    raise RuntimeError(
        f"All endpoints failed for {model_id}. "
        f"Last error: {last_error}\n"
        f"Tried: {', '.join(endpoints_to_try)}\n"
        f"Tip: set HF_API_URL in .env to a working endpoint URL"
    )


class _ColdStartError(Exception):
    def __init__(self, wait_time):
        self.wait_time = wait_time


class _EndpointUnreachable(Exception):
    pass


def _call_endpoint(url, headers, payload):
    """Make a single API call. Returns translation text or raises."""
    try:
        response = requests.post(
            url,
            headers=headers,
            json=payload,
            timeout=HF_API_TIMEOUT,
        )
    except (requests.exceptions.ConnectionError, requests.exceptions.Timeout) as e:
        raise _EndpointUnreachable(str(e))

    if response.status_code == 503:
        data = response.json()
        wait_time = data.get("estimated_time", 30)
        raise _ColdStartError(wait_time)

    if response.status_code == 404:
        raise _EndpointUnreachable(f"404 Not Found: {url}")

    response.raise_for_status()
    result = response.json()

    # HF Inference API returns [{"translation_text": "..."}]
    if isinstance(result, list) and len(result) > 0:
        translation = result[0].get("translation_text", "")
        if translation:
            return translation

    # Some endpoints return {"generated_text": "..."}
    if isinstance(result, dict):
        translation = result.get("translation_text") or result.get("generated_text")
        if translation:
            return translation

    # If we got a response but no translation, treat as valid empty
    if result:
        return str(result)

    return None


# ---------------------------------------------------------------------------
# Try huggingface_hub InferenceClient as additional fallback
# ---------------------------------------------------------------------------
_hf_client = None


def _get_hf_client():
    global _hf_client
    if _hf_client is None:
        try:
            from huggingface_hub import InferenceClient
            _hf_client = InferenceClient(token=HF_TOKEN)
            print("  huggingface_hub InferenceClient initialized")
        except ImportError:
            _hf_client = False
    return _hf_client if _hf_client is not False else None


def hf_translate_with_client_fallback(model_id, text, src_lang, tgt_lang):
    """Try REST endpoints first, then InferenceClient as fallback."""
    try:
        return hf_translate(model_id, text, src_lang, tgt_lang)
    except RuntimeError as rest_error:
        print(f"  REST endpoints failed, trying InferenceClient...")
        client = _get_hf_client()
        if client is None:
            raise rest_error

        try:
            result = client.translation(
                text,
                model=model_id,
                src_lang=src_lang,
                tgt_lang=tgt_lang,
            )
            if isinstance(result, str):
                return result
            if hasattr(result, "translation_text"):
                return result.translation_text
            return str(result)
        except Exception as client_error:
            raise RuntimeError(
                f"All methods failed for {model_id}.\n"
                f"REST error: {rest_error}\n"
                f"InferenceClient error: {client_error}\n"
                f"Tip: set HF_API_URL in .env to a custom endpoint"
            )


def tifinagh_to_arabic(text):
    """Translate Tifinagh to Arabic using the fine-tuned model."""
    return hf_translate_with_client_fallback(
        HF_FINETUNED, text, SOURCE_LANG, PIVOT_LANG
    )


def arabic_to_french(text):
    """Translate Arabic to French using the base NLLB model."""
    return hf_translate_with_client_fallback(
        BASE_MODEL, text, PIVOT_LANG, TARGET_LANG
    )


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
    return jsonify({"status": "ok", "message": "Feedback received"})


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "mode": "api",
        "active_endpoint": _working_endpoint or "not yet determined",
        "endpoints_available": ENDPOINTS,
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
    print(f"  Endpoints (in fallback order):")
    for i, ep in enumerate(ENDPOINTS, 1):
        print(f"    {i}. {ep}")
    print("  No local model download required.")
    print("=" * 60)
    print("Starting Flask server on port 5000...")
    app.run(host="0.0.0.0", port=5000, debug=False)
