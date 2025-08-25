const express = require("express");
const odbc = require("odbc");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// DSN defined in Windows ODBC Manager
const DSN = "DSN=1CCHGLDB";

// In-memory caches
let latestRevenue  = { totalRevenue: 0,  lastUpdated: null };
let latestExpenses = { totalExpenses: 0, lastUpdated: null };

/* -----------------------------
   Helpers: query from Access DB
------------------------------*/
async function queryTotalRevenue({ start, end } = {}) {
  const connection = await odbc.connect(DSN);
  let sql = `
    SELECT -SUM(glj_amt) AS TotalRevenue
    FROM GLDET
    WHERE UCASE(TRIM([Act Type])) = 'REVENUE'
  `;
  if (start && end) sql += ` AND ME BETWEEN '${start}' AND '${end}'`;

  const rows = await connection.query(sql);
  await connection.close();
  return Number(rows[0]?.TotalRevenue ?? 0);
}

async function queryTotalExpenses({ start, end } = {}) {
  const connection = await odbc.connect(DSN);
  let sql = `
    SELECT SUM(glj_amt) AS TotalExpenses
    FROM GLDET
    WHERE UCASE(TRIM([Act Type])) LIKE '%EXPENSE%'
  `;
  if (start && end) sql += ` AND ME BETWEEN '${start}' AND '${end}'`;

  const rows = await connection.query(sql);
  await connection.close();

  console.log("Raw expense sum query result:", rows);
  return Number(rows[0]?.TotalExpenses ?? 0);
}

/* -----------------------------
   Debug helper: print Act Types
------------------------------*/
async function debugActTypes() {
  try {
    const connection = await odbc.connect(DSN);
    const rows = await connection.query(`SELECT DISTINCT [Act Type] FROM GLDET`);
    await connection.close();
    console.log("Distinct Act Types in GLDET:", rows);
  } catch (err) {
    console.error("Debug query failed:", err);
  }
}

/* ------------------------------------
   Admin refresh endpoints (manual)
-------------------------------------*/
app.get("/api/admin/refresh-revenue", async (req, res) => {
  try {
    const total = await queryTotalRevenue(req.query);
    latestRevenue = { totalRevenue: total, lastUpdated: new Date().toISOString() };
    console.log("Revenue refreshed:", latestRevenue);
    res.json({ success: true, ...latestRevenue });
  } catch (err) {
    console.error("ODBC error (refresh-revenue):", err);
    res.status(500).json({ error: "Database refresh failed" });
  }
});

app.get("/api/admin/refresh-expenses", async (req, res) => {
  try {
    const total = await queryTotalExpenses(req.query);
    latestExpenses = { totalExpenses: total, lastUpdated: new Date().toISOString() };
    console.log("Expenses refreshed:", latestExpenses);
    res.json({ success: true, ...latestExpenses });
  } catch (err) {
    console.error("ODBC error (refresh-expenses):", err);
    res.status(500).json({ error: "Database refresh failed" });
  }
});

/* ------------------------------------
   Public endpoints
-------------------------------------*/
app.get("/api/total-revenue", async (req, res) => {
  try {
    if (!latestRevenue.lastUpdated) {
      const total = await queryTotalRevenue();
      latestRevenue = { totalRevenue: total, lastUpdated: new Date().toISOString() };
    }
    res.json(latestRevenue);
  } catch (err) {
    console.error("ODBC error (/api/total-revenue):", err);
    res.status(500).json({ error: "Database query failed" });
  }
});

app.get("/api/total-expenses", async (req, res) => {
  try {
    if (!latestExpenses.lastUpdated) {
      const total = await queryTotalExpenses();
      latestExpenses = { totalExpenses: total, lastUpdated: new Date().toISOString() };
    }
    res.json(latestExpenses);
  } catch (err) {
    console.error("ODBC error (/api/total-expenses):", err);
    res.status(500).json({ error: "Database query failed" });
  }
});

/* -----------------------------
   Auto-refresh on server startup
------------------------------*/
async function initialRefresh() {
  try {
    const [rev, exp] = await Promise.all([
      queryTotalRevenue(),
      queryTotalExpenses(),
    ]);
    latestRevenue  = { totalRevenue: rev,  lastUpdated: new Date().toISOString() };
    latestExpenses = { totalExpenses: exp, lastUpdated: new Date().toISOString() };
    console.log("Initial cached totals:", { latestRevenue, latestExpenses });
  } catch (err) {
    console.error("Initial refresh failed (will fallback on request):", err.message);
  }
}
initialRefresh();
debugActTypes();

// Serve static frontend (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`App & API running at http://localhost:${PORT}`);
});
