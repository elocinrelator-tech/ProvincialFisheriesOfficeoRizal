// Siguraduhing naka-login
checkAuth();

// 1. Kalkulahin ang Storage Usage at Bilang ng Records
function updateStorageMetrics() {
  const fisherfolk = JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHERFOLK) || '[]');
  const permits = JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMITS) || '[]');
  const catchRecords = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATCH) || '[]');
  const eggDist = JSON.parse(localStorage.getItem(STORAGE_KEYS.EGG) || '[]');
  const equipment = JSON.parse(localStorage.getItem(STORAGE_KEYS.EQUIPMENT) || '[]');
  const inspections = JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]');

  const totalCount = fisherfolk.length + permits.length + catchRecords.length + 
                     eggDist.length + equipment.length + inspections.length;

  // Tantyahin ang nagamit na storage sa Kilobytes (KB)
  let totalBytes = 0;
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      totalBytes += (localStorage[key].length + key.length) * 2; // UTF-16 approximation
    }
  }
  const sizeInKB = (totalBytes / 1024).toFixed(2);

  document.getElementById('stat-total-records').textContent = totalCount;
  document.getElementById('stat-storage-size').textContent = `${sizeInKB} KB`;
}

// 2. EXPORT: Kunin ang lahat ng data sa localStorage at i-save bilang .json file
function exportJSONBackup() {
  const backupPayload = {
    system: "Fisheries Regulatory Management Information System (MIS)",
    version: "1.0-prototype",
    exportTimestamp: new Date().toISOString(),
    exportDateFormatted: new Date().toLocaleString(),
    data: {
      fisherfolk: JSON.parse(localStorage.getItem(STORAGE_KEYS.FISHERFOLK) || '[]'),
      permits: JSON.parse(localStorage.getItem(STORAGE_KEYS.PERMITS) || '[]'),
      catchRecords: JSON.parse(localStorage.getItem(STORAGE_KEYS.CATCH) || '[]'),
      eggDistribution: JSON.parse(localStorage.getItem(STORAGE_KEYS.EGG) || '[]'),
      equipment: JSON.parse(localStorage.getItem(STORAGE_KEYS.EQUIPMENT) || '[]'),
      inspections: JSON.parse(localStorage.getItem(STORAGE_KEYS.INSPECTIONS) || '[]')
    }
  };

  // I-convert sa formatted JSON string
  const jsonString = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
  
  const todayStr = new Date().toISOString().split('T')[0];
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", jsonString);
  downloadAnchor.setAttribute("download", `FisheriesMIS_SystemBackup_${todayStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();

  showToastNotification('Full JSON backup downloaded successfully');
}

// 3. RESTORE: Magbasa ng .json file at i-save pabalik sa localStorage
function restoreJSONBackup() {
  const fileInput = document.getElementById('backup-file-input');
  const file = fileInput.files[0];

  if (!file) {
    showToastNotification('Pumili muna ng .json backup file!');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const parsedData = JSON.parse(event.target.result);

      // Validation: Siguraduhing may data object
      const data = parsedData.data || parsedData;

      if (data.fisherfolk) localStorage.setItem(STORAGE_KEYS.FISHERFOLK, JSON.stringify(data.fisherfolk));
      if (data.permits) localStorage.setItem(STORAGE_KEYS.PERMITS, JSON.stringify(data.permits));
      if (data.catchRecords) localStorage.setItem(STORAGE_KEYS.CATCH, JSON.stringify(data.catchRecords));
      if (data.eggDistribution) localStorage.setItem(STORAGE_KEYS.EGG, JSON.stringify(data.eggDistribution));
      if (data.equipment) localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(data.equipment));
      if (data.inspections) localStorage.setItem(STORAGE_KEYS.INSPECTIONS, JSON.stringify(data.inspections));

      showToastNotification('System data restored successfully!');
      updateStorageMetrics();

      // I-refresh makalipas ang 1.5 seconds para makita ang bagong data
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (err) {
      alert('Error: Hindi wastong JSON format ang napiling file.');
    }
  };

  reader.readAsText(file);
}

// 4. FACTORY RESET: Ibalik sa default demo seed data
function factoryResetSystem() {
  const confirmFirst = confirm("BABALA: Sigurado ka bang nais mong ibalik ang system sa default seed data? Mabubura ang lahat ng bagong idinagdag na records.");
  if (!confirmFirst) return;

  const confirmSecond = confirm("IKALAWANG KUMPIRMASYON: Hindi na maibabalik ang kasalukuyang data maliban kung nakapag-download ka ng JSON backup. Ituloy?");
  if (confirmSecond) {
    // Linisin ang localStorage at i-initialize muli ang default seed data
    localStorage.clear();
    initializeLocalStorage();

    // I-maintain ang login status ng admin
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify({
      username: 'admin',
      role: 'Administrator',
      loginTime: new Date().toISOString()
    }));

    showToastNotification('System successfully reset to default factory data');
    updateStorageMetrics();

    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1200);
  }
}

// Toast notification helper
function showToastNotification(msg) {
  let toast = document.querySelector('.toast-container');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-container';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<div class="toast">💾 ${msg}</div>`;
  setTimeout(() => { toast.innerHTML = ''; }, 3000);
}

// Auto load pagkabukas ng page
document.addEventListener('DOMContentLoaded', updateStorageMetrics);