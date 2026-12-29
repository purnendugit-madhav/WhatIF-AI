
import React, { useState } from "react";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
  Position,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import "./CausalGraph.css";


const COLORS = {
  terracotta: "#AC583D",
  clay: "#D6A58B",
  paper: "#FAF7F0",
  sand: "#E7DFD2",
  ink: "#423B33",
};


// Clean node labels

function cleanText(value) {
  return value.trim().replace(/[.;]+$/, "");
}


function shortLabel(value) {
  return value.length > 110
    ? value.slice(0, 107) + "..."
    : value;
}


function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}


// Convert existing causal statements into graph chains

function parseRelationship(text) {

  if (typeof text !== "string" || !text.trim()) {
    return null;
  }

  // Explicit arrow-separated causal chains

  const parts = text
    .split(/\s*(?:→|->|⇒|=>)\s*/)
    .map(cleanText)
    .filter(Boolean);

  if (parts.length > 1) {

    return {
      parts,
      links: parts.slice(1).map(
        () => "Reported link"
      ),
    };

  }


  // Conservative parsing of common causal phrases

  const match = text.match(
    /^(.+?)\s+(leads? to|results? in|causes?|contributes? to|triggers?|drives?|increases?|reduces?|decreases?|accelerates?|shifts?|forces?|creates?|intensifies?|prompts?|produces?)\s+(.+)$/i
  );

  if (!match) {
    return null;
  }

  return {
    parts: [
      cleanText(match[1]),
      cleanText(match[3]),
    ],
    links: [match[2]],
  };

}


// Build graph nodes and edges

function buildGraph(claims) {

  const nodes = [];
  const edges = [];

  const nodeMap = new Map();

  let row = 0;


  claims.forEach((claim) => {

    if (!claim.parsed) return;

    const { parts, links } = claim.parsed;

    const chainIds = parts.map((part, column) => {

      const normalized = part.toLowerCase().trim();


      // Merge only exactly matching factors

      if (nodeMap.has(normalized)) {
        return nodeMap.get(normalized);
      }


      const id = `node-${nodes.length}`;

      nodeMap.set(normalized, id);


      nodes.push({

        id,

        position: {
          x: column * 350,
          y: row * 190,
        },

        sourcePosition: Position.Right,
        targetPosition: Position.Left,

        data: {
          label: shortLabel(part),
          fullText: part,
        },

        style: {
          width: 230,
          minHeight: 100,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          background: column === 0
            ? COLORS.sand
            : COLORS.paper,

          color: COLORS.ink,

          border: `1px solid ${COLORS.terracotta}`,
          borderRadius: 12,

          padding: 16,
          fontSize: 13,
          lineHeight: 1.5,
          fontWeight: 600,
          overflowWrap: "anywhere",
        },

      });

      return id;

    });


    // Connect consecutive causal factors

    for (let i = 0; i < chainIds.length - 1; i++) {

      if (chainIds[i] === chainIds[i + 1]) {
        continue;
      }

      edges.push({

        id: `edge-${claim.index}-${i}`,

        source: chainIds[i],
        target: chainIds[i + 1],

        type: "smoothstep",

        label: links[i],

        style: {
          stroke: COLORS.terracotta,
          strokeWidth: 2,
        },

        labelStyle: {
          fill: COLORS.ink,
          fontSize: 11,
          fontWeight: 600,
        },

        labelBgStyle: {
          fill: COLORS.paper,
          fillOpacity: 0.95,
        },

        labelBgPadding: [5, 3],

        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: COLORS.terracotta,
        },

        data: {
          statement: claim.text,
          relation: links[i],
        },

      });

    }

    row += 1;

  });


  return { nodes, edges };

}


// Main causal graph component

