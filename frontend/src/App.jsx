import React, { useEffect, useRef, useState } from "react";

import { api } from "./api.js";
import TimelineExplorer from "./TimelineExplorer.jsx";
import CausalGraph from "./CausalGraph.jsx";

import {
  SimulationAnalytics,
  ComparisonAnalytics,
} from "./AnalyticsDashboard.jsx";

import ReportExport from "./ReportExport.jsx";
import "./App.css";



// ==================================================
// DASHBOARD NAVIGATION
// ==================================================

const NAV = [
  {
    id: "simulate",
    name: "Scenario Simulator",
    icon: "✧",
    heading: "Explore alternative realities",
    intro:
      "Ask a hypothetical question and explore the consequences across different futures.",
  },
  {
    id: "compare",
    name: "Compare Scenarios",
    icon: "⇄",
    heading: "Compare two possible worlds",
    intro:
      "Examine how two alternative realities differ across five dimensions.",
  },
  {
    id: "multi",
    name: "Multi-Agent Analysis",
    icon: "◇",
    heading: "Investigate through multiple perspectives",
    intro:
      "Read specialist reports, a critic review and a synthesis grounded in retrieved evidence.",
  },
  {
    id: "evidence",
    name: "Evidence Search",
    icon: "⌕",
    heading: "Explore your knowledge base",
    intro:
      "Find semantically relevant research and inspect the sources used by the engine.",
  },
  {
    id: "history",
    name: "Simulation History",
    icon: "◷",
    heading: "Revisit your simulations",
    intro:
      "Open previous analyses saved by your backend.",
  },
];

const DIMENSIONS = [
  "economic",
  "social",
  "technological",
  "environmental",
  "political",
];

const PRESETS = [
  "What if AI replaced 80% of human jobs?",
  "What if humans could live for 200 years?",
  "What if the world used only renewable energy?",
];

const runMode = {
  simulation: "simulate",
  comparison: "compare",
  multi_agent: "multi",
};

const label = (key) =>
  String(key)
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());


// ==================================================
// REUSABLE UI COMPONENTS
// ==================================================

function Panel({ title, children, className = "" }) {
  return (
    <section className={"panel " + className}>
      {title && (
        <h2 className="panel-title">{title}</h2>
      )}

      {children}
    </section>
  );
}


function ContentList({ title, items }) {
  if (!Array.isArray(items) || !items.length) {
    return null;
  }

  return (
    <div className="content-list">
      {title && <h3>{title}</h3>}

      <ul>
        {items.map((item, i) => (
          <li key={i}>
            {typeof item === "string"
              ? item
              : JSON.stringify(item)}
          </li>
        ))}
      </ul>
    </div>
  );
}


