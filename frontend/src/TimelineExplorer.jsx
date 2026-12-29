
import React, { useState } from "react";
import "./TimelineExplorer.css";


const BRANCH_NAMES = {
  optimistic: "Optimistic",
  moderate: "Moderate",
  pessimistic: "Pessimistic",
};


const DIMENSIONS = [
  "economic",
  "social",
  "technological",
  "environmental",
  "political",
];


function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}


// Interactive chronological event navigator

function EventTrack({ events }) {

  const [selected, setSelected] = useState(0);

  if (!Array.isArray(events) || !events.length) {
    return <p className="tx-muted">No timeline events available.</p>;
  }

  const active = Math.min(selected, events.length - 1);

  const event = events[active];

  return (

    <div className="tx-event-explorer">

      <div
        className="tx-event-track"
        role="group"
        aria-label="Timeline milestones"
      >

        {events.map((item, index) => (

          <button
            key={index}
            type="button"
            className={
              "tx-event-step" +
              (index === active ? " tx-active" : "")
            }
            aria-pressed={index === active}
            onClick={() => setSelected(index)}
          >

            <span className="tx-event-dot" />

            <span className="tx-event-period">
              {item.time_period}
            </span>

            <span className="tx-event-name">
              {item.event}
            </span>

          </button>

        ))}

      </div>


      <article
        className="tx-event-detail"
        aria-live="polite"
      >

        <span className="tx-kicker">
          {event.time_period}
        </span>

        <h3>{event.event}</h3>

        <h4>Consequence</h4>

        <p>{event.consequence}</p>


        <div className="tx-event-navigation">

          <button
            type="button"
            className="tx-nav-button"
            disabled={active === 0}
            onClick={() => setSelected(active - 1)}
          >
            ← Previous
          </button>


          <span className="tx-muted">
            Event {active + 1} of {events.length}
          </span>


          <button
            type="button"
            className="tx-nav-button"
            disabled={active === events.length - 1}
            onClick={() => setSelected(active + 1)}
          >
            Next →
          </button>

        </div>

      </article>

    </div>

  );

}


// Branch impact grid

function BranchImpacts({ impacts }) {

  if (!impacts) return null;

  return (

    <div className="tx-impact-grid">

      {DIMENSIONS.filter(
        (dimension) => impacts[dimension]
      ).map((dimension) => (

        <article
          key={dimension}
          className="tx-impact-card"
        >

          <h4>{capitalize(dimension)}</h4>

          <p>{impacts[dimension]}</p>

        </article>

      ))}

    </div>

  );

}


// Main interactive timeline component

export default function TimelineExplorer({
  events,
  branches,
}) {

  const [selectedBranch, setSelectedBranch] =
    useState("moderate");


  const options = Object.keys(BRANCH_NAMES).filter(
    (key) => branches?.[key]
  );


  const activeBranch = options.includes(selectedBranch)
    ? selectedBranch
    : options[0];


  const branch = branches?.[activeBranch];


  return (

    <section className="panel tx-explorer">

      <h2 className="panel-title">
        Interactive timeline explorer
      </h2>

      <p className="tx-muted">
        Explore hypothetical developments and their
        possible consequences across alternative futures.
      </p>


      {/* Common initial timeline */}

      <div className="tx-section">

        <h3>Shared timeline</h3>

        <EventTrack events={events} />

      </div>


      {branch && (

        <>

          {/* Divergence point */}

          <div className="tx-divergence">

            <span className="tx-kicker">
              Divergence point
            </span>

            <p>{branches.divergence_point}</p>

          </div>


          {/* Visual branch connectors */}

          <div
            className="tx-trunk"
            aria-hidden="true"
          />


          {/* Branch selection */}

          <div
            className={
              "tx-branch-grid" +
              (options.length === 3 ? " tx-three" : "")
            }
            role="group"
            aria-label="Choose alternative future"
          >

            {options.map((key) => (

              <button
                key={key}
                type="button"
                className={
                  "tx-branch-card" +
                  (key === activeBranch
                    ? " tx-selected"
                    : "")
                }
                aria-pressed={key === activeBranch}
                onClick={() => setSelectedBranch(key)}
              >

                <span className="tx-branch-label">
                  {BRANCH_NAMES[key]}
                </span>

                <strong>{branches[key].title}</strong>

                <span className="tx-branch-action">
                  {key === activeBranch
                    ? "Selected"
                    : "Explore timeline →"}
                </span>

              </button>

            ))}

          </div>


          {/* Selected branch information */}

          <div className="tx-branch-content">

            <span className="tx-kicker">
              {BRANCH_NAMES[activeBranch]} future
            </span>

            <h3 className="tx-branch-title">
              {branch.title}
            </h3>

            <p>{branch.description}</p>


            {/* Branch trigger */}

            {branch.trigger && (

              <div className="tx-trigger">

                <h4>Trigger</h4>

                <p>{branch.trigger}</p>

              </div>

            )}


            {/* Branch assumptions */}

            {branch.assumptions?.length > 0 && (

              <details className="tx-assumptions">

                <summary>View branch assumptions</summary>

                <ul>

                  {branch.assumptions.map(
                    (assumption, index) => (
                      <li key={index}>{assumption}</li>
                    )
                  )}

                </ul>

              </details>

            )}


            {/* Alternative timeline */}

            <div className="tx-section">

              <h3>Timeline milestones</h3>

              <EventTrack
                key={activeBranch}
                events={branch.timeline}
              />

            </div>


            {/* Branch-specific impacts */}

            <div className="tx-section">

              <h3>Future impact analysis</h3>

              <BranchImpacts impacts={branch.impacts} />

            </div>


            {/* Final outcome */}

            <div className="tx-outcome">

              <h3>Final outcome</h3>

              <p>{branch.final_outcome}</p>

            </div>

          </div>

        </>

      )}


      <p className="tx-note">
        These timelines represent hypothetical scenarios,
        not confirmed predictions or measured probabilities.
      </p>

    </section>

  );

}
