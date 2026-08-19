// ==========================================
// CENTRAL AUTH & LOCALSTORAGE INITIALIZER
// ==========================================

const STORAGE_KEYS = {
  AUTH: 'FMIS_AUTH_USER',
  FISHERFOLK: 'FMIS_FISHERFOLK',
  PERMITS: 'FMIS_PERMITS',
  CATCH: 'FMIS_CATCH_RECORDS',
  EGG: 'FMIS_EGG_DISTRIBUTION',
  EQUIPMENT: 'FMIS_EQUIPMENT',
  INSPECTIONS: 'FMIS_INSPECTIONS'
};

// 1. Initial Seed Data (Awtomatikong nilalagay kapag walang laman ang browser)
const SEED_DATA = {
  fisherfolk: [
    { id: "FF-2026-001", name: "Eduardo Dela Cruz", address: "Brgy. Poblacion 1, Coastal Zone", contact: "0917-889-1021", dob: "1978-04-12", gender: "Male", area: "Municipal Waters Area 1", status: "Active", regDate: "2026-01-15" },
    { id: "FF-2026-002", name: "Maria Santos-Reyes", address: "Brgy. San Jose Beachfront", contact: "0918-234-5678", dob: "1985-09-23", gender: "Female", area: "Estuary Zone B", status: "Active", regDate: "2026-01-20" },
    { id: "FF-2026-003", name: "Rogelio Morales", address: "Brgy. Alao Bay Shore", contact: "0920-555-8910", dob: "1972-11-05", gender: "Male", area: "Outer Reef Sector 4", status: "Inactive", regDate: "2026-02-01" },
    { id: "FF-2026-004", name: "Catalina Ramos", address: "Brgy. Fishery Point", contact: "0908-111-2233", dob: "1990-03-17", gender: "Female", area: "Municipal Waters Area 2", status: "Active", regDate: "2026-02-10" }
  ],
  permits: [
    { permitNo: "LIC-2026-081", ffId: "FF-2026-001", ffName: "Eduardo Dela Cruz", type: "Commercial Fishing Permit", issueDate: "2026-01-16", expDate: "2027-01-16", status: "Active" },
    { permitNo: "LIC-2026-082", ffId: "FF-2026-002", ffName: "Maria Santos-Reyes", type: "Small Gear & Hook License", issueDate: "2026-01-21", expDate: "2026-08-21", status: "Active" },
    { permitNo: "LIC-2025-014", ffId: "FF-2026-003", ffName: "Rogelio Morales", type: "Motorized Vessel Clearance", issueDate: "2025-01-10", expDate: "2026-01-10", status: "Expired" }
  ],
  catchRecords: [
    { catchId: "CAT-2026-101", ffId: "FF-2026-001", ffName: "Eduardo Dela Cruz", date: "2026-02-14", area: "Municipal Waters Area 1", species: "Yellowfin Tuna", quantity: 85.5, unit: "kg", method: "Handline" },
    { catchId: "CAT-2026-102", ffId: "FF-2026-002", ffName: "Maria Santos-Reyes", date: "2026-02-15", area: "Estuary Zone B", species: "Milkfish (Bangus)", quantity: 120.0, unit: "kg", method: "Gill Net" },
    { catchId: "CAT-2026-103", ffId: "FF-2026-004", ffName: "Catalina Ramos", date: "2026-02-16", area: "Municipal Waters Area 2", species: "Mackerel (Tanigue)", quantity: 64.0, unit: "kg", method: "Multiple Handline" },
    { catchId: "CAT-2026-104", ffId: "FF-2026-001", ffName: "Eduardo Dela Cruz", date: "2026-02-17", area: "Municipal Waters Area 1", species: "Roundscad (Galunggong)", quantity: 95.0, unit: "kg", method: "Gill Net" },
    { catchId: "CAT-2026-105", ffId: "FF-2026-002", ffName: "Maria Santos-Reyes", date: "2026-02-18", area: "Estuary Zone B", species: "Tilapia", quantity: 110.0, unit: "kg", method: "Fish Trap / Bubo" }
  ],
  eggDistribution: [
    { distId: "EGG-2026-01", recipient: "Eduardo Dela Cruz", date: "2026-02-02", quantity: 5000, purpose: "Tilapia Restocking", status: "Completed", remarks: "Dispersed at Sector 1 Hatchery" },
    { distId: "EGG-2026-02", recipient: "Maria Santos-Reyes", date: "2026-02-11", quantity: 8000, purpose: "Milkfish Broodstock Hatch", status: "In Transit", remarks: "Oxygenated tank delivery" }
  ],
  equipment: [
    { eqId: "EQ-2026-01", regNo: "BOAT-MUNI-091", ffId: "FF-2026-001", owner: "Eduardo Dela Cruz", type: "Motorized Banca (16 HP)", desc: "Fiberglass hull, 22ft length", status: "Operational", regDate: "2026-01-15" },
    { eqId: "EQ-2026-02", regNo: "BOAT-MUNI-044", ffId: "FF-2026-003", owner: "Rogelio Morales", type: "Non-motorized Dugout Boat", desc: "Wood boat with dual outriggers", status: "Maintenance", regDate: "2026-01-18" }
  ],
  inspections: [
    { inspId: "INS-2026-01", ffId: "FF-2026-001", ffName: "Eduardo Dela Cruz", date: "2026-02-10", location: "Sector 1 Docking Hub", inspector: "Insp. J. Bautista", findings: "Compliant net mesh size (>3cm), complete safety life vests on board.", status: "Passed", remarks: "Cleared for deep sea operations" },
    { inspId: "INS-2026-02", ffId: "FF-2026-003", ffName: "Rogelio Morales", date: "2026-02-12", location: "Alao Wharf", inspector: "Insp. A. Gomez", findings: "Expired vessel clearance registration.", status: "Warning", remarks: "Given 15 days rectification window" }
  ]
};

