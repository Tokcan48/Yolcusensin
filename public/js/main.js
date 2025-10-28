// Main JavaScript file for Yolcu Sensin

// Global variables
let map;
let markers = [];
let heatmapData = [];
let currentLocation = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize mobile menu
    initializeMobileMenu();
    
    // Initialize forms
    initializeForms();
    
    // Initialize tooltips
    initializeTooltips();
    
    // Initialize lazy loading
    initializeLazyLoading();
    
    // Initialize map if on map page
    if (document.getElementById('map')) {
        initializeMap();
    }
    
    // Initialize survey form if present
    if (document.getElementById('survey-form')) {
        initializeSurveyForm();
    }
}

// Mobile menu functionality
function initializeMobileMenu() {
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
            
            // Toggle icon
            const icon = mobileMenuButton.querySelector('i');
            if (mobileMenu.classList.contains('hidden')) {
                icon.className = 'fas fa-bars text-xl';
            } else {
                icon.className = 'fas fa-times text-xl';
            }
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!mobileMenuButton.contains(event.target) && !mobileMenu.contains(event.target)) {
                mobileMenu.classList.add('hidden');
                const icon = mobileMenuButton.querySelector('i');
                icon.className = 'fas fa-bars text-xl';
            }
        });
    }
}

// Form initialization and validation
function initializeForms() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        form.addEventListener('submit', function(event) {
            if (!validateForm(this)) {
                event.preventDefault();
            }
        });
        
        // Real-time validation
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    });
}

// Form validation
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
    const fieldName = field.getAttribute('name') || field.getAttribute('id');
    
    // Clear previous errors
    clearFieldError(field);
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, `${getFieldLabel(field)} alanı zorunludur.`);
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
    
    // Phone validation
    if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
        if (!phoneRegex.test(value)) {
            showFieldError(field, 'Geçerli bir telefon numarası giriniz.');
            return false;
        }
    }
    
    // Min length validation
    const minLength = field.getAttribute('minlength');
    if (minLength && value.length < parseInt(minLength)) {
        showFieldError(field, `En az ${minLength} karakter olmalıdır.`);
        return false;
    }
    
    // Max length validation
    const maxLength = field.getAttribute('maxlength');
    if (maxLength && value.length > parseInt(maxLength)) {
        showFieldError(field, `En fazla ${maxLength} karakter olabilir.`);
        return false;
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

function getFieldLabel(field) {
    const label = field.parentNode.querySelector('label');
    if (label) {
        return label.textContent.replace('*', '').trim();
    }
    return field.getAttribute('placeholder') || 'Bu alan';
}

// Tooltip initialization
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(event) {
    const text = event.target.getAttribute('data-tooltip');
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip absolute bg-gray-800 text-white px-2 py-1 rounded text-sm z-50';
    tooltip.textContent = text;
    
    document.body.appendChild(tooltip);
    
    const rect = event.target.getBoundingClientRect();
    tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
    tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';
    
    event.target.tooltipElement = tooltip;
}

function hideTooltip(event) {
    if (event.target.tooltipElement) {
        event.target.tooltipElement.remove();
        event.target.tooltipElement = null;
    }
}

// Lazy loading for images
function initializeLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for browsers without IntersectionObserver
        images.forEach(img => {
            img.src = img.dataset.src;
            img.classList.remove('lazy');
        });
    }
}

// Map initialization
function initializeMap() {
    // Check if map is already initialized
    if (map) {
        map.remove();
        map = null;
    }
    
    // Initialize Leaflet map
    map = L.map('map').setView([39.9334, 32.8597], 6); // Turkey center
    
    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 18
    }).addTo(map);
    
    // Load heatmap data
    loadHeatmapData();
    
    // Add click handler for map
    map.on('click', function(e) {
        handleMapClick(e.latlng);
    });
}

// Load heatmap data from server
async function loadHeatmapData() {
    try {
        showLoading();
        const response = await fetch('/api/heatmap-data');
        const data = await response.json();
        
        if (data.success) {
            heatmapData = data.data;
            renderHeatmap();
        } else {
            showToast('Harita verileri yüklenirken hata oluştu.', 'error');
        }
    } catch (error) {
        console.error('Error loading heatmap data:', error);
        showToast('Harita verileri yüklenirken hata oluştu.', 'error');
    } finally {
        hideLoading();
    }
}