function TextSection({ title, text }) {
  if (typeof text !== "string" || !text.trim()) {
    return null;
  }

  return (
    <div className="text-section">
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}


// ==================================================
// JSON VIEWER AND EXPORT
// ==================================================

function JsonExport({ data }) {
  function save() {
    const url = URL.createObjectURL(
      new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      )
    );

    const link = document.createElement("a");

    link.href = url;
    link.download = "whatif-analysis.json";
    link.click();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  return (
    <details className="json-details">
      <summary>View original API response</summary>

      <div className="json-toolbar">
        <button
          className="secondary"
          onClick={save}
        >
          Download JSON
        </button>
      </div>

      <pre>{JSON.stringify(data, null, 2)}</pre>
    </details>
  );
}


// ==================================================
// IMPACT ANALYSIS
// ==================================================

function Impacts({ impacts }) {
  if (!impacts) return null;

  return (
    <div className="impact-grid">
      {DIMENSIONS
        .filter((key) => impacts[key])
        .map((key) => (
          <article
            className="impact-card"
            key={key}
          >
            <h3>{label(key)}</h3>
            <p>{impacts[key]}</p>
          </article>
        ))}
    </div>
  );
}


// ==================================================
// SCENARIO SIMULATION RESULTS
// INCLUDING PHASE 13 AND PHASE 15
// ==================================================

function SimulationResult({ data, scenario }) {
  if (!data) return null;

  return (
    <div className="results-stack">

      {/* Scenario overview */}

      <Panel className="overview-panel">
        <span className="small-label">
          Scenario overview
        </span>

        {(scenario || data.scenario) && (
          <h2 className="result-heading">
            {scenario || data.scenario}
          </h2>
        )}

        <p>{data.overview}</p>

        <ContentList
          title="Key assumptions"
          items={data.assumptions}
        />
      </Panel>


      {/* Five-dimensional impact analysis */}

      <Panel title="Impact analysis">
        <Impacts impacts={data.impacts} />
      </Panel>


      {/* Short-term and long-term consequences */}

      <div className="two-column">
        <Panel title="Short-term consequences">
          <ContentList
            items={data.short_term_consequences}
          />
        </Panel>

        <Panel title="Long-term consequences">
          <ContentList
            items={data.long_term_consequences}
          />
        </Panel>
      </div>


      {/* PHASE 13: Interactive Timeline Explorer */}

      <TimelineExplorer
        key={scenario || data.scenario || data.overview}
        events={data.timeline}
        branches={data.branching_timelines}
      />


      {/* PHASE 15: Advanced Scenario Analytics */}

      <SimulationAnalytics
        key={scenario || data.scenario || data.overview}
        data={data}
      />


      {/* Evidence used in the simulation */}

      {Array.isArray(data.evidence_usage) && (
        <Panel title="Evidence used in the analysis">

          {!data.evidence_usage.length && (
            <p>No evidence usage was returned.</p>
          )}

          {data.evidence_usage.map((use, i) => (
            <article
              className="source-use"
              key={i}
            >
              <strong>{use.source_id}</strong>
              <p>{use.claim}</p>
            </article>
          ))}

          <ContentList
            title="Evidence limitations"
            items={data.evidence_limitations}
          />

        </Panel>
      )}

    </div>
  );
}


// ==================================================
// SCENARIO COMPARISON RESULTS
// INCLUDING PHASE 15 ANALYTICS
// ==================================================

function ComparisonResult({ data }) {
  const [expanded, setExpanded] = useState(null);

  const result = data.comparison || {};

  return (
    <div className="results-stack">

      {/* Comparison overview */}

      <Panel title="Comparison overview">
        <p>{result.overview}</p>

        <TextSection
          title="Basis of comparison"
          text={result.comparison_basis}
        />
      </Panel>


      {/* Individual scenario summaries */}

      <div className="two-column">

        {["scenario_a", "scenario_b"].map((key, i) => (
          <Panel
            key={key}
            className="comparison-summary"
          >
            <span className="small-label">
              Scenario {i === 0 ? "A" : "B"}
            </span>

            <h2 className="result-heading">
              {data[key]?.scenario}
            </h2>

            <p>{data[key]?.overview}</p>

            <button
              className="secondary"
              aria-expanded={expanded === key}
              onClick={() =>
                setExpanded(
                  expanded === key ? null : key
                )
              }
            >
              {expanded === key
                ? "Hide full simulation"
                : "View full simulation"}
            </button>
          </Panel>
        ))}

      </div>


      {/* Expand individual simulation */}

      {expanded && (
        <SimulationResult
          key={expanded}
          data={data[expanded]}
        />
      )}


      {/* PHASE 15: Advanced Comparison Analytics */}

      <ComparisonAnalytics
        key={JSON.stringify([
          data.scenario_a?.scenario,
          data.scenario_b?.scenario,
          data.comparison,
        ])}
        data={data}
      />


      {/* Similarities and differences */}

      <div className="two-column">

        <Panel title="Similarities">
          <ContentList
            items={result.similarities}
          />
        </Panel>

        <Panel title="Key differences">
          <ContentList
            items={result.key_differences}
          />
        </Panel>

      </div>


      {/* Risks and conclusion */}

      <Panel title="Risks, uncertainties and conclusion">

        <ContentList
          title="Major risks"
          items={result.major_risks}
        />

        <ContentList
          title="Uncertainties"
          items={result.uncertainties}
        />

        <TextSection
          title="Conclusion"
          text={result.conclusion}
        />

      </Panel>

    </div>
  );
}


// ==================================================
// SAFE SOURCE URL VALIDATION
// ==================================================

function safeUrl(value) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : null;

  } catch {
    return null;
  }
}


// ==================================================
// RAG EVIDENCE CARDS
// ==================================================

