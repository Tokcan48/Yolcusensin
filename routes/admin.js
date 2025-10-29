const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const Admin = require('../models/Admin');
const Contribution = require('../models/Contribution');
const Location = require('../models/Location');
const Analytics = require('../models/Analytics');
const middleware = require('../middleware');

// Admin authentication middleware
const requireAuth = async (req, res, next) => {
    if (!req.session.adminId) {
        return res.redirect('/admin/login');
    }
    
    try {
        const admin = await Admin.findById(req.session.adminId);
        if (!admin || !admin.isActive) {
            req.session.destroy();
            return res.redirect('/admin/login');
        }
        req.admin = admin;
        next();
    } catch (error) {
        console.error('Admin auth error:', error);
        req.session.destroy();
        res.redirect('/admin/login');
    }
};

// Admin login page
router.get('/login', (req, res) => {
    if (req.session.adminId) {
        return res.redirect('/admin');
    }
    
    res.render('admin/login', {
        title: 'Admin Girişi',
        layout: 'admin'
    });
});

// Admin login process
router.post('/login', middleware.adminLoginValidation, middleware.validateRequest, async (req, res) => {
    try {
        const { username, password, twoFactorCode } = req.body;
        
        // Find admin
        const admin = await Admin.findByUsernameOrEmail(username);
        if (!admin) {
            return res.render('admin/login', {
                title: 'Admin Girişi',
                layout: 'admin',
                error: 'Kullanıcı adı veya şifre hatalı'
            });
        }
        
        // Check if account is locked
        if (admin.isLocked) {
            return res.render('admin/login', {
                title: 'Admin Girişi',
                layout: 'admin',
                error: 'Hesap geçici olarak kilitlenmiştir. Lütfen daha sonra tekrar deneyin.'
            });
        }
        
        // Verify password
        const isValidPassword = await admin.comparePassword(password);
        if (!isValidPassword) {
            await admin.incLoginAttempts();
            return res.render('admin/login', {
                title: 'Admin Girişi',
                layout: 'admin',
                error: 'Kullanıcı adı veya şifre hatalı'
            });
        }
        
        // Check 2FA if enabled
        if (admin.twoFactorEnabled) {
            if (!twoFactorCode) {
                return res.render('admin/login', {
                    title: 'Admin Girişi',
                    layout: 'admin',
                    showTwoFactor: true,
                    username: username
                });
            }
            
            const verified = speakeasy.totp.verify({
                secret: admin.twoFactorSecret,
                encoding: 'base32',
                token: twoFactorCode,
                window: 2
            });
            
            if (!verified) {
                return res.render('admin/login', {
                    title: 'Admin Girişi',
                    layout: 'admin',
                    error: '2FA kodu hatalı',
                    showTwoFactor: true,
                    username: username
                });
            }
        }
        
        // Reset login attempts and set session
        await admin.resetLoginAttempts();
        req.session.adminId = admin._id;
        
        res.redirect('/admin');
        
    } catch (error) {
        console.error('Admin login error:', error);
        res.render('admin/login', {
            title: 'Admin Girişi',
            layout: 'admin',
            error: 'Giriş sırasında hata oluştu'
        });
    }
});

// Admin logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/admin/login');
});

