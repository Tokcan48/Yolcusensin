const express = require('express');
const router = express.Router();
const Contribution = require('../models/Contribution');
const Location = require('../models/Location');
const Analytics = require('../models/Analytics');
const middleware = require('../middleware');

// Ana sayfa
router.get('/', async (req, res) => {
    try {
        // Son katkıları al
        const recentContributions = await Contribution.getRecentContributions(10);
        
        // Popüler lokasyonları al
        const popularLocations = await Location.getPopularLocations(8);
        
        // Günlük istatistikleri al
        const todayAnalytics = await Analytics.getTodayAnalytics();
        
        res.render('index', {
            title: 'Anasayfa',
            currentPage: 'home',
            recentContributions,
            popularLocations,
            todayAnalytics: todayAnalytics.toObject()
        });
    } catch (error) {
        console.error('Ana sayfa hatası:', error);
        res.render('index', {
            title: 'Anasayfa',
            currentPage: 'home',
            recentContributions: [],
            popularLocations: [],
            todayAnalytics: null
        });
    }
});

// Harita sayfası
router.get('/harita', async (req, res) => {
    try {
        // Harita verilerini al
        const heatmapData = await Location.getHeatmapData();
        
        res.render('map', {
            title: 'Yoğunluk Haritası',
            currentPage: 'map',
            heatmapData: JSON.stringify(heatmapData)
        });
    } catch (error) {
        console.error('Harita sayfası hatası:', error);
        res.render('map', {
            title: 'Yoğunluk Haritası',
            currentPage: 'map',
            heatmapData: JSON.stringify([])
        });
    }
});

// Oteller sayfası
router.get('/oteller', async (req, res) => {
    try {
        // Sadece oteller
        const hotels = await Location.find({ type: 'otel' }).sort({ createdAt: -1 }).limit(50);
        
        res.render('hotels', {
            title: 'Oteller',
            currentPage: 'hotels',
            hotels
        });
    } catch (error) {
        console.error('Oteller sayfası hatası:', error);
        res.render('hotels', {
            title: 'Oteller',
            currentPage: 'hotels',
            hotels: []
        });
    }
});

// Yemek Yerleri sayfası
router.get('/yemek-yerleri', async (req, res) => {
    try {
        // Restoran ve cafe
        const restaurants = await Location.find({ type: { $in: ['restoran', 'cafe'] } }).sort({ createdAt: -1 }).limit(50);
        
        res.render('restaurants', {
            title: 'Yemek Yerleri',
            currentPage: 'restaurants',
            restaurants
        });
    } catch (error) {
        console.error('Yemek yerleri sayfası hatası:', error);
        res.render('restaurants', {
            title: 'Yemek Yerleri',
            currentPage: 'restaurants',
            restaurants: []
        });
    }
});

// Bölgeler sayfası
router.get('/bolgeler', async (req, res) => {
    try {
        const { city, district } = req.query;
        
        let locations;
        if (city && district) {
            locations = await Location.findByLocation(city, district);
            locations = locations ? [locations] : [];
        } else {
            locations = await Location.getPopularLocations(20);
        }
        
        // Şehir listesi
        const cities = await Location.distinct('city');
        
        res.render('regions', {
            title: 'Bölgeler',
            currentPage: 'regions',
            locations,
            cities,
            selectedCity: city,
            selectedDistrict: district
        });
    } catch (error) {
        console.error('Bölgeler sayfası hatası:', error);
        res.render('regions', {
            title: 'Bölgeler',
            currentPage: 'regions',
            locations: [],
            cities: [],
            selectedCity: null,
            selectedDistrict: null
        });
    }
});

// Hakkımızda sayfası
router.get('/hakkimizda', (req, res) => {
    res.render('about', {
        title: 'Hakkımızda',
        currentPage: 'about'
    });
});

// İletişim sayfası
router.get('/iletisim', (req, res) => {
    res.render('contact', {
        title: 'İletişim',
        currentPage: 'contact'
    });
});

// İletişim formu gönderimi
router.post('/iletisim', middleware.contactValidation, middleware.validateRequest, async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        
        // Basit validasyon
        if (!name || !email || !subject || !message) {
            return res.render('contact', {
                title: 'İletişim',
                currentPage: 'contact',
                error: 'Tüm alanları doldurunuz.',
                formData: req.body
            });
        }
        
        // Email validasyonu
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.render('contact', {
                title: 'İletişim',
                currentPage: 'contact',
                error: 'Geçerli bir e-posta adresi giriniz.',
                formData: req.body
            });
        }
        
        // Burada gerçek bir e-posta gönderimi yapılabilir
        // Şimdilik sadece başarı mesajı gösteriyoruz
        
        res.render('contact', {
            title: 'İletişim',
            currentPage: 'contact',
            success: 'Mesajınız başarıyla gönderildi. En kısa sürede size dönüş yapacağız.'
        });
        
    } catch (error) {
        console.error('İletişim formu hatası:', error);
        res.render('contact', {
            title: 'İletişim',
            currentPage: 'contact',
            error: 'Mesaj gönderilirken hata oluştu. Lütfen tekrar deneyin.',
            formData: req.body
        });
    }
});

// 404 sayfası
router.get('/404', (req, res) => {
    res.render('404', {
        title: 'Sayfa Bulunamadı',
        currentPage: '404'
    });
});

// 500 sayfası
router.get('/500', (req, res) => {
    res.render('500', {
        title: 'Sunucu Hatası',
        currentPage: '500'
    });
});

module.exports = router;
