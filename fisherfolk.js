// Siguraduhing naka-login
checkAuth();

let records = [];

// 1. I-load ang mga records mula sa localStorage
function loadFisherfolk() {
  records = JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHERFOLK) || '[]');
  renderTable();
}

// 2. I-save sa localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEYS.FISHERFOLK, JSON.stringify(records));
}

// 3. I-render ang Table kasama ang Search at Filters
function renderTable() {
  const tbody = document.getElementById('fisherfolk-tbody');
  const search = document.getElementById('search-input').value.toLowerCase();
  const statusFilter = document.getElementById('status-filter').value;
  const areaFilter = document.getElementById('area-filter').value;

  tbody.innerHTML = '';

  const filtered = records.filter(r => {
    const matchesSearch = (r.name && r.name.toLowerCase().includes(search)) || 
                          (r.id && r.id.toLowerCase().includes(search)) || 
                          (r.address && r.address.toLowerCase().includes(search));
    const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
    const matchesArea = areaFilter === 'ALL' || (r.area && r.area === areaFilter);

    return matchesSearch && matchesStatus && matchesArea;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--text-muted);">No fisherfolk records found.</td></tr>`;
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement('tr');
    const badge = item.status === 'Active' ? 'badge-active' : 'badge-inactive';

    tr.innerHTML = `
      <td><strong>${item.id}</strong></td>
      <td>${item.name}</td>
      <td>${item.address}</td>
      <td>${item.contact}</td>
      <td>${item.area || 'Municipal Waters Area 1'}</td>
      <td><span class="badge ${badge}">${item.status}</span></td>
      <td>${item.regDate}</td>
      <td style="text-align: right;">
        <button class="btn btn-outline btn-sm" onclick="editRecord('${item.id}')">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteRecord('${item.id}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// 4. CREATE: Buksan ang Add Modal
function openAddModal() {
  document.getElementById('ff-form').reset();
  document.getElementById('modal-title').textContent = 'Register Fisherfolk';
  document.getElementById('edit-id').value = '';

  // Auto-generate ID: hal. FF-2026-784
  const randomNum = Math.floor(100 + Math.random() * 900);
  document.getElementById('ff-id').value = `FF-2026-${randomNum}`;

  // Default date: ngayong araw
  document.getElementById('ff-regdate').value = new Date().toISOString().split('T')[0];

  document.getElementById('ff-modal').classList.add('show');
}

// 5. UPDATE: Buksan ang Edit Modal at i-populate ang mga input
function editRecord(id) {
  const item = records.find(r => r.id === id);
  if (!item) return;

  document.getElementById('modal-title').textContent = 'Edit Fisherfolk Details';
  document.getElementById('edit-id').value = item.id;
  document.getElementById('ff-id').value = item.id;
  document.getElementById('ff-name').value = item.name;
  document.getElementById('ff-address').value = item.address;
  document.getElementById('ff-contact').value = item.contact;
  document.getElementById('ff-dob').value = item.dob || '';
  document.getElementById('ff-gender').value = item.gender || 'Male';
  document.getElementById('ff-area').value = item.area || 'Municipal Waters Area 1';
  document.getElementById('ff-status').value = item.status || 'Active';
  document.getElementById('ff-regdate').value = item.regDate || new Date().toISOString().split('T')[0];

  document.getElementById('ff-modal').classList.add('show');
}

// 6. Isara ang Modal
function closeModal() {
  document.getElementById('ff-modal').classList.remove('show');
}

// 7. DELETE: Burahin ang record
function deleteRecord(id) {
  if (confirm(`Sigurado ka bang nais mong tanggalin ang record na ${id}?`)) {
    records = records.filter(r => r.id !== id);
    saveToStorage();
    renderTable();
    showToastNotification('Record deleted successfully');
  }
}

// 8. SAVE (Create / Update handler)
document.getElementById('ff-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('edit-id').value;

  const payload = {
    id: document.getElementById('ff-id').value,
    name: document.getElementById('ff-name').value.trim(),
    address: document.getElementById('ff-address').value.trim(),
    contact: document.getElementById('ff-contact').value.trim(),
    dob: document.getElementById('ff-dob').value,
    gender: document.getElementById('ff-gender').value,
    area: document.getElementById('ff-area').value,
    status: document.getElementById('ff-status').value,
    regDate: document.getElementById('ff-regdate').value
  };

  if (editId) {
    // Update existing
    const idx = records.findIndex(r => r.id === editId);
    if (idx !== -1) records[idx] = payload;
    showToastNotification('Fisherfolk updated successfully');
  } else {
    // Add new (sa unahan ilalagay)
    records.unshift(payload);
    showToastNotification('New fisherfolk registered');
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

// Event Listeners sa search at filter dropdowns
document.getElementById('search-input').addEventListener('input', renderTable);
document.getElementById('status-filter').addEventListener('change', renderTable);
document.getElementById('area-filter').addEventListener('change', renderTable);

// Auto load
document.addEventListener('DOMContentLoaded', loadFisherfolk);