// Render heatmap on the map
function renderHeatmap() {
    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    
    // Add markers for each location
    heatmapData.forEach(location => {
        const marker = L.circleMarker([location.coordinates.lat, location.coordinates.lng], {
            radius: getRadiusForDensity(location.averageDensity),
            fillColor: getColorForDensity(location.averageDensity),
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(map);
        
        // Add popup
        const popupContent = createPopupContent(location);
        marker.bindPopup(popupContent);
        
        markers.push(marker);
    });
}

// Get radius based on density level
function getRadiusForDensity(density) {
    const radiusMap = {
        'sakin': 8,
        'orta': 12,
        'kalabalik': 16
    };
    return radiusMap[density] || 8;
}

// Get color based on density level
function getColorForDensity(density) {
    const colorMap = {
        'sakin': '#10B981',
        'orta': '#F59E0B',
        'kalabalik': '#EF4444'
    };
    return colorMap[density] || '#6B7280';
}

// Create popup content for location
function createPopupContent(location) {
    return `
        <div class="popup-content">
            <h3 class="font-semibold text-lg mb-2">${location.locationString}</h3>
            <div class="mb-2">
                <span class="inline-block px-2 py-1 rounded text-sm text-white ${getDensityClass(location.averageDensity)}">
                    ${getDensityText(location.averageDensity)}
                </span>
            </div>
            <p class="text-sm text-gray-600 mb-2">
                Toplam katkı: ${location.totalContributions}
            </p>
            ${location.places && location.places.length > 0 ? `
                <div class="mt-3">
                    <h4 class="font-medium mb-1">Mekanlar:</h4>
                    <ul class="text-sm">
                        ${location.places.slice(0, 3).map(place => `
                            <li>• ${place.name} (${place.type})</li>
                        `).join('')}
                        ${location.places.length > 3 ? `<li class="text-gray-500">+${location.places.length - 3} daha...</li>` : ''}
                    </ul>
                </div>
            ` : ''}
        </div>
    `;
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

// Handle map click
function handleMapClick(latlng) {
    // Show contribution form modal
    showContributionModal(latlng);
}

// Show contribution modal
function showContributionModal(coordinates) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 class="text-lg font-semibold mb-4">Yoğunluk Katkısı</h3>
            <form id="contribution-form">
                <input type="hidden" name="lat" value="${coordinates.lat}">
                <input type="hidden" name="lng" value="${coordinates.lng}">
                
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">Şehir *</label>
                    <input type="text" name="city" required class="form-input" placeholder="Şehir adını girin">
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">İlçe *</label>
                    <input type="text" name="district" required class="form-input" placeholder="İlçe adını girin">
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">Yoğunluk Durumu *</label>
                    <select name="densityLevel" required class="form-select">
                        <option value="">Seçiniz</option>
                        <option value="sakin">Sakin</option>
                        <option value="orta">Orta</option>
                        <option value="kalabalik">Kalabalık</option>
                    </select>
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium mb-2">Mekan Adı (Opsiyonel)</label>
                    <input type="text" name="placeName" class="form-input" placeholder="Mekan adını girin">
                </div>
                
                <div class="flex justify-end space-x-3">
                    <button type="button" onclick="this.closest('.fixed').remove()" class="px-4 py-2 text-gray-600 hover:text-gray-800">
                        İptal
                    </button>
                    <button type="submit" class="btn-holiday">
                        Gönder
                    </button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    modal.querySelector('#contribution-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        await submitContribution(new FormData(this));
        modal.remove();
    });
}

// Submit contribution
async function submitContribution(formData) {
    try {
        showLoading();
        const response = await fetch('/api/contribute', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Katkınız başarıyla gönderildi!', 'success');
            // Reload heatmap data
            await loadHeatmapData();
        } else {
            showToast(result.message || 'Katkı gönderilirken hata oluştu.', 'error');
        }
    } catch (error) {
        console.error('Error submitting contribution:', error);
        showToast('Katkı gönderilirken hata oluştu.', 'error');
    } finally {
        hideLoading();
    }
}

// Survey form initialization
function initializeSurveyForm() {
    const surveyForm = document.getElementById('survey-form');
    if (!surveyForm) return;
    
    surveyForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        await submitSurvey(new FormData(this));
    });
}

// Submit survey
async function submitSurvey(formData) {
    try {
        showLoading();
        const response = await fetch('/api/survey', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Anketiniz başarıyla gönderildi!', 'success');
            // Redirect to map page
            setTimeout(() => {
                window.location.href = '/harita';
            }, 1500);
        } else {
            showToast(result.message || 'Anket gönderilirken hata oluştu.', 'error');
        }
    } catch (error) {
        console.error('Error submitting survey:', error);
        showToast('Anket gönderilirken hata oluştu.', 'error');
    } finally {
        hideLoading();
    }
}

// Toast notification system
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-${getToastIcon(type)} mr-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
    
    // Click to remove
    toast.addEventListener('click', () => {
        toast.remove();
    });
}

function getToastIcon(type) {
    const iconMap = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return iconMap[type] || 'info-circle';
}

// Loading functions
function showLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.classList.remove('hidden');
    }
}

function hideLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.classList.add('hidden');
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Export functions for global use
window.YolcuSensin = {
    showToast,
    showLoading,
    hideLoading,
    submitContribution,
    submitSurvey
};
