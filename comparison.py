
import json

from google.genai import types, errors
from pydantic import ValidationError

from main import client, MODEL_NAME, simulate_reality
from schemas import ComparisonResult
from api_utils import generate_with_retry, cached_simulation


# Scenario Comparison Engine
def compare_scenarios(scenario_a, scenario_b):

    print("\nGenerating Scenario A...")

    result_a = cached_simulation(
        scenario_a,
        simulate_reality
    )


    print("\nGenerating Scenario B...")

    result_b = cached_simulation(
        scenario_b,
        simulate_reality
    )


    print("\nComparing alternative realities...")


    prompt = f"""
    You are the WhatIF AI Scenario Comparison Engine.

    Compare the following two hypothetical simulations.

    SCENARIO A:

    {json.dumps(result_a, ensure_ascii=False)}


    SCENARIO B:

    {json.dumps(result_b, ensure_ascii=False)}


    Compare both scenarios across:

    1. Economic impact.
    2. Social impact.
    3. Technological impact.
    4. Environmental impact.
    5. Political impact.

    Identify:

    - Similarities.
    - Key differences.
    - Major risks.
    - Trade-offs.
    - Uncertainties.

    Consider the optimistic, moderate and pessimistic
    timeline branches of both simulations.

    Use comparable time horizons where possible.

    Explain any limitations in comparing
    these scenarios.

    Do not invent numerical probabilities.

    Treat both simulations as hypothetical.

    Provide a final conclusion.

    Return the required structured JSON.
    """


    # Generate comparison with automatic retry
    response = generate_with_retry(
        client=client,
        model=MODEL_NAME,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ComparisonResult
        )
    )


    # Validate comparison
    if not response.text:
        raise ValueError("No comparison was generated.")

    comparison = ComparisonResult.model_validate_json(
        response.text
    )


    return {
        "scenario_a": result_a,
        "scenario_b": result_b,
        "comparison": comparison.model_dump()
    }


# Main program
if __name__ == "__main__":

    print("\n================================")
    print("       Welcome to WhatIF AI")
    print("     Scenario Comparison Engine")
    print("================================")

    scenario_a = input(
        "\nEnter first scenario: "
    ).strip()

    scenario_b = input(
        "\nEnter second scenario: "
    ).strip()


    if not scenario_a or not scenario_b:

        print("Please enter both scenarios.")

    elif scenario_a.casefold() == scenario_b.casefold():

        print("Please enter two different scenarios.")

    else:

        try:

            result = compare_scenarios(
                scenario_a,
                scenario_b
            )

            print("\n--- COMPARISON RESULT ---\n")

            print(
                json.dumps(
                    result,
                    indent=4,
                    ensure_ascii=False
                )
            )

            with open(
                "comparison.json",
                "w",
                encoding="utf-8"
            ) as file:

                json.dump(
                    result,
                    file,
                    indent=4,
                    ensure_ascii=False
                )

            print("\nComparison saved to comparison.json")

        except errors.APIError as error:

            print(f"\nGemini API Error: {error.code}")
            print(error.message)

            print(
                "\nSuccessful simulations are cached."
            )

            print(
                "Run again with the same scenarios later."
            )

        except (ValidationError, ValueError) as error:

            print(f"\nComparison validation error: {error}")
