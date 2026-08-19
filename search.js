// Siguraduhing naka-login
checkAuth();

let activeCategory = "ALL";

// 1. Function para mag-query sa lahat ng 6 collections sa localStorage
function executeGlobalSearch() {
  const query = document.getElementById('global-search-input').value.trim().toLowerCase();
  const tbody = document.getElementById('search-results-tbody');
  const countText = document.getElementById('results-count-text');

  if (!query) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 36px;">
          Enter search terms above to query all records across the system.
        </td>
      </tr>
    `;
    countText.textContent = "Type keywords above to query the system...";
    return;
  }

  // Kunin ang lahat ng data mula sa localStorage
  const fisherfolk = JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHERFOLK) || '[]');
  const permits = JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMITS) || '[]');
  const catches = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATCH) || '[]');
  const eggDist = JSON.parse(localStorage.getItem(STORAGE_KEYS.EGG) || '[]');
  const equipment = JSON.parse(localStorage.getItem(STORAGE_KEYS.EQUIPMENT) || '[]');
  const inspections = JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]');

  const matches = [];

  // 1. Maghanap sa Fisherfolk
  fisherfolk.forEach(f => {
    if ((f.name && f.name.toLowerCase().includes(query)) ||
        (f.id && f.id.toLowerCase().includes(query)) ||
        (f.address && f.address.toLowerCase().includes(query)) ||
        (f.area && f.area.toLowerCase().includes(query))) {
      matches.push({
        category: "Fisherfolk",
        badge: "👥 Fisherfolk",
        id: f.id,
        entity: f.name,
        details: `Address: ${f.address} | Area: ${f.area || 'Zone 1'}`,
        status: f.status,
        statusType: f.status === 'Active' ? 'badge-active' : 'badge-inactive'
      });
    }
  });

  // 2. Maghanap sa Permits & Licenses
  permits.forEach(p => {
    if ((p.permitNo && p.permitNo.toLowerCase().includes(query)) ||
        (p.ffName && p.ffName.toLowerCase().includes(query)) ||
        (p.ffId && p.ffId.toLowerCase().includes(query)) ||
        (p.type && p.type.toLowerCase().includes(query))) {
      matches.push({
        category: "Permit",
        badge: "📜 Permit",
        id: p.permitNo,
        entity: p.ffName,
        details: `Type: ${p.type} | Expires: ${p.expDate}`,
        status: p.status,
        statusType: p.status === 'Active' ? 'badge-active' : (p.status === 'Expired' ? 'badge-expired' : 'badge-pending')
      });
    }
  });

  // 3. Maghanap sa Fish Catch Records
  catches.forEach(c => {
    if ((c.catchId && c.catchId.toLowerCase().includes(query)) ||
        (c.ffName && c.ffName.toLowerCase().includes(query)) ||
        (c.species && c.species.toLowerCase().includes(query)) ||
        (c.method && c.method.toLowerCase().includes(query)) ||
        (c.area && c.area.toLowerCase().includes(query))) {
      matches.push({
        category: "Catch",
        badge: "⚖️ Fish Catch",
        id: c.catchId,
        entity: c.ffName,
        details: `Species: ${c.species} (${Number(c.quantity).toFixed(1)} kg) | Method: ${c.method || 'Handline'}`,
        status: `${c.quantity} kg`,
        statusType: 'badge-active'
      });
    }
  });

  // 4. Maghanap sa Egg Distribution
  eggDist.forEach(e => {
    if ((e.distId && e.distId.toLowerCase().includes(query)) ||
        (e.recipient && e.recipient.toLowerCase().includes(query)) ||
        (e.purpose && e.purpose.toLowerCase().includes(query)) ||
        (e.remarks && e.remarks.toLowerCase().includes(query))) {
      matches.push({
        category: "Egg",
        badge: "🥚 Egg Dispersal",
        id: e.distId,
        entity: e.recipient,
        details: `Program: ${e.purpose} | Quantity: ${Number(e.quantity).toLocaleString()} units`,
        status: e.status,
        statusType: e.status === 'Completed' ? 'badge-active' : 'badge-pending'
      });
    }
  });

  // 5. Maghanap sa Boats & Equipment
  equipment.forEach(eq => {
    if ((eq.eqId && eq.eqId.toLowerCase().includes(query)) ||
        (eq.regNo && eq.regNo.toLowerCase().includes(query)) ||
        (eq.owner && eq.owner.toLowerCase().includes(query)) ||
        (eq.type && eq.type.toLowerCase().includes(query))) {
      matches.push({
        category: "Boat",
        badge: "🚤 Boat & Gear",
        id: eq.regNo || eq.eqId,
        entity: eq.owner,
        details: `Type: ${eq.type} | Specs: ${eq.desc || 'Standard'}`,
        status: eq.status,
        statusType: eq.status === 'Operational' ? 'badge-active' : 'badge-expired'
      });
    }
  });

  // 6. Maghanap sa Field Inspections
  inspections.forEach(i => {
    if ((i.inspId && i.inspId.toLowerCase().includes(query)) ||
        (i.ffName && i.ffName.toLowerCase().includes(query)) ||
        (i.inspector && i.inspector.toLowerCase().includes(query)) ||
        (i.location && i.location.toLowerCase().includes(query)) ||
        (i.findings && i.findings.toLowerCase().includes(query))) {
      matches.push({
        category: "Inspection",
        badge: "🔍 Inspection",
        id: i.inspId,
        entity: i.ffName,
        details: `Loc: ${i.location} | Inspector: ${i.inspector} | Note: ${i.findings}`,
        status: i.status,
        statusType: i.status === 'Passed' ? 'badge-active' : (i.status === 'Warning' ? 'badge-pending' : 'badge-expired')
      });
    }
  });

  // Filter batay sa piniling Category Pill
  const finalFiltered = matches.filter(item => {
    return activeCategory === "ALL" || item.category === activeCategory;
  });

  // I-update ang results counter
  countText.innerHTML = `Found <strong>${finalFiltered.length}</strong> matching records across system database for: "<em>${query}</em>"`;

  tbody.innerHTML = '';

  if (finalFiltered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 36px;">
          No matching records found for "<strong>${query}</strong>" in the selected category.
        </td>
      </tr>
    `;
    return;
  }

  // I-render ang mga tugmang rows
  finalFiltered.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="badge" style="background:#e0f2f1; color:var(--teal-accent); font-weight:700;">${item.badge}</span></td>
      <td><strong>${item.id}</strong></td>
      <td><strong>${item.entity}</strong></td>
      <td>${item.details}</td>
      <td><span class="badge ${item.statusType}">${item.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// 2. Event Listener sa Category Filter Pills
document.getElementById('category-pills').addEventListener('click', (e) => {
  if (e.target.classList.contains('filter-pill')) {
    // Alisin ang active class sa iba
    document.querySelectorAll('.filter-pill').forEach(pill => pill.classList.remove('active'));
    e.target.classList.add('active');

    activeCategory = e.target.getAttribute('data-cat');
    executeGlobalSearch();
  }
});

// 3. Event Listener habang nagta-type sa search box
document.getElementById('global-search-input').addEventListener('input', executeGlobalSearch);