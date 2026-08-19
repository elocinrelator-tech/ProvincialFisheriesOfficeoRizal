// Siguraduhing naka-login
checkAuth();

let catchRecords = [];

// 1. I-load ang records mula sa localStorage
function loadCatchRecords() {
  catchRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATCH) || '[]');
  updateStatistics();
  renderChart();
  renderTable();
}

// 2. I-save sa localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEYS.CATCH, JSON.stringify(catchRecords));
}

// 3. Kalkulahin ang Statistics (Total kg, Top Species, Average kg, Total Logs)
function updateStatistics() {
  const totalLogs = catchRecords.length;
  const totalKg = catchRecords.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const avgKg = totalLogs > 0 ? (totalKg / totalLogs).toFixed(1) : 0;

  // Hanapin ang Top Species by total weight
  const speciesMap = {};
  catchRecords.forEach(c => {
    speciesMap[c.species] = (speciesMap[c.species] || 0) + Number(c.quantity || 0);
  });

  let topSpecies = '-';
  let maxWeight = 0;
  for (const [species, weight] of Object.entries(speciesMap)) {
    if (weight > maxWeight) {
      maxWeight = weight;
      topSpecies = species;
    }
  }

  document.getElementById('stat-total-kg').textContent = `${totalKg.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`;
  document.getElementById('stat-top-species').textContent = topSpecies.split(' ')[0];
  document.getElementById('stat-avg-kg').textContent = `${avgKg} kg`;
  document.getElementById('stat-total-logs').textContent = totalLogs;
}

// 4. I-render ang Pure CSS Bar Chart batay sa Species Volume
function renderChart() {
  const chartWrap = document.getElementById('species-bar-chart');
  chartWrap.innerHTML = '';

  if (catchRecords.length === 0) {
    chartWrap.innerHTML = '<p style="margin:auto; color:var(--text-muted);">No catch data available to plot chart.</p>';
    return;
  }

  // Pagsama-samahin ang timbang bawat species
  const speciesTotals = {};
  catchRecords.forEach(r => {
    speciesTotals[r.species] = (speciesTotals[r.species] || 0) + Number(r.quantity);
  });

  const speciesList = Object.keys(speciesTotals);
  const maxVal = Math.max(...Object.values(speciesTotals), 20);

  speciesList.forEach(sp => {
    const totalWeight = speciesTotals[sp];
    const heightPct = Math.min(100, Math.max(12, Math.round((totalWeight / maxVal) * 100)));

    const col = document.createElement('div');
    col.className = 'bar-column';
    col.innerHTML = `
      <div class="bar-fill" style="height: ${heightPct}%;" data-val="${totalWeight.toFixed(1)} kg"></div>
      <span class="bar-label">${sp.split(' ')[0]}</span>
    `;
    chartWrap.appendChild(col);
  });
}

