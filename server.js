const express = require("express");
const odbc = require("odbc");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// DSN defined in Windows ODBC Manager
const DSN = "DSN=1CCHGLDB";

// In-memory cache populated by admin refresh
let latestRevenue = { totalRevenue: 0, lastUpdated: null };

/**
 * ADMIN refresh (manual, not exposed in UI)
 * Optional: ?start=YYYY-MM-DD&end=YYYY-MM-DD to refresh a range
 * Updates the cached total returned by /api/total-revenue
 */
app.get("/api/admin/refresh-revenue", async (req, res) => {
  try {
    const { start, end } = req.query;
    const connection = await odbc.connect(DSN);

    let sql = `
      SELECT -SUM(glj_amt) AS TotalRevenue
      FROM GLDET
      WHERE [Act Type] = 'Revenue'
    `;
    if (start && end) {
      sql += ` AND ME BETWEEN '${start}' AND '${end}'`;
    }

    const result = await connection.query(sql);
    await connection.close();

    const total = result[0]?.TotalRevenue ?? 0;
    latestRevenue = {
      totalRevenue: Number(total),
      lastUpdated: new Date().toISOString(),
    };

    console.log("Revenue refreshed:", latestRevenue);
    res.json({ success: true, ...latestRevenue });
  } catch (err) {
    console.error("ODBC error (manual refresh):", err);
    res.status(500).json({ error: "Database refresh failed" });
  }
});

/**
 * Returns last cached total (set by admin refresh)
 */
app.get("/api/total-revenue", (req, res) => {
  res.json(latestRevenue);
});

// Serve static frontend (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`App & API running at http://localhost:${PORT}`);
});
