
import React, { useState } from "react";
import "./AnalyticsDashboard.css";


const DIMENSIONS = [
  "economic",
  "social",
  "technological",
  "environmental",
  "political",
];


const BRANCHES = [
  "optimistic",
  "moderate",
  "pessimistic",
];


function label(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}


function safeList(value) {
  return Array.isArray(value)
    ? value.filter(
        (item) => typeof item === "string" && item.trim()
      )
    : [];
}


function displayText(value) {
  return typeof value === "string" && value.trim()
    ? value
    : "Not available";
}


// ==================================================
// REUSABLE COMPONENTS
// ==================================================

function DimensionFilter({ selected, onChange }) {

  return (

    <div
      className="an-filters"
      role="group"
      aria-label="Filter impact dimensions"
    >

      {["all", ...DIMENSIONS].map((dimension) => (

        <button
          key={dimension}
          type="button"
          className={
            "an-filter" +
            (selected === dimension ? " an-active" : "")
          }
          aria-pressed={selected === dimension}
          onClick={() => onChange(dimension)}
        >

          {dimension === "all"
            ? "All dimensions"
            : label(dimension)}

        </button>

      ))}

    </div>

  );

}


function TextList({ items }) {

  const values = safeList(items);

  if (!values.length) {

    return (
      <p className="an-muted">
        No information reported.
      </p>
    );

  }

  return (

    <ul className="an-list">

      {values.map((item, index) => (
        <li key={index}>{item}</li>
      ))}

    </ul>

  );

}


