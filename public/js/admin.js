// Admin Panel JavaScript

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
});

function initializeAdminPanel() {
    // Initialize charts if present
    initializeCharts();
    
    // Initialize data tables
    initializeDataTables();
    
    // Initialize modals
    initializeModals();
    
    // Initialize forms
    initializeForms();
    
    // Initialize real-time updates
    initializeRealTimeUpdates();
}

// Chart initialization
function initializeCharts() {
    // Dashboard charts
    if (document.getElementById('contributionsChart')) {
        initializeContributionsChart();
    }
    
    if (document.getElementById('densityChart')) {
        initializeDensityChart();
    }
    
    if (document.getElementById('locationsChart')) {
        initializeLocationsChart();
    }
}

function initializeContributionsChart() {
    const ctx = document.getElementById('contributionsChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'],
            datasets: [{
                label: 'Katkılar',
                data: [12, 19, 3, 5, 2, 3, 8],
                borderColor: '#0EA5E9',
                backgroundColor: 'rgba(14, 165, 233, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function initializeDensityChart() {
    const ctx = document.getElementById('densityChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Sakin', 'Orta', 'Kalabalık'],
            datasets: [{
                data: [45, 35, 20],
                backgroundColor: ['#10B981', '#F59E0B', '#EF4444']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function initializeLocationsChart() {
    const ctx = document.getElementById('locationsChart').getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bodrum'],
            datasets: [{
                label: 'Lokasyon Sayısı',
                data: [25, 18, 15, 12, 8],
                backgroundColor: '#8B5CF6'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Data tables initialization
function initializeDataTables() {
    // Contributions table
    const contributionsTable = document.getElementById('contributionsTable');
    if (contributionsTable) {
        initializeContributionsTable();
    }
    
    // Locations table
    const locationsTable = document.getElementById('locationsTable');
    if (locationsTable) {
        initializeLocationsTable();
    }
}

function initializeContributionsTable() {
    // Add action buttons to each row
    const rows = document.querySelectorAll('#contributionsTable tbody tr');
    rows.forEach(row => {
        const id = row.dataset.id;
        const status = row.dataset.status;
        
        if (status === 'pending') {
            const actionsCell = row.querySelector('.actions');
            if (actionsCell) {
                actionsCell.innerHTML = `
                    <div class="flex space-x-2">
                        <button onclick="approveContribution('${id}')" class="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600">
                            <i class="fas fa-check mr-1"></i>Onayla
                        </button>
                        <button onclick="rejectContribution('${id}')" class="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">
                            <i class="fas fa-times mr-1"></i>Reddet
                        </button>
                    </div>
                `;
            }
        }
    });
}

function initializeLocationsTable() {
    // Add action buttons to each row
    const rows = document.querySelectorAll('#locationsTable tbody tr');
    rows.forEach(row => {
        const id = row.dataset.id;
        const actionsCell = row.querySelector('.actions');
        if (actionsCell) {
            actionsCell.innerHTML = `
                <div class="flex space-x-2">
                    <button onclick="viewLocation('${id}')" class="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
                        <i class="fas fa-eye mr-1"></i>Görüntüle
                    </button>
                    <button onclick="editLocation('${id}')" class="px-3 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600">
                        <i class="fas fa-edit mr-1"></i>Düzenle
                    </button>
                    <button onclick="deleteLocation('${id}')" class="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">
                        <i class="fas fa-trash mr-1"></i>Sil
                    </button>
                </div>
            `;
        }
    });
}

// Modal initialization
function initializeModals() {
    // Close modal buttons
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-close') || e.target.classList.contains('modal-backdrop')) {
            closeModal(e.target.closest('.modal'));
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// Form initialization
function initializeForms() {
    // Form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!validateForm(this)) {
                e.preventDefault();
            }
        });
    });
    
    // Real-time validation
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
    });
}

function validateForm(form) {
    let isValid = true;
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    
    // Clear previous errors
    clearFieldError(field);
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'Bu alan zorunludur.');
        return false;
    }
    
    // Email validation
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            showFieldError(field, 'Geçerli bir e-posta adresi giriniz.');
            return false;
        }
    }
    
    return true;
}

function showFieldError(field, message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error text-red-500 text-sm mt-1';
    errorDiv.textContent = message;
    
    field.classList.add('border-red-500');
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.classList.remove('border-red-500');
    const errorDiv = field.parentNode.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
    }
}

// Real-time updates
function initializeRealTimeUpdates() {
    // Update dashboard stats every 30 seconds
    if (window.location.pathname === '/admin') {
        setInterval(updateDashboardStats, 30000);
    }
    
    // Update contributions table every 60 seconds
    if (window.location.pathname === '/admin/contributions') {
        setInterval(updateContributionsTable, 60000);
    }
}

async function updateDashboardStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const result = await response.json();
        
        if (result.success) {
            // Update stats in the UI
            updateStatsDisplay(result.data);
        }
    } catch (error) {
        console.error('Error updating dashboard stats:', error);
    }
}