// Admin dashboard
router.get('/', requireAuth, async (req, res) => {
    try {
        // Get statistics
        const totalContributions = await Contribution.countDocuments({ status: 'approved' });
        const pendingContributions = await Contribution.countDocuments({ status: 'pending' });
        const totalLocations = await Location.countDocuments({ isActive: true });
        const todayAnalytics = await Analytics.getTodayAnalytics();
        
        // Get recent contributions
        const recentContributionsDocs = await Contribution.find({ status: 'pending' })
            .sort({ createdAt: -1 })
            .limit(10);
        
        // Convert to objects with virtuals
        const recentContributions = recentContributionsDocs.map(contrib => contrib.toObject({ virtuals: true }));
        
        // Get popular locations
        const popularLocations = await Location.getPopularLocations(5);
        
        res.render('admin/dashboard', {
            title: 'Admin Paneli',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            stats: {
                totalContributions,
                pendingContributions,
                totalLocations,
                todayAnalytics: todayAnalytics.toObject()
            },
            recentContributions,
            popularLocations
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.render('admin/dashboard', {
            title: 'Admin Paneli',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            stats: {
                totalContributions: 0,
                pendingContributions: 0,
                totalLocations: 0,
                todayAnalytics: null
            },
            recentContributions: [],
            popularLocations: []
        });
    }
});

// Contributions management
router.get('/contributions', requireAuth, async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        
        const query = {};
        if (status) query.status = status;
        
        const contributionsDocs = await Contribution.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        // Convert to objects with virtuals
        const contributions = contributionsDocs.map(contrib => contrib.toObject({ virtuals: true }));
        
        const total = await Contribution.countDocuments(query);
        
        res.render('admin/contributions', {
            title: 'Katkı Yönetimi',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            contributions,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            },
            currentStatus: status
        });
    } catch (error) {
        console.error('Contributions management error:', error);
        res.render('admin/contributions', {
            title: 'Katkı Yönetimi',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            contributions: [],
            pagination: { page: 1, limit: 20, total: 0, pages: 0 },
            currentStatus: null
        });
    }
});

// Approve/Reject contribution
router.post('/contributions/:id/:action', requireAuth, async (req, res) => {
    try {
        const { id, action } = req.params;
        
        if (!['approve', 'reject'].includes(action)) {
            return res.json({ success: false, message: 'Geçersiz işlem' });
        }
        
        const contribution = await Contribution.findById(id);
        if (!contribution) {
            return res.json({ success: false, message: 'Katkı bulunamadı' });
        }
        
        contribution.status = action === 'approve' ? 'approved' : 'rejected';
        await contribution.save();
        
        // Update location data if approved
        if (action === 'approve') {
            await updateLocationFromContribution(contribution);
        }
        
        res.json({ success: true, message: `Katkı ${action === 'approve' ? 'onaylandı' : 'reddedildi'}` });
        
    } catch (error) {
        console.error('Contribution action error:', error);
        res.json({ success: false, message: 'İşlem sırasında hata oluştu' });
    }
});

// Locations management
router.get('/locations', requireAuth, async (req, res) => {
    try {
        const { city, page = 1, limit = 20 } = req.query;
        
        const query = { isActive: true };
        if (city) query.city = city;
        
        const locations = await Location.find(query)
            .sort({ 'densityData.lastUpdated': -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        const total = await Location.countDocuments(query);
        const cities = await Location.distinct('city');
        
        // Virtual field'ları dahil etmek için toObject ile dönüştür
        const locationsData = locations.map(loc => {
            const locObj = loc.toObject({ virtuals: true });
            // ID'yi string'e çevir
            locObj.id = loc._id.toString();
            locObj._id = loc._id.toString();
            return locObj;
        });
        
        res.render('admin/locations', {
            title: 'Lokasyon Yönetimi',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            locations: locationsData,
            cities,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            },
            selectedCity: city,
            currentPage: 'locations'
        });
    } catch (error) {
        console.error('Locations management error:', error);
        res.render('admin/locations', {
            title: 'Lokasyon Yönetimi',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            locations: [],
            cities: [],
            pagination: { page: 1, limit: 20, total: 0, pages: 0 },
            selectedCity: null,
            currentPage: 'locations'
        });
    }
});

// Update location
router.post('/locations/:id/update', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { city, district, neighborhood, coordinates, densityData } = req.body;
        
        const location = await Location.findById(id);
        if (!location) {
            return res.json({ success: false, message: 'Lokasyon bulunamadı' });
        }
        
        // Update fields
        if (city) location.city = city.trim();
        if (district) location.district = district.trim();
        if (neighborhood !== undefined) location.neighborhood = neighborhood ? neighborhood.trim() : undefined;
        if (coordinates) {
            location.coordinates = {
                lat: coordinates.lat,
                lng: coordinates.lng
            };
        }
        if (densityData) {
            location.densityData = {
                sakin: densityData.sakin || 0,
                orta: densityData.orta || 0,
                kalabalik: densityData.kalabalik || 0,
                lastUpdated: densityData.lastUpdated || new Date()
            };
        }
        
        await location.save();
        
        res.json({ 
            success: true, 
            message: 'Lokasyon başarıyla güncellendi',
            data: location.toObject({ virtuals: true })
        });
    } catch (error) {
        console.error('Update location error:', error);
        res.json({ success: false, message: 'Güncelleme sırasında hata oluştu' });
    }
});