function EvidenceCards({ evidence }) {
  const items = Array.isArray(evidence)
    ? evidence
    : [];

  return (
    <Panel title="Retrieved evidence">

      <p className="muted evidence-count">
        {items.length}{" "}
        {items.length === 1 ? "result" : "results"}{" "}
        returned
      </p>

      {!items.length && (
        <p>
          No relevant evidence was returned
          for this query.
        </p>
      )}


      <div className="source-list">

        {items.map((item, i) => {
          const url = safeUrl(item.url);

          return (
            <article
              className="source-card"
              key={(item.id || "source") + i}
            >

              <div className="source-meta">

                <span className="source-id">
                  {item.id || "Source " + (i + 1)}
                </span>

                {item.retrieval_method && (
                  <span>
                    {label(item.retrieval_method)}{" "}
                    retrieval
                  </span>
                )}

              </div>

              <h3>
                {item.title || "Untitled source"}
              </h3>

              <p className="muted">
                {[item.source, item.year]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <p>{item.text}</p>


              <div className="source-footer">

                {typeof item.relevance_score === "number" && (
                  <span>
                    Relevance:{" "}
                    {item.relevance_score.toFixed(4)}
                  </span>
                )}

                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open source ↗
                  </a>
                )}

              </div>

            </article>
          );
        })}

      </div>

      <p className="fine-print">
        Relevance scores measure retrieval similarity;
        they are not probabilities or independent
        fact checks.
      </p>

    </Panel>
  );
}


// ==================================================
// MULTI-AGENT ANALYSIS
// INCLUDING PHASE 14 CAUSAL GRAPH
// ==================================================

function MultiAgentResult({ data }) {
  const reports = data.reports || {};

  const keys = Object.keys(reports);

  const [selected, setSelected] = useState(keys[0]);

  const current = keys.includes(selected)
    ? selected
    : keys[0];

  const report = reports[current];

  const critic = data.critique || {};

  return (
    <div className="results-stack">

      {/* Specialist agent reports */}

      <Panel title="Specialist reports">

        <div
          className="agent-tabs"
          role="group"
          aria-label="Select a specialist"
        >

          {keys.map((key) => (
            <button
              key={key}
              className={
                "agent-tab " +
                (current === key ? "selected" : "")
              }
              aria-pressed={current === key}
              onClick={() => setSelected(key)}
            >
              {label(key)} agent
            </button>
          ))}

        </div>


        {!report ? (
          <p>No specialist reports were returned.</p>
        ) : (
          <div className="agent-report">

            <TextSection
              title={label(current) + " agent summary"}
              text={report.summary}
            />

            {[
              "key_findings",
              "assumptions",
              "causal_relationships",
              "risks",
              "opportunities",
              "uncertainties",
            ].map((key) => (
              <ContentList
                key={key}
                title={label(key)}
                items={report[key]}
              />
            ))}

          </div>
        )}

      </Panel>


      {/* PHASE 14: Interactive Causal Graph */}

      <CausalGraph
        key={data.scenario}
        reports={data.reports}
      />


      {/* Critic agent review */}

      <Panel title="Critic review">

        <TextSection
          title="Overall assessment"
          text={critic.overall_assessment}
        />

        {[
          "contradictions",
          "unsupported_claims",
          "suggested_corrections",
          "unresolved_uncertainties",
        ].map((key) => (
          <ContentList
            key={key}
            title={label(key)}
            items={critic[key]}
          />
        ))}

      </Panel>


      {/* Retrieved RAG evidence */}

      <EvidenceCards evidence={data.evidence} />


      {/* Final synthesis with Phase 15 analytics */}

      <SimulationResult
        data={data.simulation}
        scenario={data.scenario}
      />

    </div>
  );
}


// ==================================================
// UNIVERSAL RESULT RENDERER
// INCLUDING PHASE 17 PDF EXPORT
// ==================================================

function Results({ mode, data }) {

  if (!data) return null;

  return (

    <div

      className="results"

      aria-label="Analysis results"

    >


      {/* AI analysis disclaimer */}

      {mode !== "evidence" && (

        <p className="notice">

          AI-generated scenarios are conditional
          explorations, not validated forecasts.

        </p>

      )}


      {/* PHASE 17 - Professional PDF Export */}

      <ReportExport

        key={mode}

        mode={mode}

        data={data}

      />


      {/* Scenario Simulation */}

      {mode === "simulate" && (

        <SimulationResult data={data} />

      )}


      {/* Scenario Comparison */}

      {mode === "compare" && (

        <ComparisonResult data={data} />

      )}


      {/* Multi-Agent Analysis */}

      {mode === "multi" && (

        <MultiAgentResult data={data} />

      )}


      {/* RAG Evidence Search */}

      {mode === "evidence" && (

        <EvidenceCards evidence={data.evidence} />

      )}


      {/* Existing JSON Export */}

      <JsonExport data={data} />

    </div>

  );

}