function ImpactTable({
  columns,
  rows,
}) {

  return (

    <div className="an-table-scroll">

      <table className="an-table">

        <thead>

          <tr>

            <th scope="col">Dimension</th>

            {columns.map((column) => (

              <th
                scope="col"
                key={column}
              >
                {column}
              </th>

            ))}

          </tr>

        </thead>


        <tbody>

          {rows.map((row) => (

            <tr key={row.dimension}>

              <th scope="row">
                {label(row.dimension)}
              </th>

              {row.cells.map((cell, index) => (

                <td key={index}>
                  {displayText(cell)}
                </td>

              ))}

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}


// ==================================================
// SINGLE SCENARIO ANALYTICS
// ==================================================

export function SimulationAnalytics({ data }) {

  const [dimension, setDimension] = useState("all");

  if (!data) return null;


  const branches = data.branching_timelines || {};

  const availableBranches = BRANCHES.filter(
    (key) => branches[key]
  );


  const visibleDimensions =
    dimension === "all"
      ? DIMENSIONS
      : [dimension];


  const rows = visibleDimensions.map((key) => ({

    dimension: key,

    cells: availableBranches.map(
      (branch) => branches[branch]?.impacts?.[key]
    ),

  }));


  return (

    <section className="panel an-panel">

      <h2 className="panel-title">
        Advanced scenario analytics
      </h2>

      <p className="an-muted">
        Compare alternative outcomes, assumptions
        and possible impacts.
      </p>


      {/* Overview statistics */}

      <div className="an-stat-grid">

        <article className="an-stat">

          <span>Alternative futures</span>

          <strong>
            {availableBranches.length}
          </strong>

        </article>


        <article className="an-stat">

          <span>Reported assumptions</span>

          <strong>
            {safeList(data.assumptions).length}
          </strong>

        </article>


        <article className="an-stat">

          <span>Reported uncertainties</span>

          <strong>
            {safeList(data.uncertainties).length}
          </strong>

        </article>

      </div>


      {/* Alternative future comparison */}

      {availableBranches.length > 0 && (

        <div className="an-section">

          <h3>Alternative futures</h3>

          <div className="an-branch-grid">

            {availableBranches.map((key) => {

              const branch = branches[key];

              return (

                <article
                  key={key}
                  className="an-branch-card"
                >

                  <span className="an-kicker">
                    {label(key)} future
                  </span>

                  <h3>{branch.title}</h3>

                  <p>
                    {displayText(branch.final_outcome)}
                  </p>

                  <div className="an-branch-meta">

                    <span>
                      {Array.isArray(branch.timeline)
                        ? branch.timeline.length
                        : 0} timeline events
                    </span>

                    <span>
                      {safeList(branch.assumptions).length}
                      {" "}assumptions
                    </span>

                  </div>

                  <details>

                    <summary>
                      Inspect assumptions and trigger
                    </summary>

                    <h4>Trigger</h4>

                    <p>
                      {displayText(branch.trigger)}
                    </p>

                    <h4>Assumptions</h4>

                    <TextList
                      items={branch.assumptions}
                    />

                  </details>

                </article>

              );

            })}

          </div>


          <h3>Branch impact matrix</h3>


          <DimensionFilter

            selected={dimension}

            onChange={setDimension}

          />


          <ImpactTable

            columns={availableBranches.map(label)}

            rows={rows}

          />

        </div>

      )}


      {/* Best and worst cases */}

      <div className="an-section">

        <h3>Outcome comparison</h3>

        <div className="an-two-column">

          <article className="an-outcome">

            <span className="an-kicker">
              Best case
            </span>

            <p>
              {displayText(data.best_case)}
            </p>

          </article>


          <article className="an-outcome an-worst">

            <span className="an-kicker">
              Worst case
            </span>

            <p>
              {displayText(data.worst_case)}
            </p>

          </article>

        </div>

      </div>


      {/* Structured uncertainty assessment */}

      <div className="an-section">

        <h3>Uncertainty analysis</h3>

        <div className="an-two-column">

          <article className="an-information">

            <h4>Key assumptions</h4>

            <TextList items={data.assumptions} />

          </article>


          <article className="an-information">

            <h4>
              Unresolved uncertainties
            </h4>

            <TextList items={data.uncertainties} />

          </article>

        </div>

      </div>


      {/* Research limitations */}

      {safeList(data.evidence_limitations).length > 0 && (

        <div className="an-information">

          <h4>Evidence limitations</h4>

          <TextList items={data.evidence_limitations} />

        </div>

      )}


      {/* Conclusion */}

      <div className="an-conclusion">

        <h3>Conclusion</h3>

        <p>{displayText(data.conclusion)}</p>

      </div>


      <p className="an-note">

        These are qualitative AI-generated scenarios.
        Counts describe the report contents, not
        probabilities, confidence or risk severity.

      </p>

    </section>

  );

}


// ==================================================
// USER-CONTROLLED SCENARIO COMPARISON ANALYTICS
// ==================================================

export function ComparisonAnalytics({ data }) {

  const [dimension, setDimension] = useState("all");

  const [ratings, setRatings] = useState({});


  const result = data?.comparison || {};


  const availableDimensions = DIMENSIONS.filter(
    (key) => result[key]
  );


  const visibleDimensions =
    dimension === "all"
      ? availableDimensions
      : availableDimensions.filter(
          (key) => key === dimension
        );


  function getRating(key) {

    return ratings[key] || {

      weight: 3,

      choice: "",

    };

  }


  function updateRating(key, field, value) {

    setRatings((previous) => ({

      ...previous,

      [key]: {

        ...(previous[key] || {
          weight: 3,
          choice: "",
        }),

        [field]: value,

      },

    }));

  }


  const scores = availableDimensions.reduce(

    (total, key) => {

      const rating = getRating(key);

      total.maximum += rating.weight;

      if (rating.choice) {
        total.reviewed += 1;
      }

      if (rating.choice === "A") {
        total.A += rating.weight;
      }

      if (rating.choice === "B") {
        total.B += rating.weight;
      }

      return total;

    },

    {
      A: 0,
      B: 0,
      maximum: 0,
      reviewed: 0,
    }

  );


  const weightedTotal = scores.A + scores.B;


  const outcome = weightedTotal === 0

    ? "Select your preferences to begin"

    : scores.A === scores.B

      ? "Both scenarios have equal preference points"

      : scores.A > scores.B

        ? "Your current preferences favor Scenario A"

        : "Your current preferences favor Scenario B";


  const rows = visibleDimensions.map((key) => ({

    dimension: key,

    cells: [

      result[key]?.scenario_a,

      result[key]?.scenario_b,

      result[key]?.key_difference,

    ],

  }));


  return (

    <section className="panel an-panel">

      <h2 className="panel-title">
        Scenario comparison analytics
      </h2>


      {/* Scenario names */}

      <div className="an-two-column">

        <article className="an-information">

          <span className="an-kicker">
            Scenario A
          </span>

          <h3>
            {data?.scenario_a?.scenario || "Scenario A"}
          </h3>

        </article>


        <article className="an-information">

          <span className="an-kicker">
            Scenario B
          </span>

          <h3>
            {data?.scenario_b?.scenario || "Scenario B"}
          </h3>

        </article>

      </div>


      {/* Comparison matrix */}

      <div className="an-section">

        <h3>Comparative impact matrix</h3>

        <DimensionFilter

          selected={dimension}

          onChange={setDimension}

        />

        <ImpactTable

          columns={[
            "Scenario A",
            "Scenario B",
            "Key difference",
          ]}

          rows={rows}

        />

      </div>


      {/* Weighted preference analysis */}

      <div className="an-section">

        <div className="an-section-heading">

          <h3>Weighted trade-off assessment</h3>

          <button

            type="button"

            className="secondary"

            onClick={() => setRatings({})}

          >
            Reset preferences
          </button>

        </div>


        <p className="an-muted">

          Choose which scenario you prefer for each
          dimension and assign a priority from 1 to 5.
          Points reflect your preferences, not
          AI-generated predictions.

        </p>


        {/* Weighted visualization */}

        <div className="an-score-grid">

          {["A", "B"].map((key) => (

            <article
              key={key}
              className="an-score-card"
            >

              <span className="an-kicker">
                Scenario {key}
              </span>


              <div className="an-score-number">

                <strong>{scores[key]}</strong>

                <span>
                  / {scores.maximum} points
                </span>

              </div>


              <progress

                className={
                  "an-progress an-progress-" +
                  key.toLowerCase()
                }

                value={scores[key]}

                max={Math.max(scores.maximum, 1)}

                aria-label={
                  "Scenario " + key + " preference points"
                }

              />

            </article>

          ))}

        </div>


        {/* Individual assessment rows */}

        <div className="an-rating-list">

          {availableDimensions.map((key) => {

            const rating = getRating(key);

            return (

              <article

                className="an-rating-card"

                key={key}

              >

                <h4>{label(key)}</h4>


                <div className="an-rating-controls">

                  <label>

                    <span>Priority</span>

                    <select

                      value={rating.weight}

                      onChange={(event) =>

                        updateRating(

                          key,

                          "weight",

                          Number(event.target.value)

                        )

                      }

                    >

                      {[1, 2, 3, 4, 5].map((value) => (

                        <option

                          key={value}

                          value={value}

                        >

                          {value}

                          {value === 1
                            ? " — Low"
                            : value === 5
                              ? " — High"
                              : ""}

                        </option>

                      ))}

                    </select>

                  </label>


                  <label>

                    <span>Preferred scenario</span>

                    <select

                      value={rating.choice}

                      onChange={(event) =>

                        updateRating(

                          key,

                          "choice",

                          event.target.value

                        )

                      }

                    >

                      <option value="">
                        Not assessed
                      </option>

                      <option value="A">
                        Scenario A
                      </option>

                      <option value="B">
                        Scenario B
                      </option>

                      <option value="tie">
                        Equal preference
                      </option>

                    </select>

                  </label>

                </div>

              </article>

            );

          })}

        </div>


        {/* User assessment result */}

        <div className="an-conclusion" aria-live="polite">

          <h3>{outcome}</h3>

          <p>

            {scores.reviewed} of{" "}
            {availableDimensions.length} dimensions assessed.

          </p>

          <p className="an-muted">

            Equal preferences and unassessed dimensions
            do not contribute points to either scenario.

          </p>

        </div>

      </div>


      {/* Uncertainties across the scenarios */}

      <div className="an-section">

        <h3>Uncertainty comparison</h3>

        <div className="an-two-column">

          <article className="an-information">

            <h4>Scenario A</h4>

            <TextList

              items={data?.scenario_a?.uncertainties}

            />

          </article>


          <article className="an-information">

            <h4>Scenario B</h4>

            <TextList

              items={data?.scenario_b?.uncertainties}

            />

          </article>

        </div>

      </div>


      <p className="an-note">

        Preference scoring is an interactive decision-support
        exercise. It does not measure scientific likelihood,
        forecast accuracy or objective scenario quality.
        Scores are not saved to the database.

      </p>

    </section>

  );

}
