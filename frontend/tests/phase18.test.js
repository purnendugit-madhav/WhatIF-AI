import test from "node:test";

import assert from "node:assert/strict";

import { readFileSync } from "node:fs";

import pdfMake from "pdfmake/build/pdfmake.js";

import pdfFonts from "pdfmake/build/vfs_fonts.js";

import { api } from "../src/api.js";

import {
  buildReportDefinition
} from "../src/reportGenerator.js";


pdfMake.addVirtualFileSystem(pdfFonts);


// ==================================================
// LOAD TEST FIXTURES
// ==================================================

function fixture(name) {

  return JSON.parse(
    readFileSync(
      new URL(
        "../../" + name,
        import.meta.url
      ),
      "utf8"
    )
  );

}


const multi = fixture("multi_agent_result.json");


// ==================================================
// REPORT CONFIGURATION
// ==================================================

const reports = [

  [
    "simulate",
    fixture("simulation.json"),
    "Scenario simulation"
  ],

  [
    "compare",
    fixture("comparison.json"),
    "Scenario comparison"
  ],

  [
    "multi",
    multi,
    "Multi-agent analysis"
  ],

  [
    "evidence",
    {
      query: "AI jobs",
      evidence: multi.evidence
    },
    "Research evidence"
  ]

];


// ==================================================
// TEST ALL FOUR PDF EXPORT MODES
// ==================================================

for (const [mode, data, title] of reports) {

  test("PDF export: " + mode, async () => {

    const doc = buildReportDefinition(
      mode,
      data
    );

    assert.equal(
      doc.content[0].text,
      title
    );

    const bytes = await pdfMake
      .createPdf(doc)
      .getBuffer();

    const buffer = Buffer.from(bytes);

    assert.equal(
      buffer.subarray(0, 5).toString(),
      "%PDF-"
    );

    assert.ok(
      buffer.length > 1000
    );

  });

}


// ==================================================
// TEST INVALID PDF MODE
// ==================================================

test("Reject unsupported PDF mode", () => {

  assert.throws(
    () => buildReportDefinition(
      "unknown",
      {}
    )
  );

});


// ==================================================
// TEST FRONTEND API REQUEST
// ==================================================

test(
  "API sends correct simulation request",
  async (t) => {

    t.mock.method(
      globalThis,
      "fetch",
      async (url, options) => {

        assert.equal(
          url,
          "/api/simulate"
        );

        assert.equal(
          options.method,
          "POST"
        );

        assert.deepEqual(
          JSON.parse(options.body),
          {
            scenario: "Test"
          }
        );

        return Response.json({
          overview: "Mock result"
        });

      }
    );

    assert.deepEqual(
      await api.simulate("Test"),
      {
        overview: "Mock result"
      }
    );

  }
);


// ==================================================
// TEST GEMINI 503 ERROR
// ==================================================

test(
  "API handles Gemini 503",
  async (t) => {

    t.mock.method(
      globalThis,
      "fetch",
      async () =>

        Response.json(
          {
            detail:
              "Gemini is currently unavailable."
          },
          {
            status: 503
          }
        )
    );

    await assert.rejects(
      api.simulate("Test"),
      /HTTP 503/
    );

  }
);


// ==================================================
// TEST INVALID JSON RESPONSE
// ==================================================

test(
  "API handles invalid JSON",
  async (t) => {

    t.mock.method(
      globalThis,
      "fetch",
      async () =>

        new Response(
          "not JSON",
          {
            status: 200
          }
        )
    );

    await assert.rejects(
      api.health(),
      /valid JSON/
    );

  }
);


// ==================================================
// TEST BACKEND CONNECTION FAILURE
// ==================================================

test(
  "API handles network failure",
  async (t) => {

    t.mock.method(
      globalThis,
      "fetch",
      async () => {

        throw new TypeError(
          "Network failure"
        );

      }
    );

    await assert.rejects(
      api.health(),
      /Cannot reach the backend/
    );

  }
);
