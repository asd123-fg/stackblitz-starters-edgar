const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// In-memory data
let workers = [];
let currentId = 1;

/* =========================
   GET ALL WORKERS
========================= */
app.get("/api/workers", (req, res) => {
  res.json(workers);
});

/* =========================
   ADD WORKER
========================= */
app.post("/api/workers", (req, res) => {
  const { name, role, site, experience, status } = req.body;

  if (!name || !role || !site || !experience) {
    return res.status(400).json({
      message: "Name, role, site, and experience are required",
    });
  }

  const newWorker = {
    id: currentId++,
    name: String(name).trim(),
    role: String(role).trim(),
    site: String(site).trim(),
    experience: String(experience).trim(),
    status: String(status || "Inactive").trim() || "Inactive",
  };

  workers.push(newWorker);
  res.status(201).json(newWorker);
});

/* =========================
   SEARCH WORKER
========================= */
async function searchWorker() {
  const input = document.getElementById('search');
  const query = input ? input.value.trim() : '';

  console.log("Search triggered with query:", query);   // ← for debugging

  if (!query) {
    loadWorkers();
    return;
  }

  try {
    const res = await fetch(`/api/workers/search?query=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error('Search failed');
    const workers = await res.json();
    displayWorkers(workers);
  } catch (err) {
    console.error("Search Error:", err);
    alert("Search failed. Check console (F12).");
  }
}

/* =========================
   FILTER BY SITE
========================= */
async function filterSite() {
  const input = document.getElementById('siteFilter');
  const site = input ? input.value.trim() : '';

  console.log("Filter triggered with site:", site);   // ← for debugging

  if (!site) {
    loadWorkers();
    return;
  }

  try {
    const res = await fetch(`/api/workers/filter?site=${encodeURIComponent(site)}`);
    if (!res.ok) throw new Error('Filter failed');
    const workers = await res.json();
    displayWorkers(workers);
  } catch (err) {
    console.error("Filter Error:", err);
    alert("Filter failed. Check console (F12).");
  }
}

/* =========================
   STATS
========================= */
app.get("/api/workers/stats", (req, res) => {
  const total = workers.length;
  const active = workers.filter(
    (w) => w.status.toLowerCase() === "active"
  ).length;
  const inactive = workers.filter(
    (w) => w.status.toLowerCase() === "inactive"
  ).length;

  res.json({
    total,
    active,
    inactive,
  });
});

/* =========================
   UPDATE WORKER
========================= */
app.put("/api/workers/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const worker = workers.find((w) => w.id === id);

  if (!worker) {
    return res.status(404).json({ message: "Worker not found" });
  }

  const { name, role, site, experience, status } = req.body;

  if (name !== undefined) worker.name = String(name).trim();
  if (role !== undefined) worker.role = String(role).trim();
  if (site !== undefined) worker.site = String(site).trim();
  if (experience !== undefined) worker.experience = String(experience).trim();
  if (status !== undefined) worker.status = String(status).trim();

  res.json(worker);
});

/* =========================
   DELETE WORKER
========================= */
app.delete("/api/workers/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = workers.findIndex((w) => w.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Worker not found" });
  }

  workers.splice(index, 1);
  res.json({ message: "Worker deleted successfully" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});