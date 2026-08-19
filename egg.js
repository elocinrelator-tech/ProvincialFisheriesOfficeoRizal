// Siguraduhing naka-login
checkAuth();

let eggRecords = [];

// 1. I-load ang records mula sa localStorage
function loadEggData() {
  eggRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.EGG) || '[]');
  updateStatistics();
  renderTable();
}

// 2. I-save pabalik sa localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEYS.EGG, JSON.stringify(eggRecords));
}

// 3. Kalkulahin ang Statistics
function updateStatistics() {
  const totalEggs = eggRecords.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const completed = eggRecords.filter(item => item.status === 'Completed').length;
  const inTransit = eggRecords.filter(item => item.status === 'In Transit').length;
  
  // Bilang ng unique recipients
  const uniqueRecipients = new Set(eggRecords.map(item => item.recipient.trim().toLowerCase())).size;

  document.getElementById('stat-total-eggs').textContent = totalEggs.toLocaleString();
  document.getElementById('stat-completed-batches').textContent = completed;
  document.getElementById('stat-intransit-batches').textContent = inTransit;
  document.getElementById('stat-total-recipients').textContent = uniqueRecipients;
}

// 4. I-render ang Table kasama ang Search at Filters
function renderTable() {
  const tbody = document.getElementById('egg-tbody');
  const search = document.getElementById('search-input').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;
  const purposeFilter = document.getElementById('purpose-filter').value;

  tbody.innerHTML = '';

  const filtered = eggRecords.filter(e => {
    const matchesSearch = (e.distId && e.distId.toLowerCase().includes(search)) ||
                          (e.recipient && e.recipient.toLowerCase().includes(search)) ||
                          (e.purpose && e.purpose.toLowerCase().includes(search));

    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    const matchesPurpose = purposeFilter === 'ALL' || e.purpose === purposeFilter;

    return matchesSearch && matchesStatus && matchesPurpose;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">No distribution logs found.</td></tr>`;
    return;
  }

  filtered.forEach(e => {
    const tr = document.createElement('tr');
    
    // Status Badge Styling
    let badgeClass = 'badge-active';
    if (e.status === 'In Transit') badgeClass = 'badge-pending';
    if (e.status === 'Pending Dispatch') badgeClass = 'badge-inactive';

    tr.innerHTML = `
      <td><strong>${e.distId}</strong></td>
      <td>${e.recipient}</td>
      <td>${e.date}</td>
      <td><strong>${Number(e.quantity).toLocaleString()}</strong></td>
      <td>${e.purpose}</td>
      <td><span class="badge ${badgeClass}">${e.status}</span></td>
      <td>${e.remarks || '-'}</td>
      <td style="text-align: right;">
        <button class="btn btn-outline btn-sm" onclick="editEgg('${e.distId}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEgg('${e.distId}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 5. CREATE: Buksan ang Add Modal
function openAddModal() {
  document.getElementById('egg-form').reset();
  document.getElementById('modal-title').textContent = 'Record Egg Distribution';
  document.getElementById('edit-id').value = '';

  // Auto-generate ID: hal. EGG-2026-48
  const randNum = Math.floor(10 + Math.random() * 90);
  document.getElementById('e-id').value = `EGG-2026-${randNum}`;

  // Default date = Today
  document.getElementById('e-date').value = new Date().toISOString().split('T')[0];

  document.getElementById('egg-modal').classList.add('show');
}

// 6. UPDATE: Buksan ang Edit Modal
function editEgg(distId) {
  const item = eggRecords.find(x => x.distId === distId);
  if (!item) return;

  document.getElementById('modal-title').textContent = 'Edit Distribution Log';
  document.getElementById('edit-id').value = item.distId;
  document.getElementById('e-id').value = item.distId;
  document.getElementById('e-date').value = item.date;
  document.getElementById('e-recip').value = item.recipient;
  document.getElementById('e-qty').value = item.quantity;
  document.getElementById('e-purpose').value = item.purpose;
  document.getElementById('e-status').value = item.status;
  document.getElementById('e-remarks').value = item.remarks || '';

  document.getElementById('egg-modal').classList.add('show');
}

// 7. Isara ang Modal
function closeModal() {
  document.getElementById('egg-modal').classList.remove('show');
}

// 8. DELETE: Burahin ang entry
function deleteEgg(distId) {
  if (confirm(`Sigurado ka bang nais mong tanggalin ang distribution log #${distId}?`)) {
    eggRecords = eggRecords.filter(x => x.distId !== distId);
    saveToStorage();
    updateStatistics();
    renderTable();
    showToastNotification('Distribution record deleted');
  }
}

// 9. SAVE: Form Submit Handler (Add / Edit)
document.getElementById('egg-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;

  const payload = {
    distId: document.getElementById('e-id').value,
    date: document.getElementById('e-date').value,
    recipient: document.getElementById('e-recip').value.trim(),
    quantity: parseInt(document.getElementById('e-qty').value, 10),
    purpose: document.getElementById('e-purpose').value,
    status: document.getElementById('e-status').value,
    remarks: document.getElementById('e-remarks').value.trim()
  };

  if (editId) {
    // Edit existing
    const idx = eggRecords.findIndex(x => x.distId === editId);
    if (idx !== -1) eggRecords[idx] = payload;
    showToastNotification('Distribution log updated');
  } else {
    // Add new
    eggRecords.unshift(payload);
    showToastNotification('New distribution recorded');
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
document.getElementById('purpose-filter').addEventListener('change', renderTable);

// Auto load
document.addEventListener('DOMContentLoaded', loadEggData);