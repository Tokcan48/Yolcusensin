const mongoose = require('mongoose');
const Location = require('../models/Location');
require('dotenv').config();

async function testRegions() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin');
        console.log('✅ MongoDB bağlantısı başarılı\n');

        const locations = await Location.getPopularLocations(3);
        console.log('📍 Lokasyon Sayısı:', locations.length);
        
        if (locations.length > 0) {
            console.log('\n📍 İlk Lokasyon Verisi:');
            console.log(JSON.stringify(locations[0], null, 2));
        } else {
            console.log('\n⚠️  Hiç lokasyon bulunamadı!');
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Hata:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

testRegions();

