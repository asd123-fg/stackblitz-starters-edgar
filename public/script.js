// =============================================
// Worker Management System - StackBlitz Fix
// =============================================

const BASE_URL = window.location.origin; // ← This fixes the 404

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ Page loaded successfully');
  console.log('Base URL:', BASE_URL); // for debugging
  loadWorkers();
});

/* =========================
   ADD WORKER
========================= */
async function addWorker() {
  try {
    const name = document.getElementById('name').value.trim();
    const role = document.getElementById('role').value.trim();
    const site = document.getElementById('site').value.trim();
    const experience = document.getElementById('experience').value.trim();
    const status = document.getElementById('status').value.trim();

    if (!name || !role || !site || !experience || !status) {
      alert('Please fill all fields');
      return;
    }

    console.log('Sending to server:', { name, role, site, experience, status });

    const res = await fetch('/api/workers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ name, role, site, experience, status }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Server error ${res.status}: ${errorText}`);
    }

    console.log('✅ Worker added successfully!');
    alert('Worker added successfully!');

    // Clear form
    document.getElementById('name').value = '';
    document.getElementById('role').value = '';
    document.getElementById('site').value = '';
    document.getElementById('experience').value = '';
    document.getElementById('status').value = '';

    loadWorkers();
  } catch (err) {
    console.error('❌ Add Worker Error:', err);
    alert(
      'Failed to add worker.\n\nOpen Console (F12) and tell me the red error you see.'
    );
  }
}

/* =========================
   LOAD ALL WORKERS
========================= */
async function loadWorkers() {
  try {
    const res = await fetch('/api/workers');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const workers = await res.json();
    console.log('Loaded workers:', workers);

    const table = document.getElementById('workerTable');
    table.innerHTML = '';

    if (workers.length === 0) {
      table.innerHTML = `<tr><td colspan="7">No workers yet. Add one above.</td></tr>`;
      return;
    }

    workers.forEach((worker) => {
      const row = `
        <tr>
          <td>${worker.id}</td>
          <td>${worker.name}</td>
          <td>${worker.role}</td>
          <td>${worker.site}</td>
          <td>${worker.experience}</td>
          <td>${worker.status}</td>
          <td>
          <button class="delete-btn" onclick="deleteWorker(${worker.id})">Delete</button>
          </td>
        </tr>
      `;
      table.innerHTML += row;
    });
  } catch (err) {
    console.error('❌ Load Workers Error:', err);
    document.getElementById(
      'workerTable'
    ).innerHTML = `<tr><td colspan="7" style="color:red">Error loading workers. Check console.</td></tr>`;
  }
}

/* =========================
   SEARCH
========================= */
async function searchWorker() {
  try {
    const query = document.getElementById('search').value.trim();
    const res = await fetch(
      `/api/workers/search?query=${encodeURIComponent(query)}`
    );
    if (!res.ok) throw new Error('Search failed');
    const workers = await res.json();
    displayWorkers(workers);
  } catch (err) {
    console.error('❌ Search Error:', err);
    alert('Search failed. Check console.');
  }
}

/* =========================
   FILTER BY SITE
========================= */
async function filterSite() {
  try {
    const site = document.getElementById('siteFilter').value.trim();
    const res = await fetch(
      `/api/workers/filter?site=${encodeURIComponent(site)}`
    );
    if (!res.ok) throw new Error('Filter failed');
    const workers = await res.json();
    displayWorkers(workers);
  } catch (err) {
    console.error('❌ Filter Error:', err);
    alert('Filter failed. Check console.');
  }
}

/* =========================
   DISPLAY WORKERS (used by search & filter)
========================= */
function displayWorkers(workers) {
  const table = document.getElementById('workerTable');
  table.innerHTML = '';

  if (workers.length === 0) {
    table.innerHTML = `<tr><td colspan="7">No matching workers found.</td></tr>`;
    return;
  }

  workers.forEach((worker) => {
    const row = `
      <tr>
        <td>${worker.id}</td>
        <td>${worker.name}</td>
        <td>${worker.role}</td>
        <td>${worker.site}</td>
        <td>${worker.experience}</td>
        <td>${worker.status}</td>
        <td>
          <button onclick="deleteWorker(${worker.id})" style="background:#e74c3c;color:white;">Delete</button>
        </td>
      </tr>
    `;
    table.innerHTML += row;
  });
}

/* =========================
   DELETE WORKER
========================= */
async function deleteWorker(id) {
  if (!confirm('Delete this worker?')) return;

  try {
    const res = await fetch(`/api/workers/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    loadWorkers();
  } catch (err) {
    console.error('❌ Delete Error:', err);
    alert('Failed to delete worker.');
  }
}

/* =========================
   LOAD STATS
========================= */
async function loadStats() {
  try {
    const res = await fetch('/api/workers/stats');
    if (!res.ok) throw new Error('Stats failed');
    const stats = await res.json();

    document.getElementById('stats').innerHTML = `
      <p><strong>Total Workers:</strong> ${stats.total}</p>
      <p><strong>Active:</strong> ${stats.active}</p>
      <p><strong>Inactive:</strong> ${stats.inactive}</p>
    `;
    console.log('Stats loaded:', stats);
  } catch (err) {
    console.error('❌ Stats Error:', err);
    document.getElementById(
      'stats'
    ).innerHTML = `<p style="color:red">Error loading stats. Check console (F12).</p>`;
  }
}
