// Siguraduhing naka-login
checkAuth();

let equipment = [];

// 1. I-load ang mga gamit at bangka mula sa localStorage
function loadEquipment() {
  equipment = JSON.parse(localStorage.getItem(STORAGE_KEYS.EQUIPMENT) || '[]');
  updateStatistics();
  renderTable();
}

// 2. I-save pabalik sa localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(equipment));
}

// 3. Kalkulahin ang Inventory Statistics
function updateStatistics() {
  const total = equipment.length;
  const operational = equipment.filter(e => e.status === 'Operational').length;
  const maintenance = equipment.filter(e => e.status === 'Maintenance').length;
  const decommissioned = equipment.filter(e => e.status === 'Decommissioned').length;

  document.getElementById('stat-total-boats').textContent = total;
  document.getElementById('stat-operational-boats').textContent = operational;
  document.getElementById('stat-maintenance-boats').textContent = maintenance;
  document.getElementById('stat-decommissioned-boats').textContent = decommissioned;
}

// 4. I-render ang Table kasama ang Search at Filters
function renderTable() {
  const tbody = document.getElementById('eq-tbody');
  const search = document.getElementById('search-input').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;
  const typeFilter = document.getElementById('type-filter').value;

  tbody.innerHTML = '';

  const filtered = equipment.filter(e => {
    const matchesSearch = (e.eqId && e.eqId.toLowerCase().includes(search)) ||
                          (e.regNo && e.regNo.toLowerCase().includes(search)) ||
                          (e.owner && e.owner.toLowerCase().includes(search));

    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || e.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">No boat or equipment records found.</td></tr>`;
    return;
  }

  filtered.forEach(e => {
    const tr = document.createElement('tr');
    
    // Status Badge Styling
    let badgeClass = 'badge-active';
    if (e.status === 'Maintenance') badgeClass = 'badge-pending';
    if (e.status === 'Decommissioned') badgeClass = 'badge-expired';

    tr.innerHTML = `
      <td><strong>${e.eqId}</strong></td>
      <td><strong>${e.regNo}</strong></td>
      <td>${e.owner}</td>
      <td>${e.type}</td>
      <td>${e.desc || '-'}</td>
      <td><span class="badge ${badgeClass}">${e.status}</span></td>
      <td>${e.regDate || '-'}</td>
      <td style="text-align: right;">
        <button class="btn btn-outline btn-sm" onclick="editEquipment('${e.eqId}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEquipment('${e.eqId}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 5. CREATE: Buksan ang Add Modal
function openAddModal() {
  document.getElementById('eq-form').reset();
  document.getElementById('modal-title').textContent = 'Register Vessel / Equipment';
  document.getElementById('edit-id').value = '';

  // Auto-generate ID: hal. EQ-2026-614
  const randNum = Math.floor(100 + Math.random() * 900);
  document.getElementById('eq-id').value = `EQ-2026-${randNum}`;

  // Default registration date = Today
  document.getElementById('eq-regdate').value = new Date().toISOString().split('T')[0];

  document.getElementById('eq-status').value = 'Operational';
  document.getElementById('eq-modal').classList.add('show');
}

// 6. UPDATE: Buksan ang Edit Modal
function editEquipment(eqId) {
  const e = equipment.find(x => x.eqId === eqId);
  if (!e) return;

  document.getElementById('modal-title').textContent = 'Edit Vessel Record';
  document.getElementById('edit-id').value = e.eqId;
  document.getElementById('eq-id').value = e.eqId;
  document.getElementById('eq-regno').value = e.regNo;
  document.getElementById('eq-ffid').value = e.ffId || '';
  document.getElementById('eq-owner').value = e.owner;
  document.getElementById('eq-type').value = e.type;
  document.getElementById('eq-desc').value = e.desc || '';
  document.getElementById('eq-status').value = e.status;
  document.getElementById('eq-regdate').value = e.regDate;

  document.getElementById('eq-modal').classList.add('show');
}

// 7. Isara ang Modal
function closeModal() {
  document.getElementById('eq-modal').classList.remove('show');
}

// 8. DELETE: Burahin ang equipment record
function deleteEquipment(eqId) {
  if (confirm(`Sigurado ka bang nais mong tanggalin ang boat/equipment record #${eqId}?`)) {
    equipment = equipment.filter(x => x.eqId !== eqId);
    saveToStorage();
    updateStatistics();
    renderTable();
    showToastNotification('Boat record deleted');
  }
}

// 9. SAVE: Form Submission Handler (Add / Edit)
document.getElementById('eq-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;

  const payload = {
    eqId: document.getElementById('eq-id').value,
    regNo: document.getElementById('eq-regno').value.trim(),
    ffId: document.getElementById('eq-ffid').value.trim(),
    owner: document.getElementById('eq-owner').value.trim(),
    type: document.getElementById('eq-type').value,
    desc: document.getElementById('eq-desc').value.trim(),
    status: document.getElementById('eq-status').value,
    regDate: document.getElementById('eq-regdate').value
  };

  if (editId) {
    // Edit existing
    const idx = equipment.findIndex(x => x.eqId === editId);
    if (idx !== -1) equipment[idx] = payload;
    showToastNotification('Vessel details updated');
  } else {
    // Add new
    equipment.unshift(payload);
    showToastNotification('New vessel registered');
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
document.getElementById('type-filter').addEventListener('change', renderTable);

// Auto load
document.addEventListener('DOMContentLoaded', loadEquipment);