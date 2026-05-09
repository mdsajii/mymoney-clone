// State
let accounts = [
    { id: 1, name: 'Cash' },
    { id: 2, name: 'Bank Account' },
    { id: 3, name: 'Credit Card' }
];

let categories = {
    Expense: ['Food', 'Transport', 'Utilities', 'Entertainment', 'Shopping'],
    Income: ['Salary', 'Freelance', 'Investment']
};

function generateDummyData() {
    const transactions = [];
    const now = new Date();
    
    for (let i = 0; i < 300; i++) {
        const rand = Math.random();
        let type;
        if (rand > 0.4) type = 'Expense';
        else if (rand > 0.1) type = 'Income';
        else type = 'Transfer';

        const date = new Date(now.getFullYear() - Math.floor(Math.random() * 3), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
        const amount = parseFloat((Math.random() * (type === 'Income' ? 1000 : 200) + 10).toFixed(2));
        
        let tx = {
            id: i,
            date: date.toISOString().split('T')[0],
            type,
            amount,
            note: `Sample ${type} note`
        };

        if (type === 'Transfer') {
            const acc1 = accounts[0].id;
            const acc2 = accounts[1].id;
            tx.fromAccountId = Math.random() > 0.5 ? acc1 : acc2;
            tx.toAccountId = tx.fromAccountId === acc1 ? acc2 : acc1;
            tx.category = 'Transfer';
        } else {
            const catList = categories[type];
            tx.category = catList[Math.floor(Math.random() * catList.length)];
            tx.accountId = accounts[Math.floor(Math.random() * accounts.length)].id;
        }
        
        transactions.push(tx);
    }
    
    return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
}

let transactions = generateDummyData();
let currentChart = null;

// DOM Elements
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item[data-view]');
const viewTitle = document.getElementById('view-title');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    setupNavigation();
    setupModals();
});

// Helpers
const getAccountName = (id) => {
    const acc = accounts.find(a => a.id == id);
    return acc ? acc.name : 'Unknown';
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const getAccountBalances = () => {
    const balances = {};
    accounts.forEach(a => balances[a.id] = 0);
    
    transactions.forEach(tx => {
        if (tx.type === 'Income' && balances[tx.accountId] !== undefined) {
            balances[tx.accountId] += tx.amount;
        } else if (tx.type === 'Expense' && balances[tx.accountId] !== undefined) {
            balances[tx.accountId] -= tx.amount;
        } else if (tx.type === 'Transfer') {
            if (balances[tx.fromAccountId] !== undefined) balances[tx.fromAccountId] -= tx.amount;
            if (balances[tx.toAccountId] !== undefined) balances[tx.toAccountId] += tx.amount;
        }
    });
    return balances;
};

// Navigation
function setupNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const viewId = item.getAttribute('data-view');
            
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            views.forEach(v => v.classList.remove('active'));
            document.getElementById(`view-${viewId}`).classList.add('active');
            
            viewTitle.textContent = item.textContent.replace(/[📊📝📈⚙️]/g, '').trim();
            
            if (viewId === 'dashboard') updateDashboard();
            if (viewId === 'transactions') renderTransactionsList();
            if (viewId === 'reports') renderReports();
            if (viewId === 'settings') renderSettings();
        });
    });
}

