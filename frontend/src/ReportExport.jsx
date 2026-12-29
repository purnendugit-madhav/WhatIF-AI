import React, { useState } from "react";

import { downloadReport } from "./reportGenerator.js";

import "./ReportExport.css";


// ==================================================
// PHASE 17 - PDF EXPORT COMPONENT
// ==================================================

export default function ReportExport({ mode, data }) {

  const [busy, setBusy] = useState(false);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");



  async function handleDownload() {

    if (busy) return;


    setBusy(true);

    setMessage("");

    setError("");


    try {

      await downloadReport(
        mode,
        data
      );


      setMessage(

        "PDF prepared. Check your Downloads folder."

      );

    } catch (err) {

      console.error(
        "PDF export failed:",
        err
      );


      setError(

        "Could not generate the PDF. Please try again."

      );

    } finally {

      setBusy(false);

    }

  }



  return (

    <section
      className="report-export"
      aria-busy={busy}
    >

      <div className="report-export-copy">

        <h2>
          Export report
        </h2>


        <p>

          Save this analysis as a formatted PDF
          without rerunning Gemini.

        </p>


        {message && (

          <p
            className="report-export-success"
            role="status"
          >

            {message}

          </p>

        )}


        {error && (

          <p
            className="report-export-error"
            role="alert"
          >

            {error}

          </p>

        )}

      </div>



      <button

        type="button"

        className="primary report-export-button"

        disabled={busy}

        onClick={handleDownload}

      >

        {busy

          ? "Preparing PDF…"

          : "Download PDF"

        }


        <span aria-hidden="true">
          ↓
        </span>

      </button>

    </section>

  );

}