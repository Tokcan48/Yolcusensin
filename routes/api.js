const express = require('express');
const router = express.Router();
const Contribution = require('../models/Contribution');
const Location = require('../models/Location');
const Analytics = require('../models/Analytics');
const middleware = require('../middleware');

// API Routes

// Anket gönderimi
router.post('/survey', middleware.contributionLimiter, middleware.surveyValidation, middleware.validateRequest, async (req, res) => {
    try {
        const { city, district, neighborhood, densityLevel, placeName, placeType, placeDescription } = req.body;
        
        // Validasyon
        if (!city || !district || !densityLevel) {
            return res.json({
                success: false,
                message: 'Şehir, ilçe ve yoğunluk durumu zorunludur.'
            });
        }
        
        // IP adresini al
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('User-Agent');
        
        // Yeni katkı oluştur
        const contribution = new Contribution({
            ipAddress,
            userAgent,
            city: city.trim(),
            district: district.trim(),
            neighborhood: neighborhood ? neighborhood.trim() : undefined,
            densityLevel,
            placeName: placeName ? placeName.trim() : undefined,
            placeType: placeType || undefined,
            placeDescription: placeDescription ? placeDescription.trim() : undefined,
            status: 'pending'
        });
        
        await contribution.save();
        
        // Lokasyon verilerini güncelle
        await updateLocationData(contribution);
        
        // Analytics güncelle
        await updateAnalytics(contribution);
        
        res.json({
            success: true,
            message: 'Anketiniz başarıyla gönderildi!'
        });
        
    } catch (error) {
        console.error('Anket gönderimi hatası:', error);
        res.json({
            success: false,
            message: 'Anket gönderilirken hata oluştu.'
        });
    }
});

// Katkı gönderimi
router.post('/contribute', middleware.contributionLimiter, middleware.surveyValidation, middleware.validateRequest, async (req, res) => {
    try {
        const { city, district, neighborhood, densityLevel, placeName, placeType, placeDescription, lat, lng } = req.body;
        
        // Validasyon
        if (!city || !district || !densityLevel) {
            return res.json({
                success: false,
                message: 'Şehir, ilçe ve yoğunluk durumu zorunludur.'
            });
        }
        
        // IP adresini al
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('User-Agent');
        
        // Günlük katkı limitini kontrol et
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayContributions = await Contribution.countDocuments({
            ipAddress,
            createdAt: { $gte: today }
        });
        
        if (todayContributions >= 5) {
            return res.json({
                success: false,
                message: 'Günlük katkı limitiniz dolmuştur. Yarın tekrar deneyin.'
            });
        }
        
        // Yeni katkı oluştur
        const contribution = new Contribution({
            ipAddress,
            userAgent,
            city: city.trim(),
            district: district.trim(),
            neighborhood: neighborhood ? neighborhood.trim() : undefined,
            densityLevel,
            placeName: placeName ? placeName.trim() : undefined,
            placeType: placeType || undefined,
            placeDescription: placeDescription ? placeDescription.trim() : undefined,
            coordinates: lat && lng ? { lat: parseFloat(lat), lng: parseFloat(lng) } : undefined,
            status: 'pending'
        });
        
        await contribution.save();
        
        // Lokasyon verilerini güncelle
        await updateLocationData(contribution);
        
        // Analytics güncelle
        await updateAnalytics(contribution);
        
        res.json({
            success: true,
            message: 'Katkınız başarıyla gönderildi!'
        });
        
    } catch (error) {
        console.error('Katkı gönderimi hatası:', error);
        res.json({
            success: false,
            message: 'Katkı gönderilirken hata oluştu.'
        });
    }
});

// Harita verilerini al
router.get('/heatmap-data', async (req, res) => {
    try {
        const heatmapData = await Location.getHeatmapData();
        
        res.json({
            success: true,
            data: heatmapData
        });
    } catch (error) {
        console.error('Harita verisi hatası:', error);
        res.json({
            success: false,
            message: 'Harita verileri yüklenirken hata oluştu.'
        });
    }
});