// ==================================================
// SCENARIO INPUT FORMS
// ==================================================

function InputForm({
  mode,
  values,
  setValue,
  busy,
  onSubmit,
}) {

  function field(key, title, placeholder) {
    return (
      <label className="field">

        <span>{title}</span>

        <textarea
          value={values[key] || ""}
          onChange={(e) =>
            setValue(key, e.target.value)
          }
          placeholder={placeholder}
          maxLength={2000}
          rows={3}
          required
          disabled={busy}
        />

      </label>
    );
  }


  return (
    <form
      className="composer"
      onSubmit={onSubmit}
    >

      {/* Input area */}

      {mode === "compare" ? (

        <div className="two-column">

          {field(
            "scenario_a",
            "Scenario A",
            "What if AI replaced 80% of human jobs?"
          )}

          {field(
            "scenario_b",
            "Scenario B",
            "What if AI could only assist humans?"
          )}

        </div>

      ) : (

        field(
          mode === "evidence" ? "query" : "scenario",

          mode === "evidence"
            ? "Research query"
            : "What if…?",

          mode === "evidence"
            ? "Impact of AI on employment and job displacement"
            : "What if AI replaced 80% of human jobs?"
        )

      )}


      {/* Suggested scenarios */}

      {mode !== "evidence" && (
        <div className="suggestions">

          <span>Try a scenario</span>

          {PRESETS.map((preset, i) => (
            <button
              key={preset}
              type="button"
              disabled={busy}
              className="preset"
              onClick={() =>
                setValue(
                  mode === "compare"
                    ? "scenario_a"
                    : "scenario",
                  preset
                )
              }
            >
              {[
                "AI and jobs",
                "200-year lifespans",
                "Renewable energy",
              ][i]}
            </button>
          ))}

        </div>
      )}


      {/* Form action controls */}

      <div className="composer-bottom">

        {mode === "evidence" ? (

          <label className="top-k">
            Results

            <select
              value={values.top_k || 3}
              disabled={busy}
              onChange={(e) =>
                setValue(
                  "top_k",
                  Number(e.target.value)
                )
              }
            >

              {[1, 3, 5, 10, 20].map((number) => (
                <option
                  key={number}
                  value={number}
                >
                  {number}
                </option>
              ))}

            </select>
          </label>

        ) : (

          <span className="muted">
            Results depend on the scenario
            and available evidence.
          </span>

        )}


        <button
          type="submit"
          className="primary"
          disabled={busy}
        >

          {busy
            ? "Processing…"
            : {
                simulate: "Run simulation",
                compare: "Compare scenarios",
                multi: "Run multi-agent analysis",
                evidence: "Search evidence",
              }[mode]}

          <span aria-hidden="true">↗</span>

        </button>

      </div>

    </form>
  );
}


// ==================================================
// POSTGRESQL SIMULATION HISTORY
// ==================================================

