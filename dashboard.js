// Siguraduhing naka-login bago makapasok
checkAuth();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Petsa sa Top Header
  const datePill = document.getElementById('current-date-pill');
  if (datePill) {
    const today = new Date();
    datePill.textContent = `🗓️ ${today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }

  // 2. Kunin ang mga datos mula sa localStorage
  const fisherfolk = JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHERFOLK) || '[]');
  const permits = JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMITS) || '[]');
  const catchRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATCH) || '[]');
  const eggDist = JSON.parse(localStorage.getItem(STORAGE_KEYS.EGG) || '[]');
  const inspections = JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]');

  // 3. I-update ang Summary Counter Cards
  document.getElementById('stat-fisherfolk').textContent = fisherfolk.length;
  document.getElementById('stat-permits').textContent = permits.filter(p => p.status === 'Active').length;

  const totalKg = catchRecords.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  document.getElementById('stat-catch').textContent = `${totalKg.toLocaleString()} kg`;

  const totalEggs = eggDist.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  document.getElementById('stat-egg').textContent = totalEggs.toLocaleString();

  document.getElementById('stat-inspections').textContent = inspections.length;

  // 4. I-render ang Pure CSS Bar Chart para sa Daily Catch
  const chartWrap = document.getElementById('bar-chart-wrap');
  if (chartWrap) {
    chartWrap.innerHTML = '';
    if (catchRecords.length === 0) {
      chartWrap.innerHTML = '<p style="margin:auto; color:var(--text-muted);">No catch records yet.</p>';
    } else {
      const maxVal = Math.max(...catchRecords.map(c => Number(c.quantity)), 50);
      catchRecords.slice(-6).forEach(c => {
        const heightPct = Math.round((Number(c.quantity) / maxVal) * 100);
        const col = document.createElement('div');
        col.className = 'bar-column';
        col.innerHTML = `
          <div class="bar-fill" style="height: ${heightPct}%;" data-val="${c.quantity} ${c.unit || 'kg'}"></div>
          <span class="bar-label">${c.species}</span>
        `;
        chartWrap.appendChild(col);
      });
    }
  }

  // 5. I-render ang Recent Permits Table
  const tbody = document.getElementById('dashboard-permits-tbody');
  if (tbody) {
    tbody.innerHTML = '';
    permits.slice(0, 5).forEach(p => {
      const tr = document.createElement('tr');
      const badgeClass = p.status === 'Active' ? 'badge-active' : (p.status === 'Expired' ? 'badge-expired' : 'badge-pending');
      tr.innerHTML = `
        <td><strong>${p.permitNo}</strong></td>
        <td>${p.ffName}</td>
        <td>${p.type}</td>
        <td>${p.expDate}</td>
        <td><span class="badge ${badgeClass}">${p.status}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }
});