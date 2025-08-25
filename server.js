const express = require("express");
const odbc = require("odbc");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// DSN defined in Windows ODBC Manager
const DSN = "DSN=1CCHGLDB";

// In-memory cache
let latestRevenue = { totalRevenue: 0, lastUpdated: null };

/* -----------------------------
   Helper: query revenue from DB
   - Handles stray spaces/casing in [Act Type]
   - Flips sign so credits show positive
------------------------------*/
async function queryTotalRevenue({ start, end } = {}) {
  const connection = await odbc.connect(DSN);

  // NOTE: Using UCASE(TRIM([Act Type]))='REVENUE' to be resilient
  // If your Access driver supports LCASE instead of UCASE, swap accordingly.
  let sql = `
    SELECT -SUM(glj_amt) AS TotalRevenue
    FROM GLDET
    WHERE UCASE(TRIM([Act Type])) = 'REVENUE'
  `;

  if (start && end) {
    sql += ` AND ME BETWEEN '${start}' AND '${end}'`;
  }

  const rows = await connection.query(sql);
  await connection.close();

  // When SUM finds no rows, some drivers return null; coerce to 0
  const total = Number(rows[0]?.TotalRevenue ?? 0);
  return total;
}

/* ------------------------------------
   Admin refresh (manual cache update)
   Optional: ?start=YYYY-MM-DD&end=YYYY-MM-DD
-------------------------------------*/
app.get("/api/admin/refresh-revenue", async (req, res) => {
  try {
    const { start, end } = req.query;
    const total = await queryTotalRevenue({ start, end });

    latestRevenue = {
      totalRevenue: total,
      lastUpdated: new Date().toISOString(),
    };

    console.log("Revenue refreshed:", latestRevenue);
    res.json({ success: true, ...latestRevenue });
  } catch (err) {
    console.error("ODBC error (manual refresh):", err);
    res.status(500).json({ error: "Database refresh failed" });
  }
});

/* ------------------------------------
   Public: return last cached total
   Fallback: if cache is empty, query once
-------------------------------------*/
app.get("/api/total-revenue", async (req, res) => {
  try {
    // If we have never refreshed, do it now as a fallback
    if (!latestRevenue.lastUpdated) {
      const total = await queryTotalRevenue();
      latestRevenue = {
        totalRevenue: total,
        lastUpdated: new Date().toISOString(),
      };
      console.log("Revenue auto-fetched on first request:", latestRevenue);
    }
    res.json(latestRevenue);
  } catch (err) {
    console.error("ODBC error (/api/total-revenue):", err);
    res.status(500).json({ error: "Database query failed" });
  }
});

/* -----------------------------
   Auto-refresh on server startup
------------------------------*/
async function initialRefresh() {
  try {
    const total = await queryTotalRevenue();
    latestRevenue = {
      totalRevenue: total,
      lastUpdated: new Date().toISOString(),
    };
    console.log("Initial revenue cached on startup:", latestRevenue);
  } catch (err) {
    console.error("Initial refresh failed (will fallback on request):", err.message);
  }
}
initialRefresh();

// Serve static frontend (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`App & API running at http://localhost:${PORT}`);
});
