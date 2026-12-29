// ==================================================
// WHATIF AI - PHASE 17
// PROFESSIONAL PDF REPORT ENGINE
// ==================================================


// Editorial Terracotta theme

const COLORS = {
    terracotta: "#AC583D",
    clay: "#D6A58B",
    paper: "#FAF7F0",
    sand: "#E7DFD2",
    ink: "#423B33",
    muted: "#70675E",
  };
  
  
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
  
  
  const REPORT_NAMES = {
    simulate: "Scenario simulation",
    compare: "Scenario comparison",
    multi: "Multi-agent analysis",
    evidence: "Research evidence",
  };
  
  
  // ==================================================
  // UTILITY FUNCTIONS
  // ==================================================
  
  function asText(value) {
  
    if (value === null || value === undefined) {
      return "";
    }
  
    if (typeof value === "string") {
      return value.trim();
    }
  
    if (typeof value === "object") {
      return JSON.stringify(value);
    }
  
    return String(value);
  
  }
  
  
  function label(key) {
  
    const value = String(key).replaceAll("_", " ");
  
    return (
      value.charAt(0).toUpperCase() +
      value.slice(1)
    );
  
  }
  
  
  function safeUrl(value) {
  
    try {
  
      const url = new URL(value);
  
      return ["http:", "https:"].includes(
        url.protocol
      )
        ? url.href
        : null;
  
    } catch {
  
      return null;
  
    }
  
  }
  
  
  // ==================================================
  // REUSABLE PDF CONTENT WRITER
  // ==================================================
  
  function createWriter(content) {
  
    // Section headings
  
    function heading(
      title,
      level = 1,
      newPage = false
    ) {
  
      content.push({
  
        text: title,
  
        style:
          level === 1
            ? "heading"
            : "subheading",
  
        headlineLevel: level,
  
        ...(newPage
          ? { pageBreak: "before" }
          : {}),
  
      });
  
    }
  
  
    // Body paragraphs
  
    function paragraph(value, style = "body") {
  
      const text = asText(value);
  
      if (text) {
  
        content.push({
          text,
          style,
        });
  
      }
  
    }
  
  
    // Labelled fields
  
    function field(name, value) {
  
      const text = asText(value);
  
      if (text) {
  
        content.push({
  
          text: [
            {
              text: name + ": ",
              bold: true,
            },
            text,
          ],
  
          style: "body",
  
        });
  
      }
  
    }
  
  
    // Structured sections
  
    function section(title, value, level = 1) {
  
      if (!asText(value)) return;
  
      heading(title, level);
  
      paragraph(value);
  
    }
  
  
    // Bullet point lists
  
    function list(title, items, level = 2) {
  
      const entries = Array.isArray(items)
  
        ? items.map(asText).filter(Boolean)
  
        : [];
  
  
      if (!entries.length) return;
  
  
      heading(title, level);
  
      content.push({
  
        ul: entries,
  
        style: "body",
  
        margin: [0, 0, 0, 8],
  
      });
  
    }
  
  
    // ==================================================
    // FIVE-DIMENSIONAL IMPACT ANALYSIS
    // ==================================================
  
    function impacts(
      values,
      title = "Impact assessment"
    ) {
  
      if (!values || typeof values !== "object") {
        return;
      }
  
      heading(title);
  
      DIMENSIONS.forEach((key) => {
  
        field(
          label(key),
          values[key]
        );
  
      });
  
    }
  
  
    // ==================================================
    // TIMELINE GENERATION
    // ==================================================
  
    function timeline(
      events,
      title = "Timeline",
      level = 1
    ) {
  
      if (
        !Array.isArray(events) ||
        !events.length
      ) {
        return;
      }
  
  
      heading(title, level);
  
  
      events.forEach((event) => {
  
        if (!event) return;
  
        field(
          event.time_period || "Period",
          event.event
        );
  
        field(
          "Consequence",
          event.consequence
        );
  
      });
  
    }
  
  
    // ==================================================
    // RAG RESEARCH REFERENCES
    // ==================================================
  
    function evidenceSources(evidence) {
  
      heading("Research sources");
  
  
      const items = Array.isArray(evidence)
        ? evidence
        : [];
  
  
      if (!items.length) {
  
        paragraph(
          "No research sources were returned."
        );
  
        return;
  
      }
  
  
      items.forEach((source, index) => {
  
        if (!source) return;
  
  
        heading(
  
          asText(
            source.id ||
            "Source " + (index + 1)
          )
  
          + " — " +
  
          asText(
            source.title || "Untitled source"
          ),
  
          2
  
        );
  
  
        field("Publisher", source.source);
  
        field("Year", source.year);
  
        field(
          "Retrieval method",
          source.retrieval_method
        );
  
  
        if (
  
          typeof source.relevance_score === "number"
  
          && Number.isFinite(source.relevance_score)
  
        ) {
  
          field(
  
            "Retrieval similarity",
  
            source.relevance_score.toFixed(4)
  
          );
  
        }
  
  
        paragraph(source.text);
  
  
        // Clickable research source
  
        const url = safeUrl(source.url);
  
        if (url) {
  
          content.push({
  
            text: "Open original source",
  
            link: url,
  
            color: COLORS.terracotta,
  
            decoration: "underline",
  
            margin: [0, 0, 0, 8],
  
          });
  
        }
  
      });
  
  
      paragraph(
  
        "Retrieval similarity is not a probability " +
  
        "or an independent verification of a claim.",
  
        "note"
  
      );
  
    }
  
  
    // ==================================================
    // COMPLETE SCENARIO SIMULATION REPORT
    // ==================================================
  
    function simulation(data) {
  
      if (!data) return;
  
  
      section(
        "Executive overview",
        data.overview
      );
  
  
      list(
        "Key assumptions",
        data.assumptions,
        1
      );
  
  
      impacts(data.impacts);
  
  
      list(
        "Short-term consequences",
        data.short_term_consequences,
        1
      );
  
  
      list(
        "Long-term consequences",
        data.long_term_consequences,
        1
      );
  
  
      timeline(
        data.timeline,
        "Shared timeline"
      );
  
  
      // Alternative branching futures
  
      const branches = data.branching_timelines;
  
  
      if (branches) {
  
        heading("Alternative futures");
  
  
        field(
          "Divergence point",
          branches.divergence_point
        );
  
  
        for (const key of BRANCHES) {
  
          const branch = branches[key];
  
          if (!branch) continue;
  
  
          heading(
            label(key) + " future",
            2
          );
  
  
          field("Title", branch.title);
  
          paragraph(branch.description);
  
          field("Trigger", branch.trigger);
  
  
          list(
            "Branch assumptions",
            branch.assumptions
          );
  
  
          timeline(
            branch.timeline,
            "Branch timeline",
            2
          );
  
  
          heading("Branch impacts", 2);
  
  
          DIMENSIONS.forEach((dimension) => {
  
            field(
  
              label(dimension),
  
              branch.impacts?.[dimension]
  
            );
  
          });
  
  
          field(
            "Final outcome",
            branch.final_outcome
          );
  
        }
  
      }
  
  
      // Outcome assessment
  
      heading("Outcome assessment");
  
  
      field("Best case", data.best_case);
  
      field("Worst case", data.worst_case);
  
  
      list(
        "Uncertainties",
        data.uncertainties
      );
  
  
      // Evidence used in the analysis
  
      if (Array.isArray(data.evidence_usage)) {
  
        heading("Evidence used");
  
  
        if (!data.evidence_usage.length) {
  
          paragraph(
            "No evidence usage was returned."
          );
  
        }
  
  
        data.evidence_usage.forEach((reference) => {
  
          if (reference) {
  
            field(
  
              reference.source_id || "Source",
  
              reference.claim
  
            );
  
          }
  
        });
  
      }
  
  
      list(
        "Evidence limitations",
        data.evidence_limitations,
        1
      );
  
  
      section(
        "Conclusion",
        data.conclusion
      );
  
    }
  
  
    // ==================================================
    // SCENARIO COMPARISON REPORT
    // ==================================================
  
    function comparison(data) {
  
      const result = data.comparison || {};
  
  
      field(
        "Scenario A",
        data.scenario_a?.scenario
      );
  
  
      field(
        "Scenario B",
        data.scenario_b?.scenario
      );
  
  
      section(
        "Comparison overview",
        result.overview
      );
  
  
      section(
        "Basis of comparison",
        result.comparison_basis
      );
  
  
      heading("Five-dimensional comparison");
  
  
      for (const dimension of DIMENSIONS) {
  
        const assessment = result[dimension];
  
        if (!assessment) continue;
  
  
        heading(
          label(dimension),
          2
        );
  
  
        field(
          "Scenario A",
          assessment.scenario_a
        );
  
  
        field(
          "Scenario B",
          assessment.scenario_b
        );
  
  
        field(
          "Key difference",
          assessment.key_difference
        );
  
      }
  
  
      list(
        "Similarities",
        result.similarities,
        1
      );
  
  
      list(
        "Key differences",
        result.key_differences,
        1
      );
  
  
      list(
        "Major risks",
        result.major_risks,
        1
      );
  
  
      list(
        "Uncertainties",
        result.uncertainties,
        1
      );
  
  
      section(
        "Comparative conclusion",
        result.conclusion
      );
  
  
      // Full individual scenario reports
  
      for (const [key, title] of [
  
        ["scenario_a", "Appendix A — Scenario A"],
  
        ["scenario_b", "Appendix B — Scenario B"],
  
      ]) {
  
        if (!data[key]) continue;
  
  
        heading(
          title,
          1,
          true
        );
  
  
        paragraph(
          data[key].scenario,
          "subtitle"
        );
  
  
        simulation(data[key]);
  
      }
  
    }
  
  
    // ==================================================
    // MULTI-AGENT REPORT GENERATION
    // ==================================================
  
    function multiAgent(data) {
  
      const reports = data.reports || {};
  
  
      heading("Specialist reports");
  
  
      if (!Object.keys(reports).length) {
  
        paragraph(
          "No specialist reports were returned."
        );
  
      }
  
  
      // Individual specialist agent findings
  
      for (
        const [key, report]
        of Object.entries(reports)
      ) {
  
        if (!report) continue;
  
  
        heading(
          label(key) + " agent",
          2
        );
  
  
        field(
          "Summary",
          report.summary
        );
  
  
        for (const fieldName of [
  
          "key_findings",
  
          "assumptions",
  
          "causal_relationships",
  
          "risks",
  
          "opportunities",
  
          "uncertainties",
  
        ]) {
  
          list(
  
            label(fieldName),
  
            report[fieldName]
  
          );
  
        }
  
      }
  
  
      // Critic agent report
  
      const critic = data.critique || {};
  
  
      heading("Critic review");
  
  
      paragraph(
        critic.overall_assessment
      );
  
  
      for (const name of [
  
        "contradictions",
  
        "unsupported_claims",
  
        "suggested_corrections",
  
        "unresolved_uncertainties",
  
      ]) {
  
        list(
          label(name),
          critic[name]
        );
  
      }
  
  
      // Final synthesized simulation
  
      if (data.simulation) {
  
        heading(
  
          "Final synthesized simulation",
  
          1,
  
          true
  
        );
  
  
        simulation(data.simulation);
  
      }
  
  
      // Retrieved research sources
  
      evidenceSources(data.evidence);
  
    }
  
  
    return {
  
      paragraph,
  
      simulation,
  
      comparison,
  
      multiAgent,
  
      evidenceSources,
  
    };
  
  }
  
  
  // ==================================================
  // PDF DOCUMENT DEFINITION
  // ==================================================
  
  export function buildReportDefinition(mode, data) {
  
    const reportName = REPORT_NAMES[mode];
  
  
    if (
  
      !reportName ||
  
      !data ||
  
      typeof data !== "object"
  
    ) {
  
      throw new Error(
  
        "No supported analysis is available to export."
  
      );
  
    }
  
  
    const subject =
  
      mode === "compare"
  
        ? "Comparative analysis of two hypothetical realities"
  
        : mode === "evidence"
  
          ? asText(data.query)
  
          : asText(data.scenario);
  
  
    // First page introduction
  
    const content = [
  
      {
  
        text: reportName,
  
        style: "title",
  
      },
  
      {
  
        text: subject || reportName,
  
        style: "subtitle",
  
      },
  
      {
  
        text:
  
          "Exported " +
  
          new Date().toLocaleString("en-IN", {
  
            dateStyle: "medium",
  
            timeStyle: "short",
  
          }),
  
        style: "small",
  
      },
  
      {
  
        canvas: [
  
          {
  
            type: "rect",
  
            x: 0,
  
            y: 0,
  
            w: 48,
  
            h: 4,
  
            color: COLORS.terracotta,
  
          },
  
        ],
  
        margin: [0, 12, 0, 16],
  
      },
  
      {
  
        text:
  
          mode === "evidence"
  
            ? "Retrieved source excerpts; relevance scores describe semantic similarity."
  
            : "AI-generated hypothetical analysis. Outcomes depend on assumptions and available evidence; they are not validated forecasts.",
  
        style: "note",
  
        margin: [0, 0, 0, 14],
  
      },
  
    ];
  
  
    // Generate appropriate report
  
    const writer = createWriter(content);
  
  
    if (mode === "simulate") {
  
      writer.simulation(data);
  
    }
  
  
    if (mode === "compare") {
  
      writer.comparison(data);
  
    }
  
  
    if (mode === "multi") {
  
      writer.multiAgent(data);
  
    }
  
  
    if (mode === "evidence") {
  
      writer.evidenceSources(data.evidence);
  
    }
  
  
    // ==================================================
    // PDF LAYOUT AND TERRACOTTA STYLING
    // ==================================================
  
    return {
  
      info: {
  
        title: "WhatIF AI — " + reportName,
  
        author: "WhatIF AI",
  
        subject: reportName,
  
      },
  
  
      pageSize: "A4",
  
  
      pageMargins: [
        44,
        72,
        44,
        58
      ],
  
  
      // Ivory background on every page
  
      background: (page, size) => ({
  
        canvas: [
  
          {
  
            type: "rect",
  
            x: 0,
  
            y: 0,
  
            w: size.width,
  
            h: size.height,
  
            color: COLORS.paper,
  
          },
  
        ],
  
      }),
  
  
      // Professional page header
  
      header: {
  
        margin: [44, 24, 44, 0],
  
        stack: [
  
          {
  
            columns: [
  
              {
  
                text: "WhatIF AI",
  
                bold: true,
  
                fontSize: 15,
  
                color: COLORS.terracotta,
  
              },
  
              {
  
                text: "Alternative reality lab",
  
                fontSize: 9,
  
                color: COLORS.muted,
  
                alignment: "right",
  
                margin: [0, 4, 0, 0],
  
              },
  
            ],
  
          },
  
          {
  
            canvas: [
  
              {
  
                type: "line",
  
                x1: 0,
  
                y1: 0,
  
                x2: 507,
  
                y2: 0,
  
                lineWidth: 0.8,
  
                lineColor: COLORS.sand,
  
              },
  
            ],
  
            margin: [0, 9, 0, 0],
  
          },
  
        ],
  
      },
  
  
      // Automatic page numbers
  
      footer: (page, total) => ({
  
        margin: [44, 12, 44, 0],
  
        columns: [
  
          {
  
            text: "WhatIF AI  /  " + reportName,
  
            fontSize: 8,
  
            color: COLORS.muted,
  
          },
  
          {
  
            text: "Page " + page + " of " + total,
  
            fontSize: 8,
  
            color: COLORS.muted,
  
            alignment: "right",
  
          },
  
        ],
  
      }),
  
  
      // Avoid leaving headings alone at page bottom
  
      pageBreakBefore: (node, nodes) =>
  
        Boolean(
  
          node.headlineLevel &&
  
          nodes.getFollowingNodesOnPage().length === 0
  
        ),
  
  
      defaultStyle: {
  
        font: "Roboto",
  
        fontSize: 10.5,
  
        color: COLORS.ink,
  
        lineHeight: 1.35,
  
      },
  
  
      styles: {
  
        title: {
  
          fontSize: 30,
  
          bold: true,
  
          color: COLORS.terracotta,
  
          margin: [0, 0, 0, 10],
  
        },
  
        subtitle: {
  
          fontSize: 14,
  
          bold: true,
  
          color: COLORS.ink,
  
          margin: [0, 0, 0, 8],
  
        },
  
        heading: {
  
          fontSize: 17,
  
          bold: true,
  
          color: COLORS.terracotta,
  
          margin: [0, 15, 0, 7],
  
        },
  
        subheading: {
  
          fontSize: 12,
  
          bold: true,
  
          color: COLORS.ink,
  
          margin: [0, 10, 0, 5],
  
        },
  
        body: {
  
          margin: [0, 0, 0, 6],
  
        },
  
        small: {
  
          fontSize: 9,
  
          color: COLORS.muted,
  
          margin: [0, 0, 0, 5],
  
        },
  
        note: {
  
          fontSize: 9,
  
          italics: true,
  
          color: COLORS.muted,
  
          margin: [0, 5, 0, 8],
  
        },
  
      },
  
  
      content,
  
    };
  
  }
  
  
  // ==================================================
  // DIRECT PDF DOWNLOAD
  // ==================================================
  
  export async function downloadReport(mode, data) {
  
    const definition = buildReportDefinition(
  
      mode,
  
      data
  
    );
  
  
    // Load PDF library only when required
  
    const [
  
      { default: pdfMake },
  
      { default: pdfFonts },
  
    ] = await Promise.all([
  
      import("pdfmake/build/pdfmake.js"),
  
      import("pdfmake/build/vfs_fonts.js"),
  
    ]);
  
  
    pdfMake.addVirtualFileSystem(pdfFonts);
  
  
    // Create actual PDF file
  
    const blob = await pdfMake
  
      .createPdf(definition)
  
      .getBlob();
  
  
    // Generate file name
  
    const filename =
  
      "whatif-" +
  
      mode +
  
      "-" +
  
      new Date().toISOString().slice(0, 10) +
  
      ".pdf";
  
  
    // Trigger browser download
  
    const url = URL.createObjectURL(blob);
  
    const link = document.createElement("a");
  
  
    link.href = url;
  
    link.download = filename;
  
  
    document.body.appendChild(link);
  
  
    try {
  
      link.click();
  
    } finally {
  
      link.remove();
  
  
      setTimeout(
  
        () => URL.revokeObjectURL(url),
  
        30000
  
      );
  
    }
  
  }