// Dashboard Logic
function updateDashboard() {
    let income = 0, expense = 0;
    
    const now = new Date();
    const currentMonthTx = transactions.filter(tx => {
        const d = new Date(tx.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    currentMonthTx.forEach(tx => {
        if (tx.type === 'Income') income += tx.amount;
        else if (tx.type === 'Expense') expense += tx.amount;
    });

    // Global balances
    const allBalances = getAccountBalances();
    const totalBalance = Object.values(allBalances).reduce((a,b) => a+b, 0);

    document.getElementById('dash-income').textContent = formatCurrency(income);
    document.getElementById('dash-expense').textContent = formatCurrency(expense);
    document.getElementById('dash-balance').textContent = formatCurrency(totalBalance);

    // Recent Transactions
    const tbody = document.querySelector('#dash-tx-table tbody');
    tbody.innerHTML = '';
    
    transactions.slice(0, 5).forEach(tx => {
        const tr = document.createElement('tr');
        let accDisplay = tx.type === 'Transfer' ? `${getAccountName(tx.fromAccountId)} ➔ ${getAccountName(tx.toAccountId)}` : getAccountName(tx.accountId);
        let amountSign = tx.type === 'Income' ? '+' : (tx.type === 'Expense' ? '-' : '');
        
        tr.innerHTML = `
            <td>${tx.date}</td>
            <td>${accDisplay}</td>
            <td>${tx.category}</td>
            <td>${tx.note}</td>
            <td class="tx-amount ${tx.type.toLowerCase()}">${amountSign}${formatCurrency(tx.amount)}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Transactions View Logic
function renderTransactionsList() {
    const tbody = document.querySelector('#all-tx-table tbody');
    tbody.innerHTML = '';
    
    transactions.forEach(tx => {
        const tr = document.createElement('tr');
        let bg = tx.type === 'Income' ? '#d1fae5' : (tx.type === 'Expense' ? '#fee2e2' : '#f1f5f9');
        let color = tx.type === 'Income' ? '#065f46' : (tx.type === 'Expense' ? '#991b1b' : '#475569');
        
        let accDisplay = tx.type === 'Transfer' ? `${getAccountName(tx.fromAccountId)} ➔ ${getAccountName(tx.toAccountId)}` : getAccountName(tx.accountId);
        let amountSign = tx.type === 'Income' ? '+' : (tx.type === 'Expense' ? '-' : '');

        tr.innerHTML = `
            <td>${tx.date}</td>
            <td><span style="padding:4px 8px;border-radius:4px;background-color:${bg};color:${color};font-size:0.75rem;">${tx.type}</span></td>
            <td>${accDisplay}</td>
            <td>${tx.category}</td>
            <td>${tx.note}</td>
            <td class="tx-amount ${tx.type.toLowerCase()}">${amountSign}${formatCurrency(tx.amount)}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Reports View Logic
function renderReports() {
    const reportType = document.getElementById('report-type').value;
    const dataByYearMonth = {};
    const years = new Set();
    
    transactions.forEach(tx => {
        if (tx.type !== reportType) return;
        
        const d = new Date(tx.date);
        const year = d.getFullYear();
        const month = d.getMonth();
        
        years.add(year);
        
        if (!dataByYearMonth[year]) dataByYearMonth[year] = Array(12).fill(0);
        dataByYearMonth[year][month] += tx.amount;
    });
    
    const sortedYears = Array.from(years).sort();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const datasets = sortedYears.map((year, index) => {
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
        return {
            label: year.toString(),
            data: dataByYearMonth[year],
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 2,
            tension: 0.3
        };
    });

    const ctx = document.getElementById('multiYearChart').getContext('2d');
    
    if (currentChart) currentChart.destroy();
    
    currentChart = new Chart(ctx, {
        type: 'line',
        data: { labels: monthNames, datasets: datasets },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { title: { display: true, text: `${reportType} Comparison Over Years` } },
            scales: { y: { beginAtZero: true } }
        }
    });

    const thead = document.querySelector('#report-table thead tr');
    thead.innerHTML = '<th>Month</th>' + sortedYears.map(y => `<th>${y}</th>`).join('');
    
    const tbody = document.querySelector('#report-table tbody');
    tbody.innerHTML = '';
    
    for (let m = 0; m < 12; m++) {
        const tr = document.createElement('tr');
        let rowHtml = `<td>${monthNames[m]}</td>`;
        sortedYears.forEach(year => {
            rowHtml += `<td>${formatCurrency(dataByYearMonth[year][m] || 0)}</td>`;
        });
        tr.innerHTML = rowHtml;
        tbody.appendChild(tr);
    }
}
document.getElementById('report-type').addEventListener('change', renderReports);

// Settings View Logic
function renderSettings() {
    // Render Accounts
    const accTbody = document.querySelector('#accounts-table tbody');
    accTbody.innerHTML = '';
    const balances = getAccountBalances();
    accounts.forEach(acc => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${acc.name}</td><td>${formatCurrency(balances[acc.id] || 0)}</td>`;
        accTbody.appendChild(tr);
    });

    // Render Categories
    const catTbody = document.querySelector('#categories-table tbody');
    catTbody.innerHTML = '';
    ['Income', 'Expense'].forEach(type => {
        categories[type].forEach(cat => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${type}</td><td>${cat}</td>`;
            catTbody.appendChild(tr);
        });
    });
}

document.getElementById('btn-add-account').addEventListener('click', () => {
    const name = prompt("Enter new account name:");
    if (name) {
        accounts.push({ id: Date.now(), name });
        renderSettings();
    }
});

document.getElementById('btn-add-category').addEventListener('click', () => {
    const type = prompt("Type (Income/Expense)?", "Expense");
    if (type !== "Income" && type !== "Expense") return alert("Invalid type");
    const name = prompt("Enter new category name:");
    if (name) {
        categories[type].push(name);
        renderSettings();
    }
});

// Modals and Forms
function setupModals() {
    // Import/Export Modal
    const ieModal = document.getElementById('import-export-modal');
    document.getElementById('btn-import-export').addEventListener('click', () => ieModal.classList.add('active'));
    document.getElementById('close-modal').addEventListener('click', () => ieModal.classList.remove('active'));
    
    document.getElementById('btn-export-csv').addEventListener('click', () => {
        let csvContent = "data:text/csv;charset=utf-8,Date,Type,Account,Category,Amount,Note\r\n";
        transactions.forEach(tx => {
            let accDisplay = tx.type === 'Transfer' ? `${getAccountName(tx.fromAccountId)}->${getAccountName(tx.toAccountId)}` : getAccountName(tx.accountId);
            const row = [tx.date, tx.type, accDisplay, tx.category, tx.amount, `"${tx.note}"`].join(",");
            csvContent += row + "\r\n";
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "MyMoneyPro_Export.csv");
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
    });

    // Add Transaction Modal
    const txModal = document.getElementById('add-tx-modal');
    const txTypeSelect = document.getElementById('tx-type');
    const groupAccount = document.getElementById('group-account');
    const groupTransferFrom = document.getElementById('group-transfer-from');
    const groupTransferTo = document.getElementById('group-transfer-to');
    const groupCategory = document.getElementById('group-category');

    const populateSelects = () => {
        const type = txTypeSelect.value;
        const accountOpts = accounts.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
        document.getElementById('tx-account').innerHTML = accountOpts;
        document.getElementById('tx-transfer-from').innerHTML = accountOpts;
        document.getElementById('tx-transfer-to').innerHTML = accountOpts;

        if (type !== 'Transfer') {
            document.getElementById('tx-category').innerHTML = categories[type].map(c => `<option value="${c}">${c}</option>`).join('');
        }
    };

    document.getElementById('btn-add-tx').addEventListener('click', () => {
        populateSelects();
        txModal.classList.add('active');
    });

    document.getElementById('close-tx-modal').addEventListener('click', () => txModal.classList.remove('active'));

    txTypeSelect.addEventListener('change', (e) => {
        const type = e.target.value;
        if (type === 'Transfer') {
            groupAccount.classList.add('hidden');
            groupCategory.classList.add('hidden');
            groupTransferFrom.classList.remove('hidden');
            groupTransferTo.classList.remove('hidden');
        } else {
            groupAccount.classList.remove('hidden');
            groupCategory.classList.remove('hidden');
            groupTransferFrom.classList.add('hidden');
            groupTransferTo.classList.add('hidden');
            populateSelects();
        }
    });

    document.getElementById('add-tx-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.getElementById('tx-type').value;
        const date = document.getElementById('tx-date').value;
        const amount = parseFloat(document.getElementById('tx-amount').value);
        const note = document.getElementById('tx-note').value;
        
        let tx = { id: Date.now(), date, type, amount, note };

        if (type === 'Transfer') {
            tx.fromAccountId = parseInt(document.getElementById('tx-transfer-from').value);
            tx.toAccountId = parseInt(document.getElementById('tx-transfer-to').value);
            tx.category = 'Transfer';
        } else {
            tx.accountId = parseInt(document.getElementById('tx-account').value);
            tx.category = document.getElementById('tx-category').value;
        }

        transactions.unshift(tx);
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        updateDashboard();
        if (document.getElementById('view-transactions').classList.contains('active')) renderTransactionsList();
        if (document.getElementById('view-settings').classList.contains('active')) renderSettings();
        if (document.getElementById('view-reports').classList.contains('active')) renderReports();
        
        txModal.classList.remove('active');
        e.target.reset();
    });
}