// Lokasyon detayları
router.get('/location/:id', async (req, res) => {
    try {
        const location = await Location.findById(req.params.id);
        
        if (!location) {
            return res.json({
                success: false,
                message: 'Lokasyon bulunamadı.'
            });
        }
        
        res.json({
            success: true,
            data: location.toPublicJSON()
        });
    } catch (error) {
        console.error('Lokasyon detay hatası:', error);
        res.json({
            success: false,
            message: 'Lokasyon bilgileri alınırken hata oluştu.'
        });
    }
});

// Şehir listesi
router.get('/cities', async (req, res) => {
    try {
        const cities = await Location.distinct('city');
        
        res.json({
            success: true,
            data: cities.sort()
        });
    } catch (error) {
        console.error('Şehir listesi hatası:', error);
        res.json({
            success: false,
            message: 'Şehir listesi alınırken hata oluştu.'
        });
    }
});

// İlçe listesi
router.get('/districts/:city', async (req, res) => {
    try {
        const districts = await Location.distinct('district', { city: req.params.city });
        
        res.json({
            success: true,
            data: districts.sort()
        });
    } catch (error) {
        console.error('İlçe listesi hatası:', error);
        res.json({
            success: false,
            message: 'İlçe listesi alınırken hata oluştu.'
        });
    }
});

// Son katkılar
router.get('/recent-contributions', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const contributions = await Contribution.getRecentContributions(limit);
        
        res.json({
            success: true,
            data: contributions
        });
    } catch (error) {
        console.error('Son katkılar hatası:', error);
        res.json({
            success: false,
            message: 'Son katkılar alınırken hata oluştu.'
        });
    }
});

// İstatistikler
router.get('/stats', async (req, res) => {
    try {
        const todayAnalytics = await Analytics.getTodayAnalytics();
        const weeklyStats = await Analytics.getWeeklyStats();
        const topCities = await Analytics.getTopCities(10);
        
        res.json({
            success: true,
            data: {
                today: todayAnalytics,
                weekly: weeklyStats,
                topCities
            }
        });
    } catch (error) {
        console.error('İstatistik hatası:', error);
        res.json({
            success: false,
            message: 'İstatistikler alınırken hata oluştu.'
        });
    }
});

// Helper functions
async function updateLocationData(contribution) {
    try {
        let location = await Location.findByLocation(
            contribution.city,
            contribution.district,
            contribution.neighborhood
        );
        
        if (!location) {
            // Yeni lokasyon oluştur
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
        
        // Yoğunluk verilerini güncelle
        await location.updateDensity(contribution.densityLevel);
        
        // Mekan ekle (varsa)
        if (contribution.placeName) {
            await location.addPlace({
                name: contribution.placeName,
                type: contribution.placeType || 'diğer',
                description: contribution.placeDescription,
                coordinates: contribution.coordinates
            });
        }
        
    } catch (error) {
        console.error('Lokasyon güncelleme hatası:', error);
    }
}

async function updateAnalytics(contribution) {
    try {
        const todayAnalytics = await Analytics.getTodayAnalytics();
        
        // Günlük istatistikleri güncelle
        todayAnalytics.dailyStats.totalContributions++;
        
        // Yoğunluk dağılımını güncelle
        if (todayAnalytics.densityDistribution[contribution.densityLevel] !== undefined) {
            todayAnalytics.densityDistribution[contribution.densityLevel]++;
        }
        
        // Şehir istatistiklerini güncelle
        await todayAnalytics.addCityStat(
            contribution.city,
            1,
            contribution.densityLevel
        );
        
        // Mekan türü istatistiklerini güncelle
        if (contribution.placeType) {
            await todayAnalytics.addPlaceTypeStat(contribution.placeType, 1);
        }
        
        await todayAnalytics.save();
        
    } catch (error) {
        console.error('Analytics güncelleme hatası:', error);
    }
}

module.exports = router;
