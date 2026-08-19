// Siguraduhing naka-login
checkAuth();

const SETTINGS_KEY = 'FMIS_SETTINGS_DATA';
const CUSTOM_AUTH_KEY = 'FMIS_CUSTOM_CREDENTIALS';

// 1. I-load ang mga kasalukuyang settings pagkabukas ng page
document.addEventListener('DOMContentLoaded', () => {
  // Kunin ang settings mula sa localStorage o mag-fallback sa default
  const savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');

  document.getElementById('set-sys-name').value = savedSettings.sysName || "Fisheries Regulatory MIS";
  document.getElementById('set-office-name').value = savedSettings.officeName || "Municipal Agriculture & Fisheries Regulatory Office";
  document.getElementById('set-muni-loc').value = savedSettings.muniLoc || "Coastal Municipal District, Sector 1";
  document.getElementById('set-contact-email').value = savedSettings.contactEmail || "fisheries.office@gov.ph";

  // I-display ang login timestamp ng admin
  const authUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUTH) || '{}');
  if (authUser.loginTime) {
    const d = new Date(authUser.loginTime);
    document.getElementById('session-timestamp').textContent = d.toLocaleString();
  }
});

// 2. I-save ang Office Details
document.getElementById('office-settings-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const settingsPayload = {
    sysName: document.getElementById('set-sys-name').value.trim(),
    officeName: document.getElementById('set-office-name').value.trim(),
    muniLoc: document.getElementById('set-muni-loc').value.trim(),
    contactEmail: document.getElementById('set-contact-email').value.trim()
  };

  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settingsPayload));
  showToastNotification('Office parameters saved successfully');
});

// 3. I-update ang Admin Password
document.getElementById('security-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const newPass = document.getElementById('new-pass').value.trim();
  const confirmPass = document.getElementById('confirm-pass').value.trim();

  if (!newPass) {
    alert('Maglagay ng bagong password!');
    return;
  }

  if (newPass.length < 6) {
    alert('Ang password ay dapat hindi bababa sa 6 characters.');
    return;
  }

  if (newPass !== confirmPass) {
    alert('Hindi magkatugma ang Bagong Password at Confirm Password!');
    return;
  }

  // I-save ang bagong credentials sa localStorage
  const credentials = {
    username: 'admin',
    password: newPass
  };
  localStorage.setItem(CUSTOM_AUTH_KEY, JSON.stringify(credentials));

  document.getElementById('new-pass').value = '';
  document.getElementById('confirm-pass').value = '';

  showToastNotification('Password successfully updated! Gamitin ito sa susunod na login.');
});

// Toast notification helper
function showToastNotification(msg) {
  let toast = document.querySelector('.toast-container');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-container';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<div class="toast">⚙️ ${msg}</div>`;
  setTimeout(() => { toast.innerHTML = ''; }, 3000);
}