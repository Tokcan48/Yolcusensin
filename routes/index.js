const express = require('express');
const router = express.Router();
const Contribution = require('../models/Contribution');
const Location = require('../models/Location');
const Analytics = require('../models/Analytics');
const middleware = require('../middleware');

// Ana sayfa
router.get('/', async (req, res) => {
    try {
        // Son katkıları al (artık toObject ile dönüyor)
        const recentContributions = await Contribution.getRecentContributions(10);
        
        // Popüler şehirleri al - önce Contribution'lardan, yoksa Location'lardan
        let popularCities = [];
        
        // Önce onaylanmış katkılardan şehir bazlı verileri al
        const contributionsByCity = await Contribution.aggregate([
            { $match: { status: 'approved' } },
            { $group: {
                _id: '$city',
                totalContributions: { $sum: 1 },
                densityCounts: {
                    $push: '$densityLevel'
                }
            }},
            { $project: {
                city: '$_id',
                totalContributions: 1,
                sakin: { 
                    $size: { 
                        $filter: { 
                            input: '$densityCounts', 
                            as: 'level', 
                            cond: { $eq: ['$$level', 'sakin'] } 
                        } 
                    } 
                },
                orta: { 
                    $size: { 
                        $filter: { 
                            input: '$densityCounts', 
                            as: 'level', 
                            cond: { $eq: ['$$level', 'orta'] } 
                        } 
                    } 
                },
                kalabalik: { 
                    $size: { 
                        $filter: { 
                            input: '$densityCounts', 
                            as: 'level', 
                            cond: { $eq: ['$$level', 'kalabalik'] } 
                        } 
                    } 
                }
            }},
            { $sort: { totalContributions: -1 } },
            { $limit: 8 }
        ]);
        
        // Eğer onaylanmış katkı varsa onları kullan
        if (contributionsByCity.length > 0) {
            popularCities = contributionsByCity;
        } else {
            // Yoksa Location verilerinden şehir bazlı toplam katkıları hesapla
            const locationsByCity = await Location.aggregate([
                { $match: { isActive: true } },
                { $group: {
                    _id: '$city',
                    totalContributions: { 
                        $sum: { 
                            $add: [
                                { $ifNull: ['$densityData.sakin', 0] },
                                { $ifNull: ['$densityData.orta', 0] },
                                { $ifNull: ['$densityData.kalabalik', 0] }
                            ]
                        }
                    },
                    sakin: { $sum: { $ifNull: ['$densityData.sakin', 0] } },
                    orta: { $sum: { $ifNull: ['$densityData.orta', 0] } },
                    kalabalik: { $sum: { $ifNull: ['$densityData.kalabalik', 0] } }
                }},
                { $sort: { totalContributions: -1 } },
                { $limit: 8 }
            ]);
            
            popularCities = locationsByCity.map(item => ({
                city: item._id,
                totalContributions: item.totalContributions,
                sakin: item.sakin,
                orta: item.orta,
                kalabalik: item.kalabalik
            }));
        }
        
        // Ortalama yoğunluk hesapla ve formatla
        const popularLocations = popularCities.map(city => {
            const total = city.sakin + city.orta + city.kalabalik;
            let averageDensity = 'orta';
            if (total > 0) {
                const sakinRatio = city.sakin / total;
                const kalabalikRatio = city.kalabalik / total;
                if (kalabalikRatio > 0.5) {
                    averageDensity = 'kalabalik';
                } else if (sakinRatio > 0.5) {
                    averageDensity = 'sakin';
                }
            }
            
            // City adını al (city.city veya city._id'den)
            const cityName = city.city || city._id || 'Bilinmeyen';
            
            return {
                locationString: cityName,
                city: cityName,
                district: null,
                neighborhood: null,
                totalContributions: city.totalContributions || 0,
                averageDensity: averageDensity,
                densityData: {
                    sakin: city.sakin || 0,
                    orta: city.orta || 0,
                    kalabalik: city.kalabalik || 0
                }
            };
        });
        
        // Günlük istatistikleri al
        let todayAnalytics = null;
        try {
            const analytics = await Analytics.getTodayAnalytics();
            todayAnalytics = analytics ? analytics.toObject() : null;
        } catch (analyticsError) {
            console.error('Analytics hatası:', analyticsError);
            todayAnalytics = null;
        }
        
        // Debug log
        console.log('📊 Popular Locations Count:', popularLocations.length);
        console.log('📊 Popular Locations Data:', JSON.stringify(popularLocations.slice(0, 3), null, 2));
        
        res.render('index', {
            title: 'Anasayfa',
            currentPage: 'home',
            recentContributions,
            popularLocations,
            todayAnalytics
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
            const location = await Location.findByLocation(city, district);
            if (location) {
                locations = [location.toObject({ virtuals: true })];
                // _id'yi id'ye çevir
                locations.forEach(loc => {
                    loc.id = loc._id.toString();
                });
            } else {
                locations = [];
            }
        } else {
            locations = await Location.getPopularLocations(20);
        }
        
        // Debug logları
        console.log('📍 Bölgeler Sayfası - Lokasyon Sayısı:', locations.length);
        if (locations.length > 0) {
            console.log('📍 İlk Lokasyon Örneği:', JSON.stringify(locations[0], null, 2));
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
