// Siguraduhing naka-login
checkAuth();

let permits = [];

// 1. I-load ang permits data mula sa localStorage
function loadPermits() {
  permits = JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMITS) || '[]');
  renderTable();
}

// 2. I-save pabalik sa localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEYS.PERMITS, JSON.stringify(permits));
}

// 3. I-render ang table kasama ang filtering
function renderTable() {
  const tbody = document.getElementById('permits-tbody');
  const search = document.getElementById('search-input').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;
  const typeFilter = document.getElementById('type-filter').value;

  tbody.innerHTML = '';

  const filtered = permits.filter(p => {
    const matchesSearch = (p.permitNo && p.permitNo.toLowerCase().includes(search)) ||
                          (p.ffName && p.ffName.toLowerCase().includes(search)) ||
                          (p.ffId && p.ffId.toLowerCase().includes(search));

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || p.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">No permits found.</td></tr>`;
    return;
  }

  filtered.forEach(p => {
    const tr = document.createElement('tr');
    
    // Status Badge Styling
    let badgeClass = 'badge-active';
    if (p.status === 'Expired') badgeClass = 'badge-expired';
    if (p.status === 'Pending Renewal') badgeClass = 'badge-pending';

    tr.innerHTML = `
      <td><strong>${p.permitNo}</strong></td>
      <td>${p.ffId || '-'}</td>
      <td>${p.ffName}</td>
      <td>${p.type}</td>
      <td>${p.issueDate || '-'}</td>
      <td>${p.expDate}</td>
      <td><span class="badge ${badgeClass}">${p.status}</span></td>
      <td style="text-align: right;">
        <button class="btn btn-outline btn-sm" onclick="editPermit('${p.permitNo}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deletePermit('${p.permitNo}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 4. CREATE: Buksan ang Add Modal (May auto-fill dates: Issue=Today, Exp=1 year later)
function openAddModal() {
  document.getElementById('permit-form').reset();
  document.getElementById('modal-title').textContent = 'Issue New Permit';
  document.getElementById('edit-id').value = '';

  // Auto-generate Permit Number (hal. LIC-2026-452)
  const randNum = Math.floor(100 + Math.random() * 900);
  document.getElementById('p-no').value = `LIC-2026-${randNum}`;

  // Issue date: Ngayon
  const today = new Date();
  document.getElementById('p-issue').value = today.toISOString().split('T')[0];

  // Expiration date: Eksaktong 1 taon mula ngayon
  const nextYear = new Date();
  nextYear.setFullYear(today.getFullYear() + 1);
  document.getElementById('p-exp').value = nextYear.toISOString().split('T')[0];

  document.getElementById('p-status').value = 'Active';
  document.getElementById('permit-modal').classList.add('show');
}

// 5. UPDATE: Buksan ang Edit Modal
function editPermit(permitNo) {
  const p = permits.find(x => x.permitNo === permitNo);
  if (!p) return;

  document.getElementById('modal-title').textContent = 'Edit / Renew Permit';
  document.getElementById('edit-id').value = p.permitNo;
  document.getElementById('p-no').value = p.permitNo;
  document.getElementById('p-ffid').value = p.ffId || '';
  document.getElementById('p-name').value = p.ffName;
  document.getElementById('p-type').value = p.type;
  document.getElementById('p-issue').value = p.issueDate || '';
  document.getElementById('p-exp').value = p.expDate;
  document.getElementById('p-status').value = p.status;

  document.getElementById('permit-modal').classList.add('show');
}

// 6. Isara ang Modal
function closeModal() {
  document.getElementById('permit-modal').classList.remove('show');
}

// 7. DELETE: Burahin ang Permit record
function deletePermit(permitNo) {
  if (confirm(`Sigurado ka bang nais mong tanggalin ang permit #${permitNo}?`)) {
    permits = permits.filter(p => p.permitNo !== permitNo);
    saveToStorage();
    renderTable();
    showToastNotification('Permit record deleted');
  }
}

// 8. SAVE: Form Submission handler (Create o Update)
document.getElementById('permit-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;

  const payload = {
    permitNo: document.getElementById('p-no').value,
    ffId: document.getElementById('p-ffid').value.trim(),
    ffName: document.getElementById('p-name').value.trim(),
    type: document.getElementById('p-type').value,
    issueDate: document.getElementById('p-issue').value,
    expDate: document.getElementById('p-exp').value,
    status: document.getElementById('p-status').value
  };

  if (editId) {
    // Edit existing
    const idx = permits.findIndex(p => p.permitNo === editId);
    if (idx !== -1) permits[idx] = payload;
    showToastNotification('Permit updated successfully');
  } else {
    // Add new
    permits.unshift(payload);
    showToastNotification('New permit issued successfully');
  }

  saveToStorage();
  closeModal();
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

// Event Listeners para sa Search at Dropdown Filters
document.getElementById('search-input').addEventListener('input', renderTable);
document.getElementById('status-filter').addEventListener('change', renderTable);
document.getElementById('type-filter').addEventListener('change', renderTable);

// Auto load
document.addEventListener('DOMContentLoaded', loadPermits);