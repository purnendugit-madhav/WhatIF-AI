import json
import os
import unittest

from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import Mock, patch


# Never use a real API key during mock tests.

os.environ["GEMINI_API_KEY"] = "phase18-test-placeholder"


from fastapi.testclient import TestClient
from google.genai import errors
from sqlalchemy.exc import SQLAlchemyError


# Prevent real Gemini client initialization.

with patch("google.genai.Client"):
    import api

import api_utils
import rag


# ==================================================
# LOAD EXISTING TEST FIXTURES
# ==================================================

ROOT = Path(__file__).resolve().parents[1]


def fixture(name):

    return json.loads(
        (ROOT / name).read_text(
            encoding="utf-8"
        )
    )


SIM = fixture("simulation.json")

COMPARISON = fixture("comparison.json")

MULTI = fixture("multi_agent_result.json")


def gemini_error(code):

    return errors.APIError(
        code,
        {
            "error": {
                "code": code,
                "message": "Mock error"
            }
        }
    )


# ==================================================
# FASTAPI ENDPOINT TESTS
# ==================================================

class ApiTests(unittest.TestCase):

    @classmethod
    def setUpClass(cls):

        cls.client = TestClient(api.app)

    @classmethod
    def tearDownClass(cls):

        cls.client.close()


    # Test 1 - Backend health and response time

    def test_health_and_timing(self):

        response = self.client.get("/health")

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.json()["status"],
            "running"
        )

        self.assertGreaterEqual(
            float(
                response.headers["X-Response-Time-Ms"]
            ),
            0
        )


    # Test 2 - Performance endpoint

    def test_performance(self):

        response = self.client.get("/performance")

        self.assertEqual(response.status_code, 200)

        cache = response.json()["evidence_cache"]

        self.assertEqual(cache["maxsize"], 128)

        self.assertIn("hits", cache)


    # Test 3 - Scenario simulation

    def test_simulation(self):

        payload = {
            "scenario": SIM["scenario"]
        }

        with patch(
            "api.cached_simulation",
            return_value=SIM
        ), patch(
            "api.save_run",
            return_value="test-run"
        ) as save:

            response = self.client.post(
                "/simulate",
                json=payload
            )

        self.assertEqual(
            response.status_code,
            200,
            response.text
        )

        self.assertEqual(
            response.json()["scenario"],
            payload["scenario"]
        )

        save.assert_called_once()

        self.assertEqual(
            save.call_args.args[0],
            "simulation"
        )


    # Test 4 - Invalid scenario validation

    def test_invalid_scenario(self):

        with patch(
            "api.cached_simulation"
        ) as generate:

            for scenario in ["", "   ", "x" * 2001]:

                with self.subTest(
                    scenario_length=len(scenario)
                ):

                    response = self.client.post(
                        "/simulate",
                        json={"scenario": scenario}
                    )

                    self.assertEqual(
                        response.status_code,
                        422
                    )

            generate.assert_not_called()


    # Test 5 - Scenario comparison

    def test_comparison(self):

        payload = {
            "scenario_a":
                COMPARISON["scenario_a"]["scenario"],

            "scenario_b":
                COMPARISON["scenario_b"]["scenario"]
        }

        with patch(
            "api.compare_scenarios",
            return_value=COMPARISON
        ), patch(
            "api.save_run",
            return_value="test-run"
        ):

            response = self.client.post(
                "/compare",
                json=payload
            )

        self.assertEqual(
            response.status_code,
            200,
            response.text
        )

        self.assertIn(
            "comparison",
            response.json()
        )


    # Test 6 - Reject identical scenarios

    def test_identical_scenarios(self):

        response = self.client.post(
            "/compare",
            json={
                "scenario_a": "Scenario A",
                "scenario_b": " scenario a "
            }
        )

        self.assertEqual(
            response.status_code,
            400
        )


    # Test 7 - Multi-agent analysis

    def test_multi_agent(self):

        workflow = SimpleNamespace(
            invoke=Mock(return_value=MULTI)
        )

        with patch(
            "api.agent_workflow",
            workflow
        ), patch(
            "api.save_run",
            return_value="test-run"
        ):

            response = self.client.post(
                "/multi-agent",
                json={
                    "scenario": MULTI["scenario"]
                }
            )

        self.assertEqual(
            response.status_code,
            200,
            response.text
        )

        self.assertIn(
            "reports",
            response.json()
        )


    # Test 8 - Evidence retrieval

    def test_evidence(self):

        evidence = MULTI["evidence"][:3]

        with patch(
            "api.retrieve_evidence",
            return_value=evidence
        ):

            response = self.client.post(
                "/evidence",
                json={
                    "query": "AI jobs",
                    "top_k": 3
                }
            )

        self.assertEqual(response.status_code, 200)

        self.assertEqual(
            response.json()["evidence"],
            evidence
        )


    # Test 9 - Invalid top_k

    def test_invalid_top_k(self):

        for k in [0, 21]:

            response = self.client.post(
                "/evidence",
                json={
                    "query": "AI jobs",
                    "top_k": k
                }
            )

            self.assertEqual(
                response.status_code,
                422
            )


    # Test 10 - Simulation history

    def test_history(self):

        record = {
            "id": "test-run",
            "run_type": "simulation",

            "input_data": {
                "scenario": SIM["scenario"]
            },

            "created_at":
                "2026-12-01T00:00:00Z"
        }

        with patch(
            "api.list_runs",
            return_value=[record]
        ):

            response = self.client.get("/history")

        self.assertEqual(
            response.status_code,
            200
        )

        self.assertEqual(
            response.json()[0]["id"],
            "test-run"
        )


    # Test 11 - Missing history record

    def test_missing_history(self):

        with patch(
            "api.get_run",
            return_value=None
        ):

            response = self.client.get(
                "/history/missing"
            )

        self.assertEqual(
            response.status_code,
            404
        )


    # Test 12 - PostgreSQL failure handling

    def test_database_failure(self):

        with patch(
            "api.list_runs",
            side_effect=SQLAlchemyError(
                "Mock failure"
            )
        ):

            response = self.client.get("/history")

        self.assertEqual(
            response.status_code,
            503
        )


    # Test 13 - Gemini API errors

    def test_gemini_errors(self):

        for code in [503, 429, 404]:

            with self.subTest(code=code), patch(
                "api.cached_simulation",
                side_effect=gemini_error(code)
            ), patch(
                "api.save_run"
            ) as save:

                response = self.client.post(
                    "/simulate",
                    json={
                        "scenario": "Test scenario"
                    }
                )

                self.assertEqual(
                    response.status_code,
                    502 if code == 404 else code
                )

                save.assert_not_called()


    # Test 14 - Invalid AI-generated output

    def test_invalid_ai_result(self):

        with patch(
            "api.cached_simulation",
            return_value={
                "overview": "Incomplete"
            }
        ), patch(
            "api.save_run"
        ) as save:

            response = self.client.post(
                "/simulate",
                json={
                    "scenario": "Test scenario"
                }
            )

        self.assertEqual(
            response.status_code,
            502
        )

        save.assert_not_called()