function History({ onOpen, busy, refreshKey }) {

  const [records, setRecords] = useState([]);

  const [status, setStatus] = useState("loading");

  const [error, setError] = useState("");

  const [reload, setReload] = useState(0);


  useEffect(() => {

    const controller = new AbortController();

    setStatus("loading");
    setError("");

    api.history(controller.signal)

      .then((data) => {

        if (!Array.isArray(data)) {
          throw new Error(
            "Invalid history response."
          );
        }

        if (!controller.signal.aborted) {
          setRecords(data);
          setStatus("ready");
        }

      })

      .catch((err) => {

        if (!controller.signal.aborted) {
          setError(err.message);
          setStatus("error");
        }

      });

    return () => controller.abort();

  }, [refreshKey, reload]);


  function title(record) {

    const input = record.input_data || {};

    return (
      input.scenario ||
      (
        input.scenario_a && input.scenario_b
          ? input.scenario_a + " vs. " + input.scenario_b
          : label(record.run_type)
      )
    );
  }


  return (
    <Panel>

      <div className="section-header">

        <h2 className="panel-title">
          Saved analyses
        </h2>

        <button
          className="secondary"
          disabled={busy || status === "loading"}
          onClick={() => setReload((v) => v + 1)}
        >
          Refresh
        </button>

      </div>


      {status === "loading" && (
        <p role="status">
          Loading simulation history…
        </p>
      )}


      {status === "error" && (
        <p className="error" role="alert">
          {error}
        </p>
      )}


      {status === "ready" && !records.length && (
        <p>
          No saved simulations yet.
          Run a simulation or comparison to add one.
        </p>
      )}


      {status === "ready" && (
        <div className="history-list">

          {records.map((record) => (
            <button
              className="history-row"
              key={record.id}
              disabled={busy}
              onClick={() => onOpen(record.id)}
            >

              <div>

                <strong>{title(record)}</strong>

                <span>
                  {label(record.run_type)}
                  {" · "}
                  {new Date(
                    record.created_at
                  ).toLocaleString()}
                </span>

              </div>

              <span aria-hidden="true">↗</span>

            </button>
          ))}

        </div>
      )}

    </Panel>
  );
}


// ==================================================
// MAIN WHATIF AI APPLICATION
// ==================================================

