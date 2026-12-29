
import time
import json
import hashlib
import httpx2

from pathlib import Path
from google.genai import errors


# ==================================================
# FALLBACK MODELS
# ==================================================

FALLBACK_MODELS = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.8-flash"
]


# ==================================================
# AUTOMATIC MODEL FALLBACK
# ==================================================

def generate_with_retry(client, model, contents, config=None):

    models = list(dict.fromkeys(
        [model] + FALLBACK_MODELS
    ))

    fallback_status_codes = {
        404,
        500,
        502,
        503,
        504
    }

    for index, current_model in enumerate(models):

        print(
            f"\n[AI ENGINE] Trying: {current_model}",
            flush=True
        )

        try:

            response = client.models.generate_content(
                model=current_model,
                contents=contents,
                config=config
            )

            print(
                f"[SUCCESS] Model used: {current_model}",
                flush=True
            )

            return response

        except errors.APIError as error:

            print(
                f"[API ERROR] {current_model}: {error.code}",
                flush=True
            )

            print(f"[DETAILS] {error.message}", flush=True)

            # Do not retry authentication, quota,
            # or invalid request errors

            if error.code not in fallback_status_codes:
                raise

            # Stop if no fallback models remain

            if index == len(models) - 1:

                print(
                    "[FAILED] No remaining fallback models."
                )

                raise

            # Skip unavailable models immediately

            if error.code == 404:

                print(
                    "[FALLBACK] Model unavailable. Switching..."
                )

                continue

        except httpx2.RequestError as error:

            print(
                f"[NETWORK ERROR] {type(error).__name__}"
            )

            if index == len(models) - 1:
                raise

        # Exponential backoff for temporary errors

        delay = min(2 ** (index + 1), 8)

        print(
            f"[FALLBACK] Switching in {delay} seconds...",
            flush=True
        )

        time.sleep(delay)


# ==================================================
# LOCAL SIMULATION CACHING
# ==================================================

def cached_simulation(scenario, simulate_reality):

    cache_dir = Path("simulation_cache")
    cache_dir.mkdir(exist_ok=True)

    cache_key = hashlib.sha256(
        ("branching-v1:" + scenario).encode("utf-8")
    ).hexdigest()

    cache_file = cache_dir / f"{cache_key}.json"

    if cache_file.exists():

        print("\n[CACHE] Loading previous simulation...")

        with open(
            cache_file,
            "r",
            encoding="utf-8"
        ) as file:

            return json.load(file)

    result = simulate_reality(scenario)

    with open(
        cache_file,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            result,
            file,
            indent=4,
            ensure_ascii=False
        )

    print("\n[CACHE] Simulation successfully saved.")

    return result