// Delete location
router.post('/locations/:id/delete', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        
        const location = await Location.findById(id);
        if (!location) {
            return res.json({ success: false, message: 'Lokasyon bulunamadı' });
        }
        
        // Soft delete - isActive'i false yap
        location.isActive = false;
        await location.save();
        
        res.json({ success: true, message: 'Lokasyon başarıyla silindi' });
    } catch (error) {
        console.error('Delete location error:', error);
        res.json({ success: false, message: 'Silme sırasında hata oluştu' });
    }
});

// Analytics page
router.get('/analytics', requireAuth, async (req, res) => {
    try {
        const todayAnalytics = await Analytics.getTodayAnalytics();
        const weeklyStats = await Analytics.getWeeklyStats();
        const monthlyStats = await Analytics.getMonthlyStats();
        const topCities = await Analytics.getTopCities(10);
        
        res.render('admin/analytics', {
            title: 'Analitikler',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            analytics: {
                today: todayAnalytics,
                weekly: weeklyStats,
                monthly: monthlyStats,
                topCities
            }
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.render('admin/analytics', {
            title: 'Analitikler',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            analytics: {
                today: null,
                weekly: [],
                monthly: [],
                topCities: []
            }
        });
    }
});

// Settings page
router.get('/settings', requireAuth, (req, res) => {
    res.render('admin/settings', {
        title: 'Ayarlar',
        layout: 'admin',
        admin: req.admin.toSafeJSON()
    });
});

// Setup 2FA
router.get('/setup-2fa', requireAuth, async (req, res) => {
    try {
        const secret = speakeasy.generateSecret({
            name: 'Yolcu Sensin Admin',
            issuer: 'Yolcu Sensin'
        });
        
        const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);
        
        res.render('admin/setup-2fa', {
            title: '2FA Kurulumu',
            layout: 'admin',
            admin: req.admin.toSafeJSON(),
            secret: secret.base32,
            qrCodeUrl
        });
    } catch (error) {
        console.error('2FA setup error:', error);
        res.redirect('/admin/settings');
    }
});

// Verify 2FA setup
router.post('/verify-2fa', requireAuth, async (req, res) => {
    try {
        const { secret, token } = req.body;
        
        const verified = speakeasy.totp.verify({
            secret: secret,
            encoding: 'base32',
            token: token,
            window: 2
        });
        
        if (verified) {
            req.admin.twoFactorSecret = secret;
            req.admin.twoFactorEnabled = true;
            await req.admin.save();
            
            res.json({ success: true, message: '2FA başarıyla etkinleştirildi' });
        } else {
            res.json({ success: false, message: 'Geçersiz kod' });
        }
    } catch (error) {
        console.error('2FA verification error:', error);
        res.json({ success: false, message: 'Doğrulama sırasında hata oluştu' });
    }
});

// Helper function to update location from contribution
async function updateLocationFromContribution(contribution) {
    try {
        let location = await Location.findByLocation(
            contribution.city,
            contribution.district,
            contribution.neighborhood
        );
        
        if (!location) {
            location = new Location({
                city: contribution.city,
                district: contribution.district,
                neighborhood: contribution.neighborhood,
                coordinates: contribution.coordinates || { lat: 0, lng: 0 },
                densityData: {
                    sakin: 0,
                    orta: 0,
                    kalabalik: 0,
                    lastUpdated: new Date()
                },
                places: []
            });
        }
        
        // Update density data
        await location.updateDensity(contribution.densityLevel);
        
        // Add place if exists
        if (contribution.placeName) {
            await location.addPlace({
                name: contribution.placeName,
                type: contribution.placeType || 'diğer',
                description: contribution.placeDescription,
                coordinates: contribution.coordinates
            });
        }
        
    } catch (error) {
        console.error('Location update error:', error);
    }
}

module.exports = router;
