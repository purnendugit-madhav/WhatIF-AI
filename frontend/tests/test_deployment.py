import os
import unittest

from unittest.mock import patch
from fastapi.testclient import TestClient


os.environ["GEMINI_API_KEY"] = (
    "phase19-test-placeholder"
)


with patch("google.genai.Client"):

    import deploy


class DeploymentTests(unittest.TestCase):

    def test_live_demo_routes(self):

        auth = (
            "demo",
            "test-password-only"
        )

        deploy._attempts.clear()

        with patch.dict(
            os.environ,
            {
                "DEMO_PASSWORD": auth[1]
            }
        ), patch(
            "deploy.init_db"
        ) as database, TestClient(
            deploy.app
        ) as client:

            # Public health check

            self.assertEqual(
                client.get("/healthz").status_code,
                200
            )

            # Unauthorized dashboard

            self.assertEqual(
                client.get("/").status_code,
                401
            )

            # Unauthorized history request

            self.assertEqual(
                client.get("/api/history").status_code,
                401
            )

            # Authorized dashboard

            self.assertEqual(
                client.get("/", auth=auth).status_code,
                200
            )

            # Authorized backend

            self.assertEqual(
                client.get(
                    "/api/health",
                    auth=auth
                ).json()["status"],
                "running"
            )

            # Cross-site request protection

            response = client.post(
                "/api/simulate",
                auth=auth,
                json={"scenario": "test"},
                headers={
                    "Sec-Fetch-Site": "cross-site"
                }
            )

            self.assertEqual(
                response.status_code,
                403
            )

            # Rate limiting

            with patch(
                "deploy.MAX_RUNS_PER_HOUR",
                0
            ):

                response = client.post(
                    "/api/simulate",
                    auth=auth,
                    json={"scenario": "test"}
                )

                self.assertEqual(
                    response.status_code,
                    429
                )

            database.assert_called_once()

        deploy._attempts.clear()


if __name__ == "__main__":

    unittest.main()