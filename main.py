
import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types, errors
from pydantic import ValidationError

from schemas import SimulationResult
from api_utils import generate_with_retry, cached_simulation


# Load environment variables
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key is missing.")


# Gemini configuration
MODEL_NAME = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash-lite"
)

client = genai.Client(api_key=api_key)


# Alternative Reality Simulation Engine
def simulate_reality(scenario):

    prompt = f"""
    You are WhatIF AI, an alternative reality simulator.

    Hypothetical scenario:
    {scenario}

    Analyze this scenario using scientific principles,
    historical knowledge and logical reasoning.

    Generate:

    1. An overview of the alternative reality.
    2. Key assumptions.
    3. Short-term and long-term consequences.
    4. Economic, social, technological,
       environmental and political impacts.
    5. A shared initial timeline.
    6. A clear divergence point.

    Generate three independent alternative timelines:

    OPTIMISTIC:
    A future where society adapts successfully.

    MODERATE:
    A future with mixed benefits and challenges.

    PESSIMISTIC:
    A future where significant risks materialize.

    Each branch must contain:

    - A unique title and description.
    - Different assumptions.
    - A trigger explaining why this future develops.
    - At least five chronological timeline events.
    - Impacts across all five categories.
    - A final outcome.

    Include best-case and worst-case outcomes,
    uncertainties and an overall conclusion.

    Ensure each event follows logically from
    the previous event.

    Clearly distinguish facts from assumptions.
    Do not invent statistical probabilities.
    Acknowledge uncertainties.

    Return the result using the required JSON schema.
    """


    # Generate response with automatic retry
    response = generate_with_retry(
        client=client,
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=SimulationResult
        )
    )


    # Validate the generated response
    if not response.text:
        raise ValueError("No simulation was generated.")

    result = SimulationResult.model_validate_json(
        response.text
    )

    return {
        "scenario": scenario,
        **result.model_dump()
    }


# Main program
if __name__ == "__main__":

    print("\n================================")
    print("       Welcome to WhatIF AI")
    print("  Alternative Reality Simulator")
    print("================================")

    scenario = input(
        "\nEnter your What If scenario: "
    ).strip()

    if not scenario:
        print("Please enter a valid scenario.")

    else:

        try:

            result = cached_simulation(
                scenario,
                simulate_reality
            )

            print("\n--- SIMULATION RESULT ---\n")

            print(
                json.dumps(
                    result,
                    indent=4,
                    ensure_ascii=False
                )
            )

            with open(
                "simulation.json",
                "w",
                encoding="utf-8"
            ) as file:

                json.dump(
                    result,
                    file,
                    indent=4,
                    ensure_ascii=False
                )

            print("\nSimulation saved to simulation.json")

        except errors.APIError as error:

            print(f"\nGemini API Error: {error.code}")
            print(error.message)
            print("Please try again later.")

        except (ValidationError, ValueError) as error:

            print(f"\nSimulation validation error: {error}")
