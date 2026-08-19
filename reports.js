// Siguraduhing naka-login
checkAuth();

let currentReportData = [];
let currentHeaders = [];
let currentReportName = "Fisherfolk_Registry";

// 1. I-generate ang report batay sa piniling module
function generateReport() {
  const type = document.getElementById('report-type').value;
  const thead = document.getElementById('report-thead');
  const tbody = document.getElementById('report-tbody');
  const titleHeading = document.getElementById('report-title-heading');
  const dateHeading = document.getElementById('report-date-generated');
  const totalCount = document.getElementById('report-total-count');
  const customStat = document.getElementById('report-custom-stat');

  // Petsa ng generation
  const today = new Date();
  dateHeading.textContent = `Official Summary Generated on: ${today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at ${today.toLocaleTimeString()}`;

  thead.innerHTML = '';
  tbody.innerHTML = '';

  // 👥 MODULE 1: FISHERFOLK
  if (type === 'fisherfolk') {
    titleHeading.textContent = 'Municipal Fisherfolk Master Registry Report';
    currentReportName = 'Fisherfolk_Master_Registry';
    currentReportData = JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHERFOLK) || '[]');
    currentHeaders = ['Fisherfolk ID', 'Full Name', 'Residential Address', 'Contact Number', 'Fishing Area', 'Status', 'Registration Date'];

    thead.innerHTML = `<tr>${currentHeaders.map(h => `<th>${h}</th>`).join('')}</tr>`;
    
    currentReportData.forEach(r => {
      tbody.innerHTML += `
        <tr>
          <td><strong>${r.id}</strong></td>
          <td>${r.name}</td>
          <td>${r.address}</td>
          <td>${r.contact}</td>
          <td>${r.area || 'Municipal Waters Area 1'}</td>
          <td><span class="badge ${r.status === 'Active' ? 'badge-active' : 'badge-inactive'}">${r.status}</span></td>
          <td>${r.regDate}</td>
        </tr>
      `;
    });

    customStat.innerHTML = `<strong>Active Members:</strong> ${currentReportData.filter(x => x.status === 'Active').length}`;
  }

  // 📜 MODULE 2: PERMITS
  else if (type === 'permits') {
    titleHeading.textContent = 'Permits & Licenses Regulatory Compliance Report';
    currentReportName = 'Permits_Licenses_Report';
    currentReportData = JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMITS) || '[]');
    currentHeaders = ['Permit Number', 'Fisherfolk ID', 'Licensee Name', 'Permit Type', 'Issue Date', 'Expiration Date', 'Status'];

    thead.innerHTML = `<tr>${currentHeaders.map(h => `<th>${h}</th>`).join('')}</tr>`;

    currentReportData.forEach(p => {
      let badge = 'badge-active';
      if (p.status === 'Expired') badge = 'badge-expired';
      if (p.status === 'Pending Renewal') badge = 'badge-pending';

      tbody.innerHTML += `
        <tr>
          <td><strong>${p.permitNo}</strong></td>
          <td>${p.ffId || '-'}</td>
          <td>${p.ffName}</td>
          <td>${p.type}</td>
          <td>${p.issueDate || '-'}</td>
          <td>${p.expDate}</td>
          <td><span class="badge ${badge}">${p.status}</span></td>
        </tr>
      `;
    });

    customStat.innerHTML = `<strong>Active Clearances:</strong> ${currentReportData.filter(x => x.status === 'Active').length}`;
  }

  // ⚖️ MODULE 3: FISH CATCH
  else if (type === 'catch') {
    titleHeading.textContent = 'Daily Fish Catch & Production Ledger Report';
    currentReportName = 'Fish_Catch_Production';
    currentReportData = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATCH) || '[]');
    currentHeaders = ['Catch ID', 'Date', 'Fisherfolk Name', 'Species', 'Quantity (kg)', 'Fishing Area', 'Method Used'];

    thead.innerHTML = `<tr>${currentHeaders.map(h => `<th>${h}</th>`).join('')}</tr>`;

    let totalWeight = 0;
    currentReportData.forEach(c => {
      totalWeight += Number(c.quantity || 0);
      tbody.innerHTML += `
        <tr>
          <td><strong>${c.catchId}</strong></td>
          <td>${c.date}</td>
          <td>${c.ffName}</td>
          <td>${c.species}</td>
          <td><strong>${Number(c.quantity).toFixed(1)} kg</strong></td>
          <td>${c.area || 'Municipal Waters Area 1'}</td>
          <td>${c.method || 'Handline'}</td>
        </tr>
      `;
    });

    customStat.innerHTML = `<strong>Total Harvest Volume:</strong> ${totalWeight.toFixed(1)} kg`;
  }

  // 🥚 MODULE 4: EGG DISTRIBUTION
  else if (type === 'egg') {
    titleHeading.textContent = 'Egg & Fingerling Restocking Dispersal Report';
    currentReportName = 'Egg_Fingerling_Dispersal';
    currentReportData = JSON.parse(localStorage.getItem(STORAGE_KEYS.EGG) || '[]');
    currentHeaders = ['Distribution ID', 'Recipient / Beneficiary', 'Date', 'Quantity (Fry/Eggs)', 'Purpose', 'Status', 'Remarks'];

    thead.innerHTML = `<tr>${currentHeaders.map(h => `<th>${h}</th>`).join('')}</tr>`;

    let totalFry = 0;
    currentReportData.forEach(e => {
      totalFry += Number(e.quantity || 0);
      tbody.innerHTML += `
        <tr>
          <td><strong>${e.distId}</strong></td>
          <td>${e.recipient}</td>
          <td>${e.date}</td>
          <td><strong>${Number(e.quantity).toLocaleString()}</strong></td>
          <td>${e.purpose}</td>
          <td><span class="badge ${e.status === 'Completed' ? 'badge-active' : 'badge-pending'}">${e.status}</span></td>
          <td>${e.remarks || '-'}</td>
        </tr>
      `;
    });

    customStat.innerHTML = `<strong>Total Dispersed:</strong> ${totalFry.toLocaleString()} units`;
  }

  // 🚤 MODULE 5: BOAT & EQUIPMENT
  else if (type === 'equipment') {
    titleHeading.textContent = 'Municipal Vessel & Equipment Inventory Report';
    currentReportName = 'Vessel_Equipment_Inventory';
    currentReportData = JSON.parse(localStorage.getItem(STORAGE_KEYS.EQUIPMENT) || '[]');
    currentHeaders = ['Equipment ID', 'Registration No', 'Owner Name', 'Vessel Type', 'Status', 'Reg Date'];

    thead.innerHTML = `<tr>${currentHeaders.map(h => `<th>${h}</th>`).join('')}</tr>`;

    currentReportData.forEach(eq => {
      tbody.innerHTML += `
        <tr>
          <td><strong>${eq.eqId}</strong></td>
          <td><strong>${eq.regNo}</strong></td>
          <td>${eq.owner}</td>
          <td>${eq.type}</td>
          <td><span class="badge ${eq.status === 'Operational' ? 'badge-active' : 'badge-expired'}">${eq.status}</span></td>
          <td>${eq.regDate || '-'}</td>
        </tr>
      `;
    });

    customStat.innerHTML = `<strong>Operational Vessels:</strong> ${currentReportData.filter(x => x.status === 'Operational').length}`;
  }

  // 🔍 MODULE 6: INSPECTIONS
  else if (type === 'inspections') {
    titleHeading.textContent = 'Field Inspection & Coastal Compliance Report';
    currentReportName = 'Inspection_Compliance_Report';
    currentReportData = JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]');
    currentHeaders = ['Inspection ID', 'Date', 'Fisherfolk Name', 'Location', 'Lead Inspector', 'Findings', 'Status'];

    thead.innerHTML = `<tr>${currentHeaders.map(h => `<th>${h}</th>`).join('')}</tr>`;

    currentReportData.forEach(i => {
      let badge = 'badge-active';
      if (i.status === 'Warning') badge = 'badge-pending';
      if (i.status === 'Failed') badge = 'badge-expired';

      tbody.innerHTML += `
        <tr>
          <td><strong>${i.inspId}</strong></td>
          <td>${i.date}</td>
          <td>${i.ffName}</td>
          <td>${i.location}</td>
          <td>${i.inspector}</td>
          <td>${i.findings}</td>
          <td><span class="badge ${badge}">${i.status}</span></td>
        </tr>
      `;
    });

    customStat.innerHTML = `<strong>Compliant (Passed):</strong> ${currentReportData.filter(x => x.status === 'Passed').length}`;
  }

  totalCount.textContent = currentReportData.length;

  if (currentReportData.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${currentHeaders.length}" style="text-align:center; padding:30px; color:var(--text-muted);">No records found in this dataset.</td></tr>`;
  }
}

