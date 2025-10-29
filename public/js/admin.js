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
    
    // Initialize notifications
    initializeNotifications();
    
    // Initialize contribution action buttons
    initializeContributionButtons();
    
    // Initialize location action buttons
    initializeLocationButtons();
}

// Initialize contribution action buttons
function initializeContributionButtons() {
    document.addEventListener('click', function(e) {
        const button = e.target.closest('[data-contribution-id]');
        if (!button) return;
        
        const action = button.getAttribute('data-action');
        const contributionId = button.getAttribute('data-contribution-id');
        
        if (!contributionId || !action) return;
        
        console.log('Contribution button clicked:', action, contributionId);
        
        if (action === 'approve') {
            e.preventDefault();
            e.stopPropagation();
            approveContribution(contributionId);
        } else if (action === 'reject') {
            e.preventDefault();
            e.stopPropagation();
            rejectContribution(contributionId);
        }
    });
    
    console.log('Contribution buttons initialized');
}

// Initialize location action buttons (CSP compliant)
function initializeLocationButtons() {
    console.log('Initializing location buttons...');
    
    // Sayfa yüklendiğinde ve dinamik içerik eklendiğinde butonları bul
    function attachButtonListeners() {
        // Tüm action butonlarını bul
        const viewButtons = document.querySelectorAll('[data-action="view"]');
        const editButtons = document.querySelectorAll('[data-action="edit"]');
        const deleteButtons = document.querySelectorAll('[data-action="delete"]');
        
        console.log(`Found ${viewButtons.length} view buttons, ${editButtons.length} edit buttons, ${deleteButtons.length} delete buttons`);
        
        // View butonlarına listener ekle
        viewButtons.forEach(button => {
            const locationId = button.getAttribute('data-location-id');
            if (locationId) {
                // Önceki listener'ları kaldır (duplicate önlemek için)
                const newButton = button.cloneNode(true);
                button.parentNode.replaceChild(newButton, button);
                
                newButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('View button clicked for location:', locationId);
                    viewLocation(locationId);
                });
            }
        });
        
        // Edit butonlarına listener ekle
        editButtons.forEach(button => {
            const locationId = button.getAttribute('data-location-id');
            if (locationId) {
                const newButton = button.cloneNode(true);
                button.parentNode.replaceChild(newButton, button);
                
                newButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Edit button clicked for location:', locationId);
                    editLocation(locationId);
                });
            }
        });
        
        // Delete butonlarına listener ekle
        deleteButtons.forEach(button => {
            const locationId = button.getAttribute('data-location-id');
            if (locationId) {
                const newButton = button.cloneNode(true);
                button.parentNode.replaceChild(newButton, button);
                
                newButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Delete button clicked for location:', locationId);
                    deleteLocation(locationId);
                });
            }
        });
    }
    
    // İlk yükleme
    attachButtonListeners();
    
    // Notification link listener'ı ekle
    document.addEventListener('click', function(e) {
        const link = e.target.closest('[data-notification-link]');
        if (link) {
            const url = link.getAttribute('data-notification-link');
            if (url) {
                window.location.href = url;
            }
        }
    });
    
    // MutationObserver ile dinamik içerik değişikliklerini izle
    const observer = new MutationObserver(function(mutations) {
        let shouldReattach = false;
        mutations.forEach(function(mutation) {
            if (mutation.addedNodes.length > 0) {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === 1 && (node.hasAttribute('data-action') || node.querySelector('[data-action]'))) {
                        shouldReattach = true;
                    }
                });
            }
        });
        if (shouldReattach) {
            setTimeout(attachButtonListeners, 100);
        }
    });
    
    // Tüm DOM değişikliklerini izle
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
    
    console.log('Location buttons initialized with MutationObserver');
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
                const buttonContainer = document.createElement('div');
                buttonContainer.className = 'flex space-x-2';
                
                const approveBtn = document.createElement('button');
                approveBtn.className = 'px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600';
                approveBtn.setAttribute('data-action', 'approve');
                approveBtn.setAttribute('data-contribution-id', id);
                approveBtn.innerHTML = '<i class="fas fa-check mr-1"></i>Onayla';
                approveBtn.addEventListener('click', () => approveContribution(id));
                
                const rejectBtn = document.createElement('button');
                rejectBtn.className = 'px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600';
                rejectBtn.setAttribute('data-action', 'reject');
                rejectBtn.setAttribute('data-contribution-id', id);
                rejectBtn.innerHTML = '<i class="fas fa-times mr-1"></i>Reddet';
                rejectBtn.addEventListener('click', () => rejectContribution(id));
                
                buttonContainer.appendChild(approveBtn);
                buttonContainer.appendChild(rejectBtn);
                actionsCell.innerHTML = '';
                actionsCell.appendChild(buttonContainer);
            }
        }
    });
}

