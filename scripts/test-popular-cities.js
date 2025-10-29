const mongoose = require('mongoose');
const Location = require('../models/Location');
require('dotenv').config();

async function testPopularCities() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin');
        console.log('✅ MongoDB bağlantısı başarılı\n');

        // Location verilerinden şehir bazlı toplam katkıları hesapla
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

        console.log('📍 Şehir bazlı sonuçlar:');
        console.log(JSON.stringify(locationsByCity, null, 2));

        // Örnek Location kontrolü
        const sampleLocation = await Location.findOne({ isActive: true });
        console.log('\n📋 Örnek Location:');
        if (sampleLocation) {
            console.log('City:', sampleLocation.city);
            console.log('DensityData:', JSON.stringify(sampleLocation.densityData, null, 2));
        } else {
            console.log('Aktif location bulunamadı');
        }

        // Formatlanmış sonuç
        const popularLocations = locationsByCity.map(item => {
            const total = item.sakin + item.orta + item.kalabalik;
            let averageDensity = 'orta';
            if (total > 0) {
                const sakinRatio = item.sakin / total;
                const kalabalikRatio = item.kalabalik / total;
                if (kalabalikRatio > 0.5) {
                    averageDensity = 'kalabalik';
                } else if (sakinRatio > 0.5) {
                    averageDensity = 'sakin';
                }
            }
            
            return {
                locationString: item._id,
                city: item._id,
                district: null,
                neighborhood: null,
                totalContributions: item.totalContributions || 0,
                averageDensity: averageDensity,
                densityData: {
                    sakin: item.sakin || 0,
                    orta: item.orta || 0,
                    kalabalik: item.kalabalik || 0
                }
            };
        });

        console.log('\n✅ Formatlanmış popularLocations:');
        console.log(JSON.stringify(popularLocations, null, 2));
        console.log('\n📍 Toplam:', popularLocations.length, 'şehir');

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Hata:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

testPopularCities();