// 2. CSV EXPORT ENGINE
function exportToCSV() {
  if (!currentReportData || currentReportData.length === 0) {
    showToastNotification('No data available to export');
    return;
  }

  // Gumawa ng CSV Header Line
  let csvContent = '\uFEFF' + currentHeaders.join(',') + '\n';

  // I-convert ang bawat row sa CSV row
  currentReportData.forEach(row => {
    const values = Object.values(row).map(val => {
      let cleaned = (val === null || val === undefined) ? '' : val.toString();
      // I-escape ang quotes at lagyan ng double quotes kung may comma
      cleaned = cleaned.replace(/"/g, '""');
      return `"${cleaned}"`;
    });
    csvContent += values.join(',') + '\n';
  });

  // Gumawa ng downloadable Blob
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  const todayStr = new Date().toISOString().split('T')[0];
  link.setAttribute('href', url);
  link.setAttribute('download', `${currentReportName}_${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToastNotification('CSV file downloaded successfully');
}

// Toast notification helper
function showToastNotification(msg) {
  let toast = document.querySelector('.toast-container');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-container';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<div class="toast">📥 ${msg}</div>`;
  setTimeout(() => { toast.innerHTML = ''; }, 3000);
}

// Event Listener para sa pagpalit ng module dropdown
document.getElementById('report-type').addEventListener('change', generateReport);

// Auto load pagkabukas ng page
document.addEventListener('DOMContentLoaded', generateReport);