function initializeLocationsTable() {
    // Bu fonksiyon artık gerekli değil - butonlar template'de data attribute'larıyla zaten var
    // initializeLocationButtons() otomatik olarak onları bulup listener ekliyor
    console.log('Locations table initialized - buttons should use data attributes');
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
            // Re-attach button listeners if needed
            initializeLocationButtons();
        }
    }
}

// Location actions
async function viewLocation(id) {
    try {
        showLoading();
        const response = await fetch(`/api/location/${id}`);
        const result = await response.json();
        
        if (result.success) {
            // Modal oluştur veya mevcut modal'ı kullan
            showLocationDetailsModal(result.data);
        } else {
            showToast('Lokasyon detayları yüklenirken hata oluştu', 'error');
        }
    } catch (error) {
        console.error('Error loading location details:', error);
        showToast('Lokasyon detayları yüklenirken hata oluştu', 'error');
    } finally {
        hideLoading();
    }
}

function showLocationDetailsModal(location) {
    // Modal HTML'ini oluştur
    const modalHTML = `
        <div id="locationDetailsModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold">Lokasyon Detayları</h3>
                    <button id="closeLocationModalBtn" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                <div class="space-y-4">
                    <div>
                        <h4 class="font-semibold text-gray-800 mb-2">${location.locationString || location.city + ' - ' + location.district}</h4>
                        <div class="flex items-center space-x-4">
                            <span class="px-3 py-1 rounded-full text-sm ${
                                location.averageDensity === 'sakin' ? 'bg-green-100 text-green-800' :
                                location.averageDensity === 'orta' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                            }">
                                ${location.averageDensity === 'sakin' ? 'Sakin' : location.averageDensity === 'orta' ? 'Orta' : 'Kalabalık'}
                            </span>
                            <span class="text-sm text-gray-600">
                                <i class="fas fa-chart-bar mr-1"></i>${location.totalContributions || 0} katkı
                            </span>
                        </div>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-800 mb-2">Yoğunluk Dağılımı</h4>
                        <div class="grid grid-cols-3 gap-4">
                            <div class="text-center">
                                <div class="text-2xl font-bold text-green-600">${location.densityData?.sakin || 0}</div>
                                <div class="text-sm text-gray-600">Sakin</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-yellow-600">${location.densityData?.orta || 0}</div>
                                <div class="text-sm text-gray-600">Orta</div>
                            </div>
                            <div class="text-center">
                                <div class="text-2xl font-bold text-red-600">${location.densityData?.kalabalik || 0}</div>
                                <div class="text-sm text-gray-600">Kalabalık</div>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-800 mb-2">Koordinatlar</h4>
                        <p class="text-sm text-gray-600">
                            Enlem: ${location.coordinates?.lat || 'N/A'}, Boylam: ${location.coordinates?.lng || 'N/A'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Eski modal'ı kaldır
    const oldModal = document.getElementById('locationDetailsModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // Yeni modal'ı ekle
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Close button event listener ekle
    const closeBtn = document.getElementById('closeLocationModalBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeLocationModal);
    }
    
    // Modal dışına tıklanınca kapat
    const modal = document.getElementById('locationDetailsModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeLocationModal();
            }
        });
    }
}

function closeLocationModal() {
    const modal = document.getElementById('locationDetailsModal');
    if (modal) {
        modal.remove();
    }
}

async function editLocation(id) {
    try {
        showLoading();
        const response = await fetch(`/api/location/${id}`);
        const result = await response.json();
        
        if (result.success) {
            showEditLocationModal(result.data);
        } else {
            showToast('Lokasyon detayları yüklenirken hata oluştu', 'error');
        }
    } catch (error) {
        console.error('Error loading location for edit:', error);
        showToast('Lokasyon detayları yüklenirken hata oluştu', 'error');
    } finally {
        hideLoading();
    }
}

function showEditLocationModal(location) {
    const modalHTML = `
        <div id="editLocationModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-semibold">Lokasyon Düzenle</h3>
                    <button id="closeEditLocationModalBtn" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-times text-xl"></i>
                    </button>
                </div>
                <form id="editLocationForm">
                    <input type="hidden" id="editLocationId" value="${location.id || location._id}">
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Şehir</label>
                            <input type="text" id="editCity" value="${location.city || ''}" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">İlçe</label>
                            <input type="text" id="editDistrict" value="${location.district || ''}" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Mahalle (Opsiyonel)</label>
                            <input type="text" id="editNeighborhood" value="${location.neighborhood || ''}"
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Enlem</label>
                            <input type="number" step="any" id="editLat" value="${location.coordinates?.lat || ''}" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Boylam</label>
                            <input type="number" step="any" id="editLng" value="${location.coordinates?.lng || ''}" required
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Yoğunluk Dağılımı</label>
                            <div class="grid grid-cols-3 gap-4">
                                <div>
                                    <label class="block text-xs text-gray-600 mb-1">Sakin</label>
                                    <input type="number" id="editDensitySakin" value="${location.densityData?.sakin || 0}" min="0"
                                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div>
                                    <label class="block text-xs text-gray-600 mb-1">Orta</label>
                                    <input type="number" id="editDensityOrta" value="${location.densityData?.orta || 0}" min="0"
                                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                                <div>
                                    <label class="block text-xs text-gray-600 mb-1">Kalabalık</label>
                                    <input type="number" id="editDensityKalabalik" value="${location.densityData?.kalabalik || 0}" min="0"
                                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-6 flex justify-end space-x-3">
                        <button type="button" id="cancelEditLocationBtn" class="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                            İptal
                        </button>
                        <button type="submit" class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                            <i class="fas fa-save mr-1"></i>Kaydet
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    // Eski modal'ı kaldır
    const oldModal = document.getElementById('editLocationModal');
    if (oldModal) {
        oldModal.remove();
    }
    
    // Yeni modal'ı ekle
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Event listener'ları ekle
    const closeBtn = document.getElementById('closeEditLocationModalBtn');
    const cancelBtn = document.getElementById('cancelEditLocationBtn');
    const form = document.getElementById('editLocationForm');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeEditLocationModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeEditLocationModal);
    }
    
    if (form) {
        form.addEventListener('submit', handleEditLocationSubmit);
    }
    
    // Modal dışına tıklanınca kapat
    const modal = document.getElementById('editLocationModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeEditLocationModal();
            }
        });
    }
}

