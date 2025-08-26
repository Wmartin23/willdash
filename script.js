console.log("script.js loaded");

// Collapse/expand sidebar
const toggleBtn = document.querySelector('.sidebar-toggle');
toggleBtn?.addEventListener('click', () => {
  const collapsed = document.body.classList.toggle('sidebar-collapsed');
  toggleBtn.setAttribute('aria-expanded', String(!collapsed));
});

// Handle sidebar nav clicks
const content = document.querySelector('.content');
document.querySelectorAll('.sidebar .nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.sidebar li.active').forEach(a => a.classList.remove('active'));
    item.closest("li").classList.add('active');
    loadPage(item.dataset.page);
  });
});

/* ---------------------------
   API helpers (cached totals)
----------------------------*/
async function fetchCachedTotalRevenue() {
  try {
    const res = await fetch("/api/total-revenue");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json(); // { totalRevenue, lastUpdated }
  } catch (err) {
    console.error("Failed to fetch cached revenue:", err);
    return { totalRevenue: 0, lastUpdated: null };
  }
}

async function fetchCachedTotalExpenses() {
  // This expects a backend endpoint /api/total-expenses (similar to /api/total-revenue)
  // If not present yet, this will fall back to 0 and keep "Loading..." until wired.
  try {
    const res = await fetch("/api/total-expenses");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json(); // { totalExpenses, lastUpdated }
  } catch (err) {
    console.warn("Expenses API not available yet (or failed):", err);
    return { totalExpenses: 0, lastUpdated: null };
  }
}