// 5. I-render ang Table kasama ang Search at Filters
function renderTable() {
  const tbody = document.getElementById('catch-tbody');
  const search = document.getElementById('search-input').value.toLowerCase();
  const speciesFilter = document.getElementById('species-filter').value;
  const areaFilter = document.getElementById('area-filter').value;

  tbody.innerHTML = '';

  const filtered = catchRecords.filter(c => {
    const matchesSearch = (c.catchId && c.catchId.toLowerCase().includes(search)) ||
                          (c.ffName && c.ffName.toLowerCase().includes(search)) ||
                          (c.species && c.species.toLowerCase().includes(search));

    const matchesSpecies = speciesFilter === 'ALL' || c.species.toLowerCase() === speciesFilter.toLowerCase();
    const matchesArea = areaFilter === 'ALL' || c.area === areaFilter;

    return matchesSearch && matchesSpecies && matchesArea;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">No catch records found.</td></tr>`;
    return;
  }

  filtered.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${c.catchId}</strong></td>
      <td>${c.date}</td>
      <td>${c.ffName}</td>
      <td><span class="badge badge-active">${c.species}</span></td>
      <td><strong>${Number(c.quantity).toFixed(1)} ${c.unit || 'kg'}</strong></td>
      <td>${c.area || 'Municipal Waters Area 1'}</td>
      <td>${c.method || 'Handline'}</td>
      <td style="text-align: right;">
        <button class="btn btn-outline btn-sm" onclick="editCatch('${c.catchId}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCatch('${c.catchId}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 6. CREATE: Buksan ang Modal
function openAddModal() {
  document.getElementById('catch-form').reset();
  document.getElementById('modal-title').textContent = 'Log Daily Catch';
  document.getElementById('edit-id').value = '';

  // Auto-generate Catch ID (hal. CAT-2026-834)
  const randNum = Math.floor(100 + Math.random() * 900);
  document.getElementById('c-id').value = `CAT-2026-${randNum}`;

  // Default date = Today
  document.getElementById('c-date').value = new Date().toISOString().split('T')[0];

  document.getElementById('catch-modal').classList.add('show');
}

// 7. UPDATE: Buksan ang Edit Modal
function editCatch(catchId) {
  const c = catchRecords.find(x => x.catchId === catchId);
  if (!c) return;

  document.getElementById('modal-title').textContent = 'Edit Catch Record';
  document.getElementById('edit-id').value = c.catchId;
  document.getElementById('c-id').value = c.catchId;
  document.getElementById('c-date').value = c.date;
  document.getElementById('c-ffid').value = c.ffId || '';
  document.getElementById('c-name').value = c.ffName;
  document.getElementById('c-species').value = c.species;
  document.getElementById('c-qty').value = c.quantity;
  document.getElementById('c-area').value = c.area || 'Municipal Waters Area 1';
  document.getElementById('c-method').value = c.method || 'Handline';

  document.getElementById('catch-modal').classList.add('show');
}

// 8. Isara ang Modal
function closeModal() {
  document.getElementById('catch-modal').classList.remove('show');
}

// 9. DELETE: Burahin ang catch log
function deleteCatch(catchId) {
  if (confirm(`Sigurado ka bang nais mong burahin ang catch log ${catchId}?`)) {
    catchRecords = catchRecords.filter(x => x.catchId !== catchId);
    saveToStorage();
    updateStatistics();
    renderChart();
    renderTable();
    showToastNotification('Catch record removed');
  }
}

// 10. SAVE: Form Submit Handler (Add / Edit)
document.getElementById('catch-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;

  const payload = {
    catchId: document.getElementById('c-id').value,
    date: document.getElementById('c-date').value,
    ffId: document.getElementById('c-ffid').value.trim(),
    ffName: document.getElementById('c-name').value.trim(),
    species: document.getElementById('c-species').value,
    quantity: parseFloat(document.getElementById('c-qty').value),
    unit: 'kg',
    area: document.getElementById('c-area').value,
    method: document.getElementById('c-method').value
  };

  if (editId) {
    // Edit existing
    const idx = catchRecords.findIndex(x => x.catchId === editId);
    if (idx !== -1) catchRecords[idx] = payload;
    showToastNotification('Catch log updated successfully');
  } else {
    // Add new
    catchRecords.unshift(payload);
    showToastNotification('New catch record logged');
  }

  saveToStorage();
  closeModal();
  updateStatistics();
  renderChart();
  renderTable();
});

// Toast notification helper
function showToastNotification(msg) {
  let toast = document.querySelector('.toast-container');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-container';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<div class="toast">✅ ${msg}</div>`;
  setTimeout(() => { toast.innerHTML = ''; }, 3000);
}

// Event Listeners para sa Search at Filters
document.getElementById('search-input').addEventListener('input', renderTable);
document.getElementById('species-filter').addEventListener('change', renderTable);
document.getElementById('area-filter').addEventListener('change', renderTable);

// Auto load
document.addEventListener('DOMContentLoaded', loadCatchRecords);