function closeEditLocationModal() {
    const modal = document.getElementById('editLocationModal');
    if (modal) {
        modal.remove();
    }
}

async function handleEditLocationSubmit(e) {
    e.preventDefault();
    
    const locationId = document.getElementById('editLocationId').value;
    const city = document.getElementById('editCity').value;
    const district = document.getElementById('editDistrict').value;
    const neighborhood = document.getElementById('editNeighborhood').value;
    const lat = parseFloat(document.getElementById('editLat').value);
    const lng = parseFloat(document.getElementById('editLng').value);
    const densitySakin = parseInt(document.getElementById('editDensitySakin').value) || 0;
    const densityOrta = parseInt(document.getElementById('editDensityOrta').value) || 0;
    const densityKalabalik = parseInt(document.getElementById('editDensityKalabalik').value) || 0;
    
    if (!city || !district || isNaN(lat) || isNaN(lng)) {
        showToast('Lütfen tüm zorunlu alanları doldurun', 'error');
        return;
    }
    
    try {
        showLoading();
        const response = await fetch(`/admin/locations/${locationId}/update`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                city: city.trim(),
                district: district.trim(),
                neighborhood: neighborhood.trim() || undefined,
                coordinates: { lat, lng },
                densityData: {
                    sakin: densitySakin,
                    orta: densityOrta,
                    kalabalik: densityKalabalik,
                    lastUpdated: new Date()
                }
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Lokasyon başarıyla güncellendi', 'success');
            closeEditLocationModal();
            // Sayfayı yenile veya tabloyu güncelle
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } else {
            showToast(result.message || 'Güncelleme sırasında hata oluştu', 'error');
        }
    } catch (error) {
        console.error('Error updating location:', error);
        showToast('Güncelleme sırasında hata oluştu', 'error');
    } finally {
        hideLoading();
    }
}