export default function CausalGraph({ reports }) {

  const agents = Object.keys(reports || {});

  const [selectedAgent, setSelectedAgent] =
    useState(agents[0] || "");

  const [selectedClaim, setSelectedClaim] =
    useState("all");

  const [inspection, setInspection] =
    useState(null);


  const activeAgent = agents.includes(selectedAgent)
    ? selectedAgent
    : agents[0];


  const rawRelationships =
    reports?.[activeAgent]?.causal_relationships;


  const relationships = (
    Array.isArray(rawRelationships)
      ? rawRelationships
      : []
  )
    .filter(
      (text) => typeof text === "string" && text.trim()
    )
    .map((text, index) => ({
      index,
      text,
      parsed: parseRelationship(text),
    }));


  const mappedCount = relationships.filter(
    (claim) => claim.parsed
  ).length;


  const visibleClaims = selectedClaim === "all"
    ? relationships
    : relationships.filter(
        (claim) =>
          String(claim.index) === selectedClaim
      );


  const { nodes, edges } = buildGraph(visibleClaims);


  function changeAgent(agent) {

    setSelectedAgent(agent);
    setSelectedClaim("all");
    setInspection(null);

  }


  function changeClaim(value) {

    setSelectedClaim(value);
    setInspection(null);

  }


  if (!agents.length) {
    return null;
  }


  return (

    <section className="panel cg-explorer">

      <h2 className="panel-title">
        Causal relationship graph
      </h2>

      <p className="cg-muted">
        Explore the possible cause-and-effect relationships
        identified by each specialist agent.
      </p>


      {/* Agent filters */}

      <div
        className="cg-agent-tabs"
        role="group"
        aria-label="Select graph agent"
      >

        {agents.map((agent) => (

          <button
            key={agent}
            type="button"
            className={
              "cg-agent-tab" +
              (activeAgent === agent ? " cg-selected" : "")
            }
            aria-pressed={activeAgent === agent}
            onClick={() => changeAgent(agent)}
          >

            {capitalize(agent)} agent

          </button>

        ))}

      </div>


      {/* Relationship selector */}

      <label className="cg-select-label">

        Relationship

        <select
          value={selectedClaim}
          onChange={(event) =>
            changeClaim(event.target.value)
          }
        >

          <option value="all">
            All mapped relationships
          </option>

          {relationships.map((claim) => (

            <option
              key={claim.index}
              value={String(claim.index)}
            >

              {shortLabel(claim.text)}

            </option>

          ))}

        </select>

      </label>


      {/* Graph summary */}

      <div className="cg-stat-grid">

        <article className="cg-stat">
          <span>Factors</span>
          <strong>{nodes.length}</strong>
        </article>

        <article className="cg-stat">
          <span>Connections</span>
          <strong>{edges.length}</strong>
        </article>

        <article className="cg-stat">
          <span>Mapped statements</span>
          <strong>
            {mappedCount}/{relationships.length}
          </strong>
        </article>

      </div>


      {/* Interactive graph canvas */}

      {nodes.length > 0 ? (

        <div className="cg-canvas">

          <ReactFlow

            key={JSON.stringify([
              activeAgent,
              selectedClaim,
              visibleClaims.map((claim) => claim.text),
            ])}

            defaultNodes={nodes}
            defaultEdges={edges}

            fitView
            minZoom={0.1}
            maxZoom={2}

            nodesDraggable
            nodesConnectable={false}

            deleteKeyCode={null}

            onNodeClick={(_, node) => {

              setInspection({
                title: "Selected factor",
                text: node.data.fullText,
              });

            }}

            onEdgeClick={(_, edge) => {

              setInspection({
                title:
                  "Relationship: " + edge.data.relation,
                text: edge.data.statement,
              });

            }}

            onPaneClick={() => setInspection(null)}

          >

            <Background
              color="#D6A58B"
              gap={20}
              size={1}
            />

            <Controls
              showInteractive={false}
            />

            <MiniMap
              nodeColor="#D6A58B"
              maskColor="rgba(231, 223, 210, 0.65)"
              pannable
              zoomable
            />

          </ReactFlow>

        </div>

      ) : (

        <div className="cg-empty">

          No clear causal links could be automatically
          extracted from the selected statement.

          Review the original statement below.

        </div>

      )}


      {/* Selected node or edge */}

      {inspection && (

        <article
          className="cg-inspector"
          aria-live="polite"
        >

          <h3>{inspection.title}</h3>

          <p>{inspection.text}</p>

          <button
            type="button"
            className="secondary"
            onClick={() => setInspection(null)}
          >
            Close details
          </button>

        </article>

      )}


      {/* Original causal statements */}

      <div className="cg-source-section">

        <h3>Original agent statements</h3>

        {relationships.map((claim) => (

          <button

            key={claim.index}

            type="button"

            className={
              "cg-source" +
              (
                selectedClaim === String(claim.index)
                  ? " cg-source-active"
                  : ""
              )
            }

            aria-pressed={
              selectedClaim === String(claim.index)
            }

            onClick={() =>
              changeClaim(String(claim.index))
            }

          >

            <span>{claim.text}</span>

            <small>
              {claim.parsed
                ? "View causal chain"
                : "Text only"}
            </small>

          </button>

        ))}

      </div>


      <p className="cg-note">
        Graphs are derived from AI-generated statements
        using automatic text parsing. Relationships are
        hypothetical and have not been independently
        validated.
      </p>

    </section>

  );

}