function updateStatsDisplay(stats) {
    // Update total contributions
    const totalContributions = document.getElementById('total-contributions');
    if (totalContributions) {
        totalContributions.textContent = stats.totalContributions;
    }
    
    // Update pending contributions
    const pendingContributions = document.getElementById('pending-contributions');
    if (pendingContributions) {
        pendingContributions.textContent = stats.pendingContributions;
    }
    
    // Update total locations
    const totalLocations = document.getElementById('total-locations');
    if (totalLocations) {
        totalLocations.textContent = stats.totalLocations;
    }
}

async function updateContributionsTable() {
    try {
        const response = await fetch('/api/admin/contributions');
        const result = await response.json();
        
        if (result.success) {
            // Update table with new data
            updateTableRows('contributionsTable', result.data);
        }
    } catch (error) {
        console.error('Error updating contributions table:', error);
    }
}

function updateTableRows(tableId, data) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    
    // Clear existing rows
    tbody.innerHTML = '';
    
    // Add new rows
    data.forEach(item => {
        const row = createTableRow(item);
        tbody.appendChild(row);
    });
}

function createTableRow(item) {
    const row = document.createElement('tr');
    row.dataset.id = item.id;
    row.dataset.status = item.status;
    
    // Customize based on table type
    if (item.city) {
        // Contributions table row
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.locationString}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.densityLevelText}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${formatDate(item.createdAt)}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(item.status)}">
                    ${getStatusText(item.status)}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 actions"></td>
        `;
    }
    
    return row;
}

// Contribution actions
async function approveContribution(id) {
    try {
        showLoading();
        const response = await fetch(`/admin/contributions/${id}/approve`, {
            method: 'POST'
        });
        const result = await response.json();
        
        if (result.success) {
            showToast('Katkı onaylandı', 'success');
            // Update table row
            updateTableRowStatus(id, 'approved');
        } else {
            showToast(result.message || 'Onaylama sırasında hata oluştu', 'error');
        }
    } catch (error) {
        console.error('Error approving contribution:', error);
        showToast('Onaylama sırasında hata oluştu', 'error');
    } finally {
        hideLoading();
    }
}

async function rejectContribution(id) {
    if (!confirm('Bu katkıyı reddetmek istediğinizden emin misiniz?')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetch(`/admin/contributions/${id}/reject`, {
            method: 'POST'
        });
        const result = await response.json();
        
        if (result.success) {
            showToast('Katkı reddedildi', 'success');
            // Update table row
            updateTableRowStatus(id, 'rejected');
        } else {
            showToast(result.message || 'Reddetme sırasında hata oluştu', 'error');
        }
    } catch (error) {
        console.error('Error rejecting contribution:', error);
        showToast('Reddetme sırasında hata oluştu', 'error');
    } finally {
        hideLoading();
    }
}

function updateTableRowStatus(id, status) {
    const row = document.querySelector(`tr[data-id="${id}"]`);
    if (row) {
        row.dataset.status = status;
        
        // Update status cell
        const statusCell = row.querySelector('.status');
        if (statusCell) {
            statusCell.innerHTML = `
                <span class="px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(status)}">
                    ${getStatusText(status)}
                </span>
            `;
        }
        
        // Update actions cell
        const actionsCell = row.querySelector('.actions');
        if (actionsCell) {
            actionsCell.innerHTML = '<span class="text-gray-400 text-sm">İşlem tamamlandı</span>';
        }
    }
}

// Location actions
function viewLocation(id) {
    // Open location details modal
    openModal('locationModal');
    loadLocationDetails(id);
}

function editLocation(id) {
    // Open location edit modal
    openModal('editLocationModal');
    loadLocationForEdit(id);
}

async function deleteLocation(id) {
    if (!confirm('Bu lokasyonu silmek istediğinizden emin misiniz?')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetch(`/api/admin/locations/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        
        if (result.success) {
            showToast('Lokasyon silindi', 'success');
            // Remove row from table
            const row = document.querySelector(`tr[data-id="${id}"]`);
            if (row) {
                row.remove();
            }
        } else {
            showToast(result.message || 'Silme sırasında hata oluştu', 'error');
        }
    } catch (error) {
        console.error('Error deleting location:', error);
        showToast('Silme sırasında hata oluştu', 'error');
    } finally {
        hideLoading();
    }
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusClass(status) {
    const classMap = {
        'pending': 'bg-yellow-100 text-yellow-800',
        'approved': 'bg-green-100 text-green-800',
        'rejected': 'bg-red-100 text-red-800'
    };
    return classMap[status] || 'bg-gray-100 text-gray-800';
}

function getStatusText(status) {
    const textMap = {
        'pending': 'Beklemede',
        'approved': 'Onaylandı',
        'rejected': 'Reddedildi'
    };
    return textMap[status] || status;
}

function getDensityClass(density) {
    const classMap = {
        'sakin': 'density-sakin',
        'orta': 'density-orta',
        'kalabalik': 'density-kalabalik'
    };
    return classMap[density] || 'density-sakin';
}

function getDensityText(density) {
    const textMap = {
        'sakin': 'Sakin',
        'orta': 'Orta',
        'kalabalik': 'Kalabalık'
    };
    return textMap[density] || 'Sakin';
}

// Export functions for global use
window.AdminPanel = {
    approveContribution,
    rejectContribution,
    viewLocation,
    editLocation,
    deleteLocation,
    openModal,
    closeModal,
    showToast,
    showLoading,
    hideLoading
};
