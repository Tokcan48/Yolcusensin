const mongoose = require('mongoose');
const Contribution = require('../models/Contribution');
const Location = require('../models/Location');
require('dotenv').config();

async function checkContributions() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin');
        console.log('✅ MongoDB bağlantısı başarılı\n');

        const totalContributions = await Contribution.countDocuments();
        const approvedContributions = await Contribution.countDocuments({ status: 'approved' });
        const pendingContributions = await Contribution.countDocuments({ status: 'pending' });
        
        console.log('📊 Katkı İstatistikleri:');
        console.log(`   Toplam: ${totalContributions}`);
        console.log(`   Onaylanmış: ${approvedContributions}`);
        console.log(`   Bekleyen: ${pendingContributions}\n`);

        // Şehir bazlı katkı sayıları
        const citiesWithContributions = await Contribution.aggregate([
            { $match: { status: 'approved' } },
            { $group: {
                _id: '$city',
                count: { $sum: 1 }
            }},
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        console.log('🏙️ Şehir Bazlı Katkılar (Onaylanmış):');
        if (citiesWithContributions.length > 0) {
            citiesWithContributions.forEach(city => {
                console.log(`   ${city._id}: ${city.count} katkı`);
            });
        } else {
            console.log('   Henüz onaylanmış katkı yok');
        }

        // Location verilerinden şehir bazlı toplam katkı sayıları
        console.log('\n📍 Location Bazlı Şehir Katkıları:');
        const locationsByCity = await Location.aggregate([
            { $match: { isActive: true } },
            { $group: {
                _id: '$city',
                totalContributions: { $sum: '$totalContributions' },
                locationCount: { $sum: 1 }
            }},
            { $sort: { totalContributions: -1 } },
            { $limit: 10 }
        ]);

        if (locationsByCity.length > 0) {
            locationsByCity.forEach(city => {
                console.log(`   ${city._id}: ${city.totalContributions} katkı (${city.locationCount} lokasyon)`);
            });
        } else {
            console.log('   Henüz lokasyon yok');
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Hata:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

checkContributions();

