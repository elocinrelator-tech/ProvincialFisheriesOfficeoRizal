// Siguraduhing naka-login
checkAuth();

let inspections = [];

// 1. I-load ang inspection records mula sa localStorage
function loadInspections() {
  inspections = JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]');
  updateStatistics();
  renderTable();
}

// 2. I-save pabalik sa localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEYS.INSPECTIONS, JSON.stringify(inspections));
}

// 3. Kalkulahin ang Compliance Statistics
function updateStatistics() {
  const total = inspections.length;
  const passed = inspections.filter(i => i.status === 'Passed').length;
  const warning = inspections.filter(i => i.status === 'Warning').length;
  const failed = inspections.filter(i => i.status === 'Failed').length;

  document.getElementById('stat-total-inspections').textContent = total;
  document.getElementById('stat-passed-inspections').textContent = passed;
  document.getElementById('stat-warning-inspections').textContent = warning;
  document.getElementById('stat-failed-inspections').textContent = failed;
}

// 4. I-render ang Table kasama ang Search at Filters
function renderTable() {
  const tbody = document.getElementById('insp-tbody');
  const search = document.getElementById('search-input').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;

  tbody.innerHTML = '';

  const filtered = inspections.filter(i => {
    const matchesSearch = (i.inspId && i.inspId.toLowerCase().includes(search)) ||
                          (i.inspector && i.inspector.toLowerCase().includes(search)) ||
                          (i.location && i.location.toLowerCase().includes(search)) ||
                          (i.ffName && i.ffName.toLowerCase().includes(search));

    const matchesStatus = statusFilter === 'ALL' || i.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">No inspection reports found.</td></tr>`;
    return;
  }

  filtered.forEach(i => {
    const tr = document.createElement('tr');
    
    // Status Badge Styling
    let badgeClass = 'badge-active';
    if (i.status === 'Warning') badgeClass = 'badge-pending';
    if (i.status === 'Failed') badgeClass = 'badge-expired';

    tr.innerHTML = `
      <td><strong>${i.inspId}</strong></td>
      <td>${i.date}</td>
      <td>${i.ffName}</td>
      <td>${i.location}</td>
      <td>${i.inspector}</td>
      <td>${i.findings}</td>
      <td><span class="badge ${badgeClass}">${i.status}</span></td>
      <td style="text-align: right;">
        <button class="btn btn-outline btn-sm" onclick="editInspection('${i.inspId}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteInspection('${i.inspId}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 5. CREATE: Buksan ang Add Modal
function openAddModal() {
  document.getElementById('insp-form').reset();
  document.getElementById('modal-title').textContent = 'Create Inspection Report';
  document.getElementById('edit-id').value = '';

  // Auto-generate Inspection ID: hal. INS-2026-921
  const randNum = Math.floor(100 + Math.random() * 900);
  document.getElementById('i-id').value = `INS-2026-${randNum}`;

  // Default date = Today
  document.getElementById('i-date').value = new Date().toISOString().split('T')[0];

  document.getElementById('i-status').value = 'Passed';
  document.getElementById('insp-modal').classList.add('show');
}

// 6. UPDATE: Buksan ang Edit Modal
function editInspection(inspId) {
  const i = inspections.find(x => x.inspId === inspId);
  if (!i) return;

  document.getElementById('modal-title').textContent = 'Edit Inspection Report';
  document.getElementById('edit-id').value = i.inspId;
  document.getElementById('i-id').value = i.inspId;
  document.getElementById('i-date').value = i.date;
  document.getElementById('i-ffid').value = i.ffId || '';
  document.getElementById('i-name').value = i.ffName;
  document.getElementById('i-loc').value = i.location;
  document.getElementById('i-inspector').value = i.inspector;
  document.getElementById('i-findings').value = i.findings;
  document.getElementById('i-status').value = i.status;
  document.getElementById('i-remarks').value = i.remarks || '';

  document.getElementById('insp-modal').classList.add('show');
}

// 7. Isara ang Modal
function closeModal() {
  document.getElementById('insp-modal').classList.remove('show');
}

// 8. DELETE: Burahin ang inspection report
function deleteInspection(inspId) {
  if (confirm(`Sigurado ka bang nais mong burahin ang inspection report #${inspId}?`)) {
    inspections = inspections.filter(x => x.inspId !== inspId);
    saveToStorage();
    updateStatistics();
    renderTable();
    showToastNotification('Inspection report removed');
  }
}

// 9. SAVE: Form Submission Handler (Add / Edit)
document.getElementById('insp-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;

  const payload = {
    inspId: document.getElementById('i-id').value,
    date: document.getElementById('i-date').value,
    ffId: document.getElementById('i-ffid').value.trim(),
    ffName: document.getElementById('i-name').value.trim(),
    location: document.getElementById('i-loc').value.trim(),
    inspector: document.getElementById('i-inspector').value.trim(),
    findings: document.getElementById('i-findings').value.trim(),
    status: document.getElementById('i-status').value,
    remarks: document.getElementById('i-remarks').value.trim()
  };

  if (editId) {
    // Edit existing
    const idx = inspections.findIndex(x => x.inspId === editId);
    if (idx !== -1) inspections[idx] = payload;
    showToastNotification('Inspection report updated');
  } else {
    // Add new
    inspections.unshift(payload);
    showToastNotification('Inspection report filed successfully');
  }

  saveToStorage();
  closeModal();
  updateStatistics();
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
document.getElementById('status-filter').addEventListener('change', renderTable);

// Auto load
document.addEventListener('DOMContentLoaded', loadInspections);