async function deleteLocation(id) {
    if (!confirm('Bu lokasyonu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.')) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetch(`/admin/locations/${id}/delete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Lokasyon başarıyla silindi', 'success');
            // Remove row from table
            setTimeout(() => {
                const row = document.querySelector(`tr[data-id="${id}"]`);
                if (row) {
                    row.style.transition = 'opacity 0.3s';
                    row.style.opacity = '0';
                    setTimeout(() => row.remove(), 300);
                } else {
                    // Sayfayı yeniden yükle
                    window.location.reload();
                }
            }, 500);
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

// Toast notification system
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `fixed top-20 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
    } text-white`;
    toast.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} mr-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 5000);
}

// Loading spinner functions
function showLoading() {
    let spinner = document.getElementById('loading-spinner');
    if (!spinner) {
        spinner = document.createElement('div');
        spinner.id = 'loading-spinner';
        spinner.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        spinner.innerHTML = `
            <div class="bg-white rounded-lg p-6 flex items-center space-x-3">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span class="text-gray-700">Yükleniyor...</span>
            </div>
        `;
        document.body.appendChild(spinner);
    }
    spinner.classList.remove('hidden');
}

function hideLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.classList.add('hidden');
    }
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
    closeLocationModal,
    showToast,
    showLoading,
    hideLoading
};

// Notifications system
let notifications = [];

function initializeNotifications() {
    loadNotifications();
    // Her 30 saniyede bir bildirimleri güncelle
    setInterval(loadNotifications, 30000);
    
    // Notification button event listener
    const notificationBtn = document.getElementById('notificationBtn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', toggleNotifications);
    }
    
    // Mark all as read button event listener
    const markAllReadBtn = document.getElementById('markAllReadBtn');
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', markAllAsRead);
    }
    
    // Dropdown dışına tıklanınca kapat
    document.addEventListener('click', function(e) {
        const dropdown = document.getElementById('notificationsDropdown');
        const button = document.getElementById('notificationBtn');
        if (dropdown && !dropdown.contains(e.target) && !button.contains(e.target)) {
            dropdown.classList.add('hidden');
        }
    });
}

async function loadNotifications() {
    try {
        // Stats API'den bekleyen katkı sayısını al
        const statsResponse = await fetch('/api/stats');
        if (statsResponse.ok) {
            const statsResult = await statsResponse.json();
            let pendingCount = 0;
            
            if (statsResult.success && statsResult.data) {
                // Bekleyen katkı sayısını bul
                pendingCount = statsResult.data.today?.pendingContributions || 0;
            }
            
            // Eğer bekleyen katkı varsa, detayları getir
            if (pendingCount > 0) {
                const contribResponse = await fetch('/api/recent-contributions?limit=5');
                if (contribResponse.ok) {
                    const contribResult = await contribResponse.json();
                    if (contribResult.success && contribResult.data) {
                        const pendingContributions = contribResult.data.filter(c => c.status === 'pending');
                        updateNotificationsBadge(pendingContributions.length);
                        updateNotificationsList(pendingContributions);
                        return;
                    }
                }
            }
            
            // Bekleyen katkı yoksa
            updateNotificationsBadge(0);
            clearNotificationsList();
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
        updateNotificationsBadge(0);
        clearNotificationsList();
    }
}

async function getNotificationsData() {
    try {
        const response = await fetch('/api/stats');
        const result = await response.json();
        
        if (result.success && result.data) {
            const pendingCount = result.data.today?.pendingContributions || 0;
            
            if (pendingCount > 0) {
                // Bekleyen katkıları getir
                const contributionsResponse = await fetch('/api/recent-contributions?limit=5');
                if (contributionsResponse.ok) {
                    const contribResult = await contributionsResponse.json();
                    if (contribResult.success) {
                        return contribResult.data.filter(c => c.status === 'pending');
                    }
                }
            }
        }
        return [];
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return [];
    }
}

function updateNotificationsBadge(count) {
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        if (count > 0) {
            badge.classList.remove('hidden');
            badge.textContent = count > 9 ? '9+' : count;
            badge.className = 'absolute top-0 right-0 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center';
        } else {
            badge.classList.add('hidden');
        }
    }
}

function updateNotificationsList(contributions) {
    const list = document.getElementById('notificationsList');
    if (!list) return;
    
    if (!contributions || contributions.length === 0) {
        clearNotificationsList();
        return;
    }
    
    let html = '';
    contributions.forEach((contrib, index) => {
        if (index >= 5) return; // Max 5 bildirim
        
        const location = contrib.locationString || `${contrib.city || ''} - ${contrib.district || ''}`.trim();
        const density = contrib.densityLevelText || contrib.densityLevel || 'Bilinmeyen';
        const timeAgo = getTimeAgo(contrib.createdAt);
        
        html += `
            <div class="p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer" data-notification-link="/admin/contributions?status=pending">
                <div class="flex items-start space-x-3">
                    <div class="flex-shrink-0">
                        <div class="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                            <i class="fas fa-exclamation-circle text-yellow-600 text-sm"></i>
                        </div>
                    </div>
                    <div class="flex-1 min-w-0">
                        <p class="text-sm font-medium text-gray-900">Yeni katkı bekliyor</p>
                        <p class="text-sm text-gray-500 truncate">${location}</p>
                        <p class="text-xs text-gray-400 mt-1">
                            ${density} • ${timeAgo}
                        </p>
                    </div>
                </div>
            </div>
        `;
    });
    
    list.innerHTML = html;
}

function getTimeAgo(dateString) {
    if (!dateString) return 'Bilinmeyen';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

function clearNotificationsList() {
    const list = document.getElementById('notificationsList');
    if (list) {
        list.innerHTML = `
            <div class="p-4 text-center text-gray-500">
                <i class="fas fa-bell-slash text-2xl mb-2 text-gray-400"></i>
                <p>Henüz bildirim yok</p>
            </div>
        `;
    }
}

function toggleNotifications() {
    const dropdown = document.getElementById('notificationsDropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
        if (!dropdown.classList.contains('hidden')) {
            loadNotifications();
        }
    }
}

function markAllAsRead() {
    // Tüm bildirimleri okundu işaretle (şimdilik sadece UI)
    updateNotificationsBadge(0);
    clearNotificationsList();
    showToast('Tüm bildirimler okundu işaretlendi', 'success');
}

// Global scope'a da ekle (eski kod uyumluluğu için)
window.showToast = showToast;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
window.viewLocation = viewLocation;
window.editLocation = editLocation;
window.deleteLocation = deleteLocation;
window.closeLocationModal = closeLocationModal;
window.closeEditLocationModal = closeEditLocationModal;
window.toggleNotifications = toggleNotifications;
window.markAllAsRead = markAllAsRead;
