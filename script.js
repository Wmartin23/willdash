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

        <div class="cards-container">
          <div class="card" id="cardRevenue">
            <h2>Total Revenue</h2>
            <div class="value" id="totalRevenue">Loading...</div>
          </div>

          <div class="card" id="cardExpenses">
            <h2>Total Expenses</h2>
            <div class="value" id="totalExpenses">Loading...</div>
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

    } else if (page === "income") {
      content.innerHTML = `
        <h1>Income Statement</h1>
        <hr>
        <p>Here we’ll show revenue, expenses, and net income.</p>
      `;
    } else if (page === "balance") {
      content.innerHTML = `
        <h1>Balance Sheet</h1>
        <hr>
        <p>Here we’ll show assets, liabilities, and equity.</p>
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