# ==================================================
# AI ENGINE AND CACHE TESTS
# ==================================================

class EngineTests(unittest.TestCase):


    # Test 15 - Automatic Gemini fallback

    def test_model_fallback(self):

        client = Mock()

        expected = object()

        client.models.generate_content.side_effect = [
            gemini_error(503),
            expected
        ]

        with patch("api_utils.time.sleep"):

            result = api_utils.generate_with_retry(
                client,
                "test-primary",
                "Test"
            )

        self.assertIs(result, expected)

        self.assertEqual(
            client.models.generate_content.call_count,
            2
        )


    # Test 16 - Quota error stops fallback

    def test_quota_stops_fallback(self):

        client = Mock()

        client.models.generate_content.side_effect = (
            gemini_error(429)
        )

        with self.assertRaises(errors.APIError):

            api_utils.generate_with_retry(
                client,
                "test-primary",
                "Test"
            )

        self.assertEqual(
            client.models.generate_content.call_count,
            1
        )


    # Test 17 - Simulation cache

    def test_simulation_cache(self):

        generate = Mock(return_value=SIM)

        with TemporaryDirectory() as folder, patch(
            "api_utils.Path",
            return_value=Path(folder) / "cache"
        ):

            first = api_utils.cached_simulation(
                "Test",
                generate
            )

            second = api_utils.cached_simulation(
                "Test",
                generate
            )

        self.assertEqual(first, second)

        generate.assert_called_once()


    # Test 18 - Semantic evidence cache

    def test_evidence_cache(self):

        documents = [
            {
                "id": "doc",
                "title": "Test",
                "text": "Original"
            }
        ]

        rag.clear_retrieval_cache()

        self.addCleanup(
            rag.clear_retrieval_cache
        )

        with patch(
            "rag.load_knowledge_base",
            return_value=documents
        ) as load, patch(
            "rag.QdrantClient"
        ) as factory, patch(
            "rag.build_vector_index"
        ), patch(
            "rag.get_embedding_model"
        ) as model:

            db = factory.return_value

            model.return_value.embed.return_value = [
                SimpleNamespace(
                    tolist=lambda: [0.0] * 384
                )
            ]

            db.query_points.return_value = (
                SimpleNamespace(
                    points=[
                        SimpleNamespace(
                            payload=documents[0],
                            score=0.82
                        )
                    ]
                )
            )

            first = rag.retrieve_evidence("AI", 1)

            first[0]["text"] = "Mutated"

            second = rag.retrieve_evidence(" AI ", 1)

            self.assertEqual(
                second[0]["text"],
                "Original"
            )

            self.assertEqual(
                factory.call_count,
                1
            )

            self.assertEqual(
                rag.get_retrieval_cache_info()["hits"],
                1
            )

            updated = [
                {
                    "id": "doc",
                    "title": "Test",
                    "text": "Updated"
                }
            ]

            load.return_value = updated

            db.query_points.return_value = (
                SimpleNamespace(
                    points=[
                        SimpleNamespace(
                            payload=updated[0],
                            score=0.82
                        )
                    ]
                )
            )

            third = rag.retrieve_evidence("AI", 1)

            self.assertEqual(
                third[0]["text"],
                "Updated"
            )

            self.assertEqual(
                factory.call_count,
                2
            )

            self.assertEqual(
                db.close.call_count,
                2
            )


# ==================================================
# RUN TEST SUITE
# ==================================================

if __name__ == "__main__":

    unittest.main()