export default function App() {

  const [mode, setMode] = useState("simulate");

  const [inputs, setInputs] = useState({
    simulate: {
      scenario: "",
    },

    compare: {
      scenario_a: "",
      scenario_b: "",
    },

    multi: {
      scenario: "",
    },

    evidence: {
      query: "",
      top_k: 3,
    },
  });

  const [results, setResults] = useState({});

  const [error, setError] = useState("");

  const [health, setHealth] = useState("checking");

  const [busy, setBusy] = useState(false);

  const [historyKey, setHistoryKey] = useState(0);

  const [opened, setOpened] = useState(null);

  const locked = useRef(false);

  const page = NAV.find((item) => item.id === mode);


  // ================================================
  // BACKEND HEALTH MONITORING
  // ================================================

  useEffect(() => {

    const controller = new AbortController();

    let inFlight = false;


    async function check() {

      if (inFlight) return;

      inFlight = true;

      try {

        const data = await api.health(
          controller.signal
        );

        if (!controller.signal.aborted) {

          setHealth(
            data.status === "running"
              ? "online"
              : "offline"
          );

        }

      } catch {

        if (!controller.signal.aborted) {
          setHealth("offline");
        }

      } finally {

        inFlight = false;

      }
    }


    check();

    const interval = setInterval(check, 30000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };

  }, []);


  // ================================================
  // DASHBOARD NAVIGATION
  // ================================================

  function navigate(next) {

    if (locked.current) return;

    setMode(next);
    setError("");
    setOpened(null);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });

  }


  // ================================================
  // INPUT STATE MANAGEMENT
  // ================================================

  function setValue(key, value) {

    setInputs((previous) => ({

      ...previous,

      [mode]: {
        ...previous[mode],
        [key]: value,
      },

    }));

  }


  // ================================================
  // API REQUEST HANDLING
  // ================================================

  async function submit(event) {

    event.preventDefault();

    if (locked.current) return;

    const value = inputs[mode];

    const first = (
      value.scenario ||
      value.scenario_a ||
      value.query ||
      ""
    ).trim();

    const second = (
      value.scenario_b || ""
    ).trim();


    setError("");


    // Validate empty inputs

    if (
      !first ||
      (mode === "compare" && !second)
    ) {

      setError(
        "Enter a scenario or query before continuing."
      );

      return;

    }


    // Prevent identical scenarios

    if (
      mode === "compare" &&
      first.toLowerCase() === second.toLowerCase()
    ) {

      setError("Enter two different scenarios.");

      return;

    }


    locked.current = true;

    setBusy(true);

    setResults((previous) => ({
      ...previous,
      [mode]: null,
    }));


    try {

      const data = await {

        simulate: () =>
          api.simulate(first),

        compare: () =>
          api.compare(first, second),

        multi: () =>
          api.multiAgent(first),

        evidence: () =>
          api.evidence(first, value.top_k),

      }[mode]();


      setResults((previous) => ({
        ...previous,
        [mode]: data,
      }));


      if (mode !== "evidence") {
        setHistoryKey((v) => v + 1);
      }

    } catch (err) {

      setError(err.message);

    } finally {

      locked.current = false;

      setBusy(false);

    }
  }


  // ================================================
  // OPEN SAVED SIMULATION
  // ================================================

  async function openHistory(id) {

    if (locked.current) return;

    locked.current = true;

    setBusy(true);
    setError("");
    setOpened(null);


    try {

      const record = await api.historyDetail(id);

      if (
        !runMode[record.run_type] ||
        !record.result_data
      ) {

        throw new Error(
          "Unsupported saved result."
        );

      }

      setOpened(record);

    } catch (err) {

      setError(err.message);

    } finally {

      locked.current = false;

      setBusy(false);

    }
  }


  // ================================================
  // MAIN DASHBOARD LAYOUT
  // ================================================

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <span
            className="brand-mark"
            aria-hidden="true"
          >
            ✧
          </span>

          <div>
            <strong>WhatIF AI</strong>
            <span>Alternative reality lab</span>
          </div>

        </div>


        <nav aria-label="Dashboard navigation">

          {NAV.map((item) => (
            <button
              key={item.id}

              className={
                "nav-link " +
                (mode === item.id ? "active" : "")
              }

              aria-current={
                mode === item.id ? "page" : undefined
              }

              disabled={busy && mode !== item.id}

              onClick={() => navigate(item.id)}
            >

              <span
                className="nav-icon"
                aria-hidden="true"
              >
                {item.icon}
              </span>

              <span>{item.name}</span>

            </button>
          ))}

        </nav>

      </aside>


      {/* MAIN CONTENT */}

      <main className="main">

        {/* TOP NAVIGATION BAR */}

        <header className="topbar">

          <span>{page.name}</span>

          <span
            role="status"
            className={"health " + health}
          >

            <i />

            {health === "online"
              ? "API online"
              : health === "offline"
                ? "API unavailable"
                : "Checking API"}

          </span>

        </header>


        {/* WORKSPACE */}

        <div className="workspace">

          <div className="page-title">
            <h1>{page.heading}.</h1>
            <p>{page.intro}</p>
          </div>


          {/* INPUT FORM */}

          {mode !== "history" && (
            <InputForm
              key={mode}
              mode={mode}
              values={inputs[mode]}
              setValue={setValue}
              busy={busy}
              onSubmit={submit}
            />
          )}


          {/* ERROR MESSAGE */}

          {error && (
            <div
              className="error"
              role="alert"
            >
              {error}
            </div>
          )}


          {/* LOADING INDICATOR */}

          {busy && (
            <div
              className="loading"
              role="status"
            >

              <span className="spinner" />

              <div>

                <strong>
                  {mode === "history"
                    ? "Opening saved analysis…"
                    : "Processing your request…"}
                </strong>

                <p>
                  {mode === "history"
                    ? "Retrieving the stored result."
                    : "This may take a few minutes. Keep the backend running and avoid submitting duplicate requests."}
                </p>

              </div>

            </div>
          )}


          {/* HISTORY AND RESULT DISPLAY */}

          {mode === "history" ? (

            <>

              <History
                onOpen={openHistory}
                busy={busy}
                refreshKey={historyKey}
              />


              {opened && (

                <>

                  <div className="section-header saved-heading">

                    <h2>Saved analysis</h2>

                    <button
                      className="secondary"
                      onClick={() => setOpened(null)}
                    >
                      Close result
                    </button>

                  </div>


                  <Results
                    key={opened.id}
                    mode={runMode[opened.run_type]}
                    data={opened.result_data}
                  />

                </>

              )}

            </>

          ) : results[mode] ? (

            <Results
              mode={mode}
              data={results[mode]}
            />

          ) : !busy && !error && (

            <div className="empty-state">

              <span aria-hidden="true">✧</span>

              <h2>
                {mode === "evidence"
                  ? "Discover relevant sources"
                  : "Your analysis will appear here"}
              </h2>

              <p>
                {mode === "evidence"
                  ? "Submit a research query to inspect retrieved documents."
                  : "Enter a hypothetical scenario above to begin."}
              </p>

            </div>

          )}

        </div>

      </main>

    </div>
  );
}