// 2. Initialize localStorage
function initializeLocalStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.FISHERFOLK)) localStorage.setItem(STORAGE_KEYS.FISHERFOLK, JSON.stringify(SEED_DATA.fisherfolk));
  if (!localStorage.getItem(STORAGE_KEYS.PERMITS)) localStorage.setItem(STORAGE_KEYS.PERMITS, JSON.stringify(SEED_DATA.permits));
  if (!localStorage.getItem(STORAGE_KEYS.CATCH)) localStorage.setItem(STORAGE_KEYS.CATCH, JSON.stringify(SEED_DATA.catchRecords));
  if (!localStorage.getItem(STORAGE_KEYS.EGG)) localStorage.setItem(STORAGE_KEYS.EGG, JSON.stringify(SEED_DATA.eggDistribution));
  if (!localStorage.getItem(STORAGE_KEYS.EQUIPMENT)) localStorage.setItem(STORAGE_KEYS.EQUIPMENT, JSON.stringify(SEED_DATA.equipment));
  if (!localStorage.getItem(STORAGE_KEYS.INSPECTIONS)) localStorage.setItem(STORAGE_KEYS.INSPECTIONS, JSON.stringify(SEED_DATA.inspections));
}

// 3. Security Guard (Proteksyon sa mga pages)
function checkAuth() {
  const user = localStorage.getItem(STORAGE_KEYS.AUTH);
  const path = window.location.pathname;
  const isLoginPage = path.endsWith('index.html') || path.endsWith('/') || path === '';

  // Kung walang login at nagbubukas ng dashboard/ibang page -> balik sa login
  if (!user && !isLoginPage) {
    window.location.href = 'index.html';
  }
  // Kung naka-login na tapos binuksan ang index.html -> diretso sa dashboard
  if (user && isLoginPage) {
    window.location.href = 'dashboard.html';
  }
}

// 4. Logout Function
function handleLogout() {
  localStorage.removeItem(STORAGE_KEYS.AUTH);
  window.location.href = 'index.html';
}

// 5. Automatic Event Listeners para sa Login Page Form
document.addEventListener('DOMContentLoaded', () => {
  // Patakbuhin ang auth check
  checkAuth();

  const form = document.getElementById('login-form');
  const userIn = document.getElementById('username');
  const passIn = document.getElementById('password');
  const alertBox = document.getElementById('login-alert');
  const alertText = document.getElementById('login-alert-text');
  const togglePwBtn = document.getElementById('toggle-pw-btn');

  // Show/Hide Password button
  if (togglePwBtn && passIn) {
    togglePwBtn.addEventListener('click', () => {
      if (passIn.type === 'password') {
        passIn.type = 'text';
        togglePwBtn.textContent = 'Hide';
      } else {
        passIn.type = 'password';
        togglePwBtn.textContent = 'Show';
      }
    });
  }

  // Handle Form Submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault(); // Pipigilan ang page reload

      const username = userIn.value.trim();
      const password = passIn.value.trim();

      // Check credentials
     // Kunin kung may pinalitang custom password sa Settings
const customCreds = JSON.parse(localStorage.getItem('FMIS_CUSTOM_CREDENTIALS') || 'null');
const validUser = customCreds ? customCreds.username : 'admin';
const validPass = customCreds ? customCreds.password : 'fisheries123';

if (username === validUser && password === validPass) {
        // I-save ang session
        localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify({
          username: 'admin',
          role: 'Fisheries Administrator',
          loginTime: new Date().toISOString()
        }));

        // Lipat sa dashboard
        window.location.href = 'dashboard.html';
      } else {
        // Ipakita ang error
        if (alertBox && alertText) {
          alertText.textContent = 'Invalid username or password!';
          alertBox.classList.add('show');
        } else {
          alert('Invalid username or password!');
        }
      }
    });
  }
});

// Auto-run initialization
initializeLocalStorage();