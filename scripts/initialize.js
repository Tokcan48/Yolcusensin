// MongoDB bağlantı ve başlangıç verilerini oluşturan script

const mongoose = require('mongoose');
const Admin = require('../models/Admin');
require('dotenv').config();

async function initialize() {
    try {
        // MongoDB bağlantısı
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        
        console.log('MongoDB bağlantısı başarılı');

        // Default admin oluştur
        await Admin.createDefaultAdmin();
        console.log('Default admin oluşturuldu');

        console.log('\n✅ Yolcu Sensin başlangıç verileri oluşturuldu!');
        console.log('\n📝 Default Admin Bilgileri:');
        console.log('   Username: admin');
        console.log('   Password: admin123');
        console.log('\n⚠️  Production ortamında şifreyi mutlaka değiştirin!\n');
        
        process.exit(0);
    } catch (error) {
        console.error('Başlangıç hatası:', error);
        process.exit(1);
    }
}

initialize();
