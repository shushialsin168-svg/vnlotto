// --- DATABASE INITIALIZATION ---
const DB_KEY = 'lotto_pro_db';
const DEFAULT_DB = [
    { id: "ADMIN", pass: "ADMIN123", role: "admin", active: true, logs: [] },
    { id: "USER001", pass: "123", role: "user", active: true, logs: ["ទិញ 10 សន្លឹក"] }
];

// Load from LocalStorage or use Default
let db = JSON.parse(localStorage.getItem(DB_KEY)) || DEFAULT_DB;

// --- CORE SAVE FUNCTION ---
function saveDb() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
}

// --- LOGIN LOGIC ---
function handleLogin() {
    const userVal = document.getElementById('usernameInput').value.trim().toUpperCase();
    const passVal = document.getElementById('passwordInput').value.trim();
    
    const account = db.find(u => u.id === userVal && u.pass === passVal);

    if (account) {
        if (!account.active) {
            showError("គណនីរបស់អ្នកត្រូវបានផ្អាក!");
            return;
        }

        document.getElementById('login-screen').classList.add('hidden');
        
        if (account.role === 'admin') {
            document.getElementById('admin-panel').classList.remove('hidden');
            renderAdminDashboard();
        } else {
            document.getElementById('main-content').classList.remove('hidden');
            const userDisplay = document.getElementById('displayUsername');
            if (userDisplay) userDisplay.innerText = account.id;
        }
    } else {
        showError("ឈ្មោះអ្នកប្រើប្រាស់ ឬ លេខសម្ងាត់មិនត្រឹមត្រូវ!");
    }
}

// --- ADMIN DASHBOARD ---
function renderAdminDashboard() {
    const tbody = document.getElementById('adminTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = "";
    let activeCount = 0;
    let blockedCount = 0;

    db.filter(u => u.role !== 'admin').forEach(user => {
        if (user.active) activeCount++; else blockedCount++;

        tbody.innerHTML += `
            <tr class="hover:bg-white/[0.02] transition-all border-b border-white/5">
                <td class="p-8">
                    <p class="font-black text-white text-lg uppercase">${user.id}</p>
                    <div class="flex items-center gap-2 mt-1">
                        <span class="text-[10px] text-gray-500 font-bold">PASS:</span>
                        <input type="text" value="${user.pass}" 
                            onchange="updatePassword('${user.id}', this.value)"
                            class="bg-transparent border-b border-white/10 text-xs text-orange-400 focus:outline-none focus:border-orange-500 w-24">
                    </div>
                </td>
                <td class="p-8">
                    <span class="status-pill ${user.active ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}">
                        ● ${user.active ? 'Active' : 'Blocked'}
                    </span>
                </td>
                <td class="p-8 text-gray-400 italic text-sm">${user.logs.length > 0 ? user.logs.join(', ') : 'No data'}</td>
                <td class="p-8 text-right space-x-2">
                    <button onclick="toggleUserStatus('${user.id}')" class="px-4 py-2 rounded-xl text-[10px] font-black transition-all ${user.active ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-green-500/10 text-green-400 hover:bg-green-500 hover:text-white'}">
                        ${user.active ? 'BLOCK' : 'UNBLOCK'}
                    </button>
                    <button onclick="confirmSave()" class="px-4 py-2 rounded-xl text-[10px] font-black bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all">
                        SAVE DATA
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById('statTotal').innerText = db.length - 1;
    document.getElementById('statActive').innerText = activeCount;
    document.getElementById('statBlocked').innerText = blockedCount;
}

// Update password in memory
function updatePassword(id, newPass) {
    const user = db.find(u => u.id === id);
    if (user) {
        user.pass = newPass;
    }
}

// Change status in memory
function toggleUserStatus(id) {
    const user = db.find(u => u.id === id);
    if (user) {
        user.active = !user.active;
        renderAdminDashboard();
    }
}

// Final confirmation to save to "Server" (LocalStorage)
function confirmSave() {
    saveDb();
    alert("ទិន្នន័យត្រូវបានរក្សាទុកដោយជោគជ័យ!");
    renderAdminDashboard();
}

// --- USER MANAGEMENT ---
function openCreateUserModal() { document.getElementById('createModal').classList.remove('hidden'); }
function closeCreateUserModal() { document.getElementById('createModal').classList.add('hidden'); }

function createNewUser() {
    const idInput = document.getElementById('newUserId');
    const passInput = document.getElementById('newUserPass');
    const id = idInput.value.trim().toUpperCase();
    const pass = passInput.value.trim();

    if (!id || !pass) {
        alert("សូមបំពេញចន្លោះ!");
        return;
    }
    
    if (db.find(u => u.id === id)) {
        alert("ឈ្មោះនេះមានរួចហើយ!");
        return;
    }

    db.push({ id, pass, role: "user", active: true, logs: [] });
    saveDb();
    renderAdminDashboard();
    
    idInput.value = "";
    passInput.value = "";
    closeCreateUserModal();
    alert("បង្កើតបានជោគជ័យ!");
}

// --- OTHER LOGIC ---
function showError(msg) {
    const errorMsg = document.getElementById('errorLabel');
    errorMsg.innerText = msg;
    errorMsg.classList.remove('hidden');
}

function logout() {
    location.reload();
}

function toggleShop() {
    const home = document.getElementById('home-view');
    const shop = document.getElementById('shop-view');
    const btn = document.getElementById('shopBtn');

    if (shop.classList.contains('hidden')) {
        home.classList.add('hidden');
        shop.classList.remove('hidden');
        btn.innerText = "ត្រឡប់ទៅដើម";
        renderTickets();
    } else {
        shop.classList.add('hidden');
        home.classList.remove('hidden');
        btn.innerText = "ទិញសន្លឹកឆ្នោត";
    }
}

function renderTickets() {
    const grid = document.getElementById('ticketGrid');
    if (!grid) return;
    grid.innerHTML = "";
    for (let i = 1; i <= 10; i++) {
        grid.innerHTML += `
            <div class="glass p-6 rounded-3xl text-center border-b-4 border-orange-500 hover:scale-105 transition-all group">
                <p class="text-xs text-gray-500 font-bold mb-2 uppercase">Ticket #00${i}</p>
                <div class="text-4xl mb-4 group-hover:scale-110 transition-transform">🎫</div>
                <button onclick="buyTicket(${i})" class="w-full bg-orange-500/10 text-orange-500 py-3 rounded-xl text-xs font-black hover:bg-orange-500 hover:text-white transition-all">
                    BUY NOW
                </button>
            </div>
        `;
    }
}

function buyTicket(id) {
    alert("ការទិញសំបុត្រលេខ " + id + " ទទួលបានជោគជ័យ!");
}