/* ---------------------------
   UI helpers
----------------------------*/
function formatCurrency(n) {
  return `$${Number(n ?? 0).toLocaleString()}`;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* ---------------------------
   Page loader with fade
----------------------------*/
function loadPage(page) {
  content.classList.add("fade-out");

  setTimeout(async () => {
    if (page === "dashboard") {
      content.innerHTML = `
        <h1>Analytics & KPI Financial Dashboard</h1>
        <hr>
        <div class="dashboard-header">
          <p>Welcome! Use the sidebar to navigate.</p>
          <span id="lastUpdated" class="last-updated">Last Updated: --</span>
        </div>

        <div class="cards-container first-row">
          <div class="card metric-card">
            <h2>Total Admissions</h2>
            <div class="value">12,847</div>
            <div class="metric-subtext">Annual inpatient admissions</div>
          </div>

          <div class="card metric-card">
            <h2>Total Patient Days</h2>
            <div class="value">89,542</div>
            <div class="metric-subtext">Annual patient bed days</div>
          </div>

          <div class="card metric-card">
            <h2>Total Surgeries</h2>
            <div class="value">8,629</div>
            <div class="metric-subtext">Annual surgical procedures</div>
          </div>

          <div class="card metric-card">
            <h2>Total ER Visits</h2>
            <div class="value">24,316</div>
            <div class="metric-subtext">Annual emergency visits</div>
          </div>
        </div>

        <div class="cards-container second-row">
          <div class="card" id="cardRevenue">
            <h2>Total Revenue</h2>
            <div class="value" id="totalRevenue">Loading...</div>
          </div>

          <div class="card" id="cardExpenses">
            <h2>Total Expenses</h2>
            <div class="value" id="totalExpenses">Loading...</div>
          </div>
        </div>

        <div class="cards-container third-row">
          <div class="card revenue-chart-card">
            <h2>Revenue by Type</h2>
            <div class="bar-chart-container">
              <div class="bar-chart">
                <div class="bar-item">
                  <div class="bar-label">IP Rev</div>
                  <div class="bar-wrapper">
                    <div class="bar bar-ip" data-value="28500000" style="height: 85%;">
                      <div class="bar-value">$28.5M</div>
                    </div>
                  </div>
                </div>
                <div class="bar-item">
                  <div class="bar-label">OP Rev</div>
                  <div class="bar-wrapper">
                    <div class="bar bar-op" data-value="19200000" style="height: 57%;">
                      <div class="bar-value">$19.2M</div>
                    </div>
                  </div>
                </div>
                <div class="bar-item">
                  <div class="bar-label">SB Rev</div>
                  <div class="bar-wrapper">
                    <div class="bar bar-sb" data-value="5400000" style="height: 16%;">
                      <div class="bar-value">$5.4M</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="chart-total">
                <strong>Total: $53.1M</strong>
              </div>
            </div>
          </div>

          <div class="card expenses-chart-card">
            <h2>Operating Expenses by Type</h2>
            <div class="bar-chart-container">
              <div class="bar-chart">
                <div class="bar-item">
                  <div class="bar-label">Payroll</div>
                  <div class="bar-wrapper">
                    <div class="bar bar-payroll" data-value="28500000" style="height: 90%;">
                      <div class="bar-value">$28.5M</div>
                    </div>
                  </div>
                </div>
                <div class="bar-item">
                  <div class="bar-label">Non-Payroll</div>
                  <div class="bar-wrapper">
                    <div class="bar bar-nonpayroll" data-value="18900000" style="height: 59%;">
                      <div class="bar-value">$18.9M</div>
                    </div>
                  </div>
                </div>
                <div class="bar-item">
                  <div class="bar-label">Depreciation</div>
                  <div class="bar-wrapper">
                    <div class="bar bar-depreciation" data-value="1600000" style="height: 5%;">
                      <div class="bar-value">$1.6M</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="chart-total">
                <strong>Total: $49.0M</strong>
              </div>
            </div>
          </div>
        </div>
      `;

      // Load cached totals
      const { totalRevenue, lastUpdated } = await fetchCachedTotalRevenue();
      setText("totalRevenue", formatCurrency(totalRevenue));
      if (lastUpdated) {
        const dt = new Date(lastUpdated);
        setText("lastUpdated", "(v1.1) Last Updated: " + dt.toLocaleString());
      }

      const exp = await fetchCachedTotalExpenses();
      // If your backend isn't ready, totalExpenses will be 0 here and a warning is logged.
      setText("totalExpenses", formatCurrency(exp.totalExpenses));

    } else if (page === "income-simple") {
      content.innerHTML = `
        <h1>Income Statement</h1>
        <hr>
        
        <div class="income-statement-container">
          <div class="statement-header">
            <h2>Hospital Financial Performance</h2>
            <span class="period">For the Year Ended December 31, 2024</span>
          </div>

          <div class="table-wrapper">
            <table class="income-statement-table">
              <thead>
                <tr>
                  <th class="line-item">Line Item</th>
                  <th class="amount">Amount ($)</th>
                  <th class="percentage">% of Revenue</th>
                  <th class="budget">Budget ($)</th>
                  <th class="variance">Variance ($)</th>
                </tr>
              </thead>
              <tbody>
                <!-- Revenue Section -->
                <tr class="section-header">
                  <td colspan="5"><strong>REVENUE</strong></td>
                </tr>
                <tr>
                  <td class="indent">Patient Services Revenue</td>
                  <td class="amount">45,250,000</td>
                  <td class="percentage">85.2%</td>
                  <td class="budget">44,000,000</td>
                  <td class="variance positive">1,250,000</td>
                </tr>
                <tr>
                  <td class="indent">Insurance Reimbursements</td>
                  <td class="amount">6,850,000</td>
                  <td class="percentage">12.9%</td>
                  <td class="budget">7,200,000</td>
                  <td class="variance negative">(350,000)</td>
                </tr>
                <tr>
                  <td class="indent">Other Operating Revenue</td>
                  <td class="amount">1,000,000</td>
                  <td class="percentage">1.9%</td>
                  <td class="budget">800,000</td>
                  <td class="variance positive">200,000</td>
                </tr>
                <tr class="subtotal">
                  <td><strong>Total Revenue</strong></td>
                  <td class="amount"><strong>53,100,000</strong></td>
                  <td class="percentage"><strong>100.0%</strong></td>
                  <td class="budget"><strong>52,000,000</strong></td>
                  <td class="variance positive"><strong>1,100,000</strong></td>
                </tr>

                <!-- Expenses Section -->
                <tr class="section-header">
                  <td colspan="5"><strong>OPERATING EXPENSES</strong></td>
                </tr>
                <tr>
                  <td class="indent">Salaries and Benefits</td>
                  <td class="amount">28,500,000</td>
                  <td class="percentage">53.7%</td>
                  <td class="budget">29,200,000</td>
                  <td class="variance positive">(700,000)</td>
                </tr>
                <tr>
                  <td class="indent">Medical Supplies</td>
                  <td class="amount">8,750,000</td>
                  <td class="percentage">16.5%</td>
                  <td class="budget">8,500,000</td>
                  <td class="variance negative">250,000</td>
                </tr>
                <tr>
                  <td class="indent">Utilities and Facilities</td>
                  <td class="amount">4,200,000</td>
                  <td class="percentage">7.9%</td>
                  <td class="budget">4,400,000</td>
                  <td class="variance positive">(200,000)</td>
                </tr>
                <tr>
                  <td class="indent">Equipment and Technology</td>
                  <td class="amount">3,150,000</td>
                  <td class="percentage">5.9%</td>
                  <td class="budget">3,300,000</td>
                  <td class="variance positive">(150,000)</td>
                </tr>
                <tr>
                  <td class="indent">Administrative Expenses</td>
                  <td class="amount">2,800,000</td>
                  <td class="percentage">5.3%</td>
                  <td class="budget">2,900,000</td>
                  <td class="variance positive">(100,000)</td>
                </tr>
                <tr>
                  <td class="indent">Depreciation and Amortization</td>
                  <td class="amount">1,600,000</td>
                  <td class="percentage">3.0%</td>
                  <td class="budget">1,650,000</td>
                  <td class="variance positive">(50,000)</td>
                </tr>
                <tr class="subtotal">
                  <td><strong>Total Operating Expenses</strong></td>
                  <td class="amount"><strong>49,000,000</strong></td>
                  <td class="percentage"><strong>92.3%</strong></td>
                  <td class="budget"><strong>49,950,000</strong></td>
                  <td class="variance positive"><strong>(950,000)</strong></td>
                </tr>

                <!-- Net Income Section -->
                <tr class="section-header">
                  <td colspan="5"><strong>NET OPERATING INCOME</strong></td>
                </tr>
                <tr class="net-income">
                  <td><strong>Operating Income</strong></td>
                  <td class="amount positive"><strong>4,100,000</strong></td>
                  <td class="percentage positive"><strong>7.7%</strong></td>
                  <td class="budget positive"><strong>2,050,000</strong></td>
                  <td class="variance positive"><strong>2,050,000</strong></td>
                </tr>
                
                <tr class="section-header">
                  <td colspan="5"><strong>NON-OPERATING ITEMS</strong></td>
                </tr>
                <tr>
                  <td class="indent">Interest Income</td>
                  <td class="amount">150,000</td>
                  <td class="percentage">0.3%</td>
                  <td class="budget">120,000</td>
                  <td class="variance positive">30,000</td>
                </tr>
                <tr>
                  <td class="indent">Interest Expense</td>
                  <td class="amount negative">(320,000)</td>
                  <td class="percentage negative">(0.6%)</td>
                  <td class="budget negative">(300,000)</td>
                  <td class="variance negative">(20,000)</td>
                </tr>
                <tr class="subtotal">
                  <td><strong>Net Non-Operating</strong></td>
                  <td class="amount negative"><strong>(170,000)</strong></td>
                  <td class="percentage negative"><strong>(0.3%)</strong></td>
                  <td class="budget negative"><strong>(180,000)</strong></td>
                  <td class="variance positive"><strong>10,000</strong></td>
                </tr>

                <tr class="final-total">
                  <td><strong>NET INCOME</strong></td>
                  <td class="amount positive"><strong>3,930,000</strong></td>
                  <td class="percentage positive"><strong>7.4%</strong></td>
                  <td class="budget positive"><strong>1,870,000</strong></td>
                  <td class="variance positive"><strong>2,060,000</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="statement-footer">
            <p class="note">* This section is reserved for notes to the financial statements</p>
          </div>
        </div>
      `;

    } else if (page === "income") {
      content.innerHTML = `
        <h1>Trended IS</h1>
        <hr>
        
        <div class="income-statement-container">
          <div class="statement-header">
            <h2>Hospital Financial Performance - 12 Month Trend</h2>
            <span class="period">Monthly Results from August 2024 to July 2025</span>
          </div>

          <div class="table-wrapper">
            <table class="income-statement-table trend-table">
              <thead>
                <tr>
                  <th class="line-item">Line Item</th>
                  <th class="month-col">Aug 2024<br><small>8/31/24</small></th>
                  <th class="month-col">Sep 2024<br><small>9/30/24</small></th>
                  <th class="month-col">Oct 2024<br><small>10/31/24</small></th>
                  <th class="month-col">Nov 2024<br><small>11/30/24</small></th>
                  <th class="month-col">Dec 2024<br><small>12/31/24</small></th>
                  <th class="month-col">Jan 2025<br><small>1/31/25</small></th>
                  <th class="month-col">Feb 2025<br><small>2/28/25</small></th>
                  <th class="month-col">Mar 2025<br><small>3/31/25</small></th>
                  <th class="month-col">Apr 2025<br><small>4/30/25</small></th>
                  <th class="month-col">May 2025<br><small>5/31/25</small></th>
                  <th class="month-col">Jun 2025<br><small>6/30/25</small></th>
                  <th class="month-col latest">Jul 2025<br><small>7/31/25</small></th>
                </tr>
              </thead>
              <tbody>
                <!-- Revenue Section -->
                <tr class="section-header">
                  <td colspan="13"><strong>REVENUE</strong></td>
                </tr>
                <tr>
                  <td class="indent">Patient Services Revenue</td>
                  <td class="amount">3,450,000</td>
                  <td class="amount">3,620,000</td>
                  <td class="amount">3,780,000</td>
                  <td class="amount">3,650,000</td>
                  <td class="amount">3,900,000</td>
                  <td class="amount">3,850,000</td>
                  <td class="amount">3,720,000</td>
                  <td class="amount">4,100,000</td>
                  <td class="amount">3,950,000</td>
                  <td class="amount">4,200,000</td>
                  <td class="amount">4,050,000</td>
                  <td class="amount">4,350,000</td>
                </tr>
                <tr>
                  <td class="indent">Insurance Reimbursements</td>
                  <td class="amount">520,000</td>
                  <td class="amount">550,000</td>
                  <td class="amount">580,000</td>
                  <td class="amount">545,000</td>
                  <td class="amount">625,000</td>
                  <td class="amount">600,000</td>
                  <td class="amount">570,000</td>
                  <td class="amount">640,000</td>
                  <td class="amount">615,000</td>
                  <td class="amount">680,000</td>
                  <td class="amount">650,000</td>
                  <td class="amount">720,000</td>
                </tr>
                <tr>
                  <td class="indent">Other Operating Revenue</td>
                  <td class="amount">75,000</td>
                  <td class="amount">80,000</td>
                  <td class="amount">85,000</td>
                  <td class="amount">78,000</td>
                  <td class="amount">95,000</td>
                  <td class="amount">90,000</td>
                  <td class="amount">82,000</td>
                  <td class="amount">105,000</td>
                  <td class="amount">95,000</td>
                  <td class="amount">110,000</td>
                  <td class="amount">100,000</td>
                  <td class="amount">125,000</td>
                </tr>
                <tr class="subtotal">
                  <td><strong>Total Revenue</strong></td>
                  <td class="amount"><strong>4,045,000</strong></td>
                  <td class="amount"><strong>4,250,000</strong></td>
                  <td class="amount"><strong>4,445,000</strong></td>
                  <td class="amount"><strong>4,273,000</strong></td>
                  <td class="amount"><strong>4,620,000</strong></td>
                  <td class="amount"><strong>4,540,000</strong></td>
                  <td class="amount"><strong>4,372,000</strong></td>
                  <td class="amount"><strong>4,845,000</strong></td>
                  <td class="amount"><strong>4,660,000</strong></td>
                  <td class="amount"><strong>4,990,000</strong></td>
                  <td class="amount"><strong>4,800,000</strong></td>
                  <td class="amount"><strong>5,195,000</strong></td>
                </tr>

                <!-- Expenses Section -->
                <tr class="section-header">
                  <td colspan="13"><strong>OPERATING EXPENSES</strong></td>
                </tr>
                <tr>
                  <td class="indent">Salaries and Benefits</td>
                  <td class="amount">2,180,000</td>
                  <td class="amount">2,250,000</td>
                  <td class="amount">2,320,000</td>
                  <td class="amount">2,290,000</td>
                  <td class="amount">2,450,000</td>
                  <td class="amount">2,420,000</td>
                  <td class="amount">2,350,000</td>
                  <td class="amount">2,580,000</td>
                  <td class="amount">2,510,000</td>
                  <td class="amount">2,640,000</td>
                  <td class="amount">2,590,000</td>
                  <td class="amount">2,720,000</td>
                </tr>
                <tr>
                  <td class="indent">Medical Supplies</td>
                  <td class="amount">665,000</td>
                  <td class="amount">700,000</td>
                  <td class="amount">730,000</td>
                  <td class="amount">715,000</td>
                  <td class="amount">775,000</td>
                  <td class="amount">760,000</td>
                  <td class="amount">720,000</td>
                  <td class="amount">810,000</td>
                  <td class="amount">785,000</td>
                  <td class="amount">825,000</td>
                  <td class="amount">800,000</td>
                  <td class="amount">865,000</td>
                </tr>
                <tr>
                  <td class="indent">Utilities and Facilities</td>
                  <td class="amount">320,000</td>
                  <td class="amount">335,000</td>
                  <td class="amount">350,000</td>
                  <td class="amount">340,000</td>
                  <td class="amount">365,000</td>
                  <td class="amount">385,000</td>
                  <td class="amount">370,000</td>
                  <td class="amount">340,000</td>
                  <td class="amount">325,000</td>
                  <td class="amount">310,000</td>
                  <td class="amount">295,000</td>
                  <td class="amount">285,000</td>
                </tr>
                <tr>
                  <td class="indent">Equipment and Technology</td>
                  <td class="amount">240,000</td>
                  <td class="amount">250,000</td>
                  <td class="amount">265,000</td>
                  <td class="amount">255,000</td>
                  <td class="amount">280,000</td>
                  <td class="amount">275,000</td>
                  <td class="amount">260,000</td>
                  <td class="amount">290,000</td>
                  <td class="amount">275,000</td>
                  <td class="amount">305,000</td>
                  <td class="amount">285,000</td>
                  <td class="amount">315,000</td>
                </tr>
                <tr>
                  <td class="indent">Administrative Expenses</td>
                  <td class="amount">213,000</td>
                  <td class="amount">225,000</td>
                  <td class="amount">235,000</td>
                  <td class="amount">228,000</td>
                  <td class="amount">248,000</td>
                  <td class="amount">242,000</td>
                  <td class="amount">230,000</td>
                  <td class="amount">258,000</td>
                  <td class="amount">245,000</td>
                  <td class="amount">268,000</td>
                  <td class="amount">255,000</td>
                  <td class="amount">278,000</td>
                </tr>
                <tr>
                  <td class="indent">Depreciation and Amortization</td>
                  <td class="amount">122,000</td>
                  <td class="amount">125,000</td>
                  <td class="amount">128,000</td>
                  <td class="amount">130,000</td>
                  <td class="amount">132,000</td>
                  <td class="amount">135,000</td>
                  <td class="amount">138,000</td>
                  <td class="amount">140,000</td>
                  <td class="amount">142,000</td>
                  <td class="amount">145,000</td>
                  <td class="amount">148,000</td>
                  <td class="amount">150,000</td>
                </tr>
                <tr class="subtotal">
                  <td><strong>Total Operating Expenses</strong></td>
                  <td class="amount"><strong>3,740,000</strong></td>
                  <td class="amount"><strong>3,885,000</strong></td>
                  <td class="amount"><strong>4,028,000</strong></td>
                  <td class="amount"><strong>3,958,000</strong></td>
                  <td class="amount"><strong>4,250,000</strong></td>
                  <td class="amount"><strong>4,217,000</strong></td>
                  <td class="amount"><strong>4,068,000</strong></td>
                  <td class="amount"><strong>4,418,000</strong></td>
                  <td class="amount"><strong>4,282,000</strong></td>
                  <td class="amount"><strong>4,493,000</strong></td>
                  <td class="amount"><strong>4,373,000</strong></td>
                  <td class="amount"><strong>4,613,000</strong></td>
                </tr>

                <!-- Net Income Section -->
                <tr class="section-header">
                  <td colspan="13"><strong>NET OPERATING INCOME</strong></td>
                </tr>
                <tr class="net-income">
                  <td><strong>Operating Income</strong></td>
                  <td class="amount positive"><strong>305,000</strong></td>
                  <td class="amount positive"><strong>365,000</strong></td>
                  <td class="amount positive"><strong>417,000</strong></td>
                  <td class="amount positive"><strong>315,000</strong></td>
                  <td class="amount positive"><strong>370,000</strong></td>
                  <td class="amount positive"><strong>323,000</strong></td>
                  <td class="amount positive"><strong>304,000</strong></td>
                  <td class="amount positive"><strong>427,000</strong></td>
                  <td class="amount positive"><strong>378,000</strong></td>
                  <td class="amount positive"><strong>497,000</strong></td>
                  <td class="amount positive"><strong>427,000</strong></td>
                  <td class="amount positive"><strong>582,000</strong></td>
                </tr>
                
                <tr class="section-header">
                  <td colspan="13"><strong>NON-OPERATING ITEMS</strong></td>
                </tr>
                <tr>
                  <td class="indent">Interest Income</td>
                  <td class="amount">11,500</td>
                  <td class="amount">12,000</td>
                  <td class="amount">12,500</td>
                  <td class="amount">13,000</td>
                  <td class="amount">13,500</td>
                  <td class="amount">14,000</td>
                  <td class="amount">14,500</td>
                  <td class="amount">15,000</td>
                  <td class="amount">15,500</td>
                  <td class="amount">16,000</td>
                  <td class="amount">16,500</td>
                  <td class="amount">17,000</td>
                </tr>
                <tr>
                  <td class="indent">Interest Expense</td>
                  <td class="amount negative">(25,800)</td>
                  <td class="amount negative">(26,200)</td>
                  <td class="amount negative">(26,600)</td>
                  <td class="amount negative">(27,000)</td>
                  <td class="amount negative">(27,400)</td>
                  <td class="amount negative">(27,800)</td>
                  <td class="amount negative">(28,200)</td>
                  <td class="amount negative">(28,600)</td>
                  <td class="amount negative">(29,000)</td>
                  <td class="amount negative">(29,400)</td>
                  <td class="amount negative">(29,800)</td>
                  <td class="amount negative">(30,200)</td>
                </tr>
                <tr class="subtotal">
                  <td><strong>Net Non-Operating</strong></td>
                  <td class="amount negative"><strong>(14,300)</strong></td>
                  <td class="amount negative"><strong>(14,200)</strong></td>
                  <td class="amount negative"><strong>(14,100)</strong></td>
                  <td class="amount negative"><strong>(14,000)</strong></td>
                  <td class="amount negative"><strong>(13,900)</strong></td>
                  <td class="amount negative"><strong>(13,800)</strong></td>
                  <td class="amount negative"><strong>(13,700)</strong></td>
                  <td class="amount negative"><strong>(13,600)</strong></td>
                  <td class="amount negative"><strong>(13,500)</strong></td>
                  <td class="amount negative"><strong>(13,400)</strong></td>
                  <td class="amount negative"><strong>(13,300)</strong></td>
                  <td class="amount negative"><strong>(13,200)</strong></td>
                </tr>

                <tr class="final-total">
                  <td><strong>NET INCOME</strong></td>
                  <td class="amount positive"><strong>290,700</strong></td>
                  <td class="amount positive"><strong>350,800</strong></td>
                  <td class="amount positive"><strong>402,900</strong></td>
                  <td class="amount positive"><strong>301,000</strong></td>
                  <td class="amount positive"><strong>356,100</strong></td>
                  <td class="amount positive"><strong>309,200</strong></td>
                  <td class="amount positive"><strong>290,300</strong></td>
                  <td class="amount positive"><strong>413,400</strong></td>
                  <td class="amount positive"><strong>364,500</strong></td>
                  <td class="amount positive"><strong>483,600</strong></td>
                  <td class="amount positive"><strong>413,700</strong></td>
                  <td class="amount positive"><strong>568,800</strong></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="statement-footer">
            <p class="note">* This section is reserved for notes to the financial statements</p>
          </div>
        </div>
      `;
    } else if (page === "balance") {
      content.innerHTML = `
        <h1>Balance Sheet</h1>
        <hr>
        
        <div class="balance-sheet-container">
          <div class="statement-header">
            <h2>Hospital Financial Position</h2>
            <span class="period">As of December 31, 2024</span>
          </div>

          <div class="balance-sheet-layout">
            <!-- Assets Section -->
            <div class="balance-section">
              <div class="table-wrapper">
                <table class="balance-sheet-table">
                  <thead>
                    <tr>
                      <th class="section-title" colspan="2"><strong>ASSETS</strong></th>
                    </tr>
                    <tr>
                      <th class="line-item">Account</th>
                      <th class="amount">Amount ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <!-- Current Assets -->
                    <tr class="subsection-header">
                      <td colspan="2"><strong>CURRENT ASSETS</strong></td>
                    </tr>
                    <tr>
                      <td class="indent">Cash and Cash Equivalents</td>
                      <td class="amount">8,750,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Accounts Receivable (Net)</td>
                      <td class="amount">12,400,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Medical Supplies Inventory</td>
                      <td class="amount">2,850,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Prepaid Expenses</td>
                      <td class="amount">1,200,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Short-term Investments</td>
                      <td class="amount">3,500,000</td>
                    </tr>
                    <tr class="subtotal">
                      <td><strong>Total Current Assets</strong></td>
                      <td class="amount"><strong>28,700,000</strong></td>
                    </tr>

                    <!-- Non-Current Assets -->
                    <tr class="subsection-header">
                      <td colspan="2"><strong>NON-CURRENT ASSETS</strong></td>
                    </tr>
                    <tr>
                      <td class="indent">Property, Plant & Equipment</td>
                      <td class="amount">125,000,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Less: Accumulated Depreciation</td>
                      <td class="amount negative">(45,000,000)</td>
                    </tr>
                    <tr>
                      <td class="indent">Medical Equipment (Net)</td>
                      <td class="amount">35,500,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Long-term Investments</td>
                      <td class="amount">8,900,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Intangible Assets</td>
                      <td class="amount">2,300,000</td>
                    </tr>
                    <tr class="subtotal">
                      <td><strong>Total Non-Current Assets</strong></td>
                      <td class="amount"><strong>126,700,000</strong></td>
                    </tr>

                    <tr class="section-total">
                      <td><strong>TOTAL ASSETS</strong></td>
                      <td class="amount"><strong>155,400,000</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Liabilities & Equity Section -->
            <div class="balance-section">
              <div class="table-wrapper">
                <table class="balance-sheet-table">
                  <thead>
                    <tr>
                      <th class="section-title" colspan="2"><strong>LIABILITIES & EQUITY</strong></th>
                    </tr>
                    <tr>
                      <th class="line-item">Account</th>
                      <th class="amount">Amount ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <!-- Current Liabilities -->
                    <tr class="subsection-header">
                      <td colspan="2"><strong>CURRENT LIABILITIES</strong></td>
                    </tr>
                    <tr>
                      <td class="indent">Accounts Payable</td>
                      <td class="amount">6,800,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Accrued Salaries & Benefits</td>
                      <td class="amount">4,200,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Current Portion of Long-term Debt</td>
                      <td class="amount">3,500,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Accrued Expenses</td>
                      <td class="amount">2,100,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Deferred Revenue</td>
                      <td class="amount">1,400,000</td>
                    </tr>
                    <tr class="subtotal">
                      <td><strong>Total Current Liabilities</strong></td>
                      <td class="amount"><strong>18,000,000</strong></td>
                    </tr>

                    <!-- Non-Current Liabilities -->
                    <tr class="subsection-header">
                      <td colspan="2"><strong>NON-CURRENT LIABILITIES</strong></td>
                    </tr>
                    <tr>
                      <td class="indent">Long-term Debt</td>
                      <td class="amount">62,500,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Pension Obligations</td>
                      <td class="amount">8,900,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Other Long-term Liabilities</td>
                      <td class="amount">3,200,000</td>
                    </tr>
                    <tr class="subtotal">
                      <td><strong>Total Non-Current Liabilities</strong></td>
                      <td class="amount"><strong>74,600,000</strong></td>
                    </tr>

                    <tr class="section-subtotal">
                      <td><strong>TOTAL LIABILITIES</strong></td>
                      <td class="amount"><strong>92,600,000</strong></td>
                    </tr>

                    <!-- Equity Section -->
                    <tr class="subsection-header">
                      <td colspan="2"><strong>NET ASSETS/EQUITY</strong></td>
                    </tr>
                    <tr>
                      <td class="indent">Unrestricted Net Assets</td>
                      <td class="amount">48,200,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Temporarily Restricted Assets</td>
                      <td class="amount">8,700,000</td>
                    </tr>
                    <tr>
                      <td class="indent">Permanently Restricted Assets</td>
                      <td class="amount">5,900,000</td>
                    </tr>
                    <tr class="subtotal">
                      <td><strong>Total Net Assets/Equity</strong></td>
                      <td class="amount"><strong>62,800,000</strong></td>
                    </tr>

                    <tr class="section-total">
                      <td><strong>TOTAL LIABILITIES & EQUITY</strong></td>
                      <td class="amount"><strong>155,400,000</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="balance-check">
            <div class="balance-verification">
              <strong>✓ Balance Sheet Verification:</strong>
              <span>Total Assets ($155.4M) = Total Liabilities & Equity ($155.4M)</span>
            </div>
          </div>

          <div class="statement-footer">
            <p class="note">* This section is reserved for notes to the financial statements</p>
          </div>
        </div>
      `;
    } else if (page === "settings") {
      content.innerHTML = `
        <h1>Settings</h1>
        <hr>
        <p>Configure your dashboard preferences.</p>

        <div class="card">
          <h2>Home Page</h2>
          <p>Choose the page that loads on startup:</p>
          <ol>
            <li>Dashboard</li>
            <li>Income Statement</li>
            <li>Balance Sheet</li>
          </ol>
        </div>

        <div class="card">
          <h2>Theme</h2>
          <p>Light / Dark mode toggle coming soon.</p>
        </div>

        <div class="card">
          <h2>Account</h2>
          <p>Manage your profile and login settings here.</p>
        </div>
      `;
    }

    // fade-in animation
    content.classList.remove("fade-out");
    content.classList.add("fade-in");
    setTimeout(() => content.classList.remove("fade-in"), 300);
  }, 300);
}

// Load default page
loadPage("dashboard");
