// Başlangıç lokasyon verilerini yükleyen script
const mongoose = require('mongoose');
const Location = require('../models/Location');
require('dotenv').config();

const initialLocations = [
    // Antalya Bölgesi
    {
        city: 'Antalya',
        district: 'Muratpaşa',
        neighborhood: 'Konyaaltı',
        coordinates: { lat: 36.8857, lng: 30.6774 },
        densityData: {
            sakin: 5,
            orta: 15,
            kalabalik: 30,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Konyaaltı Plajı',
                type: 'plaj',
                description: 'Şehrin en popüler plajlarından biri, 7 km uzunluğunda',
                coordinates: { lat: 36.8857, lng: 30.6774 },
                isVerified: true,
                rating: 4.5
            }
        ],
        isActive: true
    },
    {
        city: 'Antalya',
        district: 'Kaş',
        neighborhood: 'Kalkan',
        coordinates: { lat: 36.2597, lng: 29.4131 },
        densityData: {
            sakin: 2,
            orta: 8,
            kalabalik: 18,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Kalkan Merkez',
                type: 'diğer',
                description: 'Tarihi liman kenti, şirin sokaklar',
                coordinates: { lat: 36.2597, lng: 29.4131 },
                isVerified: true,
                rating: 4.8
            }
        ],
        isActive: true
    },
    {
        city: 'Antalya',
        district: 'Alanya',
        neighborhood: 'Kleopatra Plajı',
        coordinates: { lat: 36.5434, lng: 32.0019 },
        densityData: {
            sakin: 3,
            orta: 12,
            kalabalik: 28,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Kleopatra Plajı',
                type: 'plaj',
                description: 'Altın kumlu ünlü plaj',
                coordinates: { lat: 36.5434, lng: 32.0019 },
                isVerified: true,
                rating: 4.7
            }
        ],
        isActive: true
    },
    
    // Muğla Bölgesi
    {
        city: 'Muğla',
        district: 'Bodrum',
        neighborhood: 'Yalıkavak',
        coordinates: { lat: 37.0570, lng: 27.2578 },
        densityData: {
            sakin: 3,
            orta: 10,
            kalabalik: 25,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Yalıkavak Marina',
                type: 'diğer',
                description: 'Lüks yat limanı ve restoranlar',
                coordinates: { lat: 37.0570, lng: 27.2578 },
                isVerified: true,
                rating: 4.6
            }
        ],
        isActive: true
    },
    {
        city: 'Muğla',
        district: 'Bodrum',
        neighborhood: 'Bitez',
        coordinates: { lat: 37.0306, lng: 27.2500 },
        densityData: {
            sakin: 4,
            orta: 14,
            kalabalik: 32,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Bitez Plajı',
                type: 'plaj',
                description: 'Küçük kumsal, sakin atmosfer',
                coordinates: { lat: 37.0306, lng: 27.2500 },
                isVerified: true,
                rating: 4.4
            }
        ],
        isActive: true
    },
    {
        city: 'Muğla',
        district: 'Marmaris',
        neighborhood: 'İçmeler',
        coordinates: { lat: 36.8550, lng: 28.2544 },
        densityData: {
            sakin: 3,
            orta: 12,
            kalabalik: 30,
            lastUpdated: new Date()
        },
        places: [],
        isActive: true
    },
    {
        city: 'Muğla',
        district: 'Fethiye',
        neighborhood: 'Ölüdeniz',
        coordinates: { lat: 36.5470, lng: 29.1147 },
        densityData: {
            sakin: 4,
            orta: 14,
            kalabalik: 32,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Ölüdeniz Plajı',
                type: 'plaj',
                description: 'Mavi Bayraklı dünyaca ünlü plaj',
                coordinates: { lat: 36.5470, lng: 29.1147 },
                isVerified: true,
                rating: 5.0
            }
        ],
        isActive: true
    },
    {
        city: 'Muğla',
        district: 'Datça',
        neighborhood: 'Palamutbükü',
        coordinates: { lat: 36.7244, lng: 27.6675 },
        densityData: {
            sakin: 5,
            orta: 8,
            kalabalik: 15,
            lastUpdated: new Date()
        },
        places: [],
        isActive: true
    },
    
    // İzmir Bölgesi
    {
        city: 'İzmir',
        district: 'Çeşme',
        neighborhood: 'Alaçatı',
        coordinates: { lat: 38.2785, lng: 26.3749 },
        densityData: {
            sakin: 8,
            orta: 20,
            kalabalik: 40,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Alaçatı Rüzgar Sörfü Merkezi',
                type: 'plaj',
                description: 'Dünya çapında ünlü rüzgar sörfü bölgesi',
                coordinates: { lat: 38.2785, lng: 26.3749 },
                isVerified: true,
                rating: 5.0
            }
        ],
        isActive: true
    },
    {
        city: 'İzmir',
        district: 'Çeşme',
        neighborhood: 'Altınkum',
        coordinates: { lat: 38.3500, lng: 26.2833 },
        densityData: {
            sakin: 6,
            orta: 18,
            kalabalik: 35,
            lastUpdated: new Date()
        },
        places: [],
        isActive: true
    },
    
    // Aydın Bölgesi
    {
        city: 'Aydın',
        district: 'Didim',
        neighborhood: 'Altınkum',
        coordinates: { lat: 37.3980, lng: 27.2870 },
        densityData: {
            sakin: 4,
            orta: 12,
            kalabalik: 28,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Altınkum Plajı',
                type: 'plaj',
                description: 'Altın sarısı kumu ile ünlü',
                coordinates: { lat: 37.3980, lng: 27.2870 },
                isVerified: true,
                rating: 4.6
            }
        ],
        isActive: true
    },
    
    // Balıkesir Bölgesi
    {
        city: 'Balıkesir',
        district: 'Ayvalık',
        neighborhood: 'Cunda',
        coordinates: { lat: 39.3205, lng: 26.6931 },
        densityData: {
            sakin: 6,
            orta: 18,
            kalabalik: 35,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Cunda Adası',
                type: 'diğer',
                description: 'Tarihi ada ve eski Rum evleri',
                coordinates: { lat: 39.3205, lng: 26.6931 },
                isVerified: true,
                rating: 4.8
            }
        ],
        isActive: true
    },
    {
        city: 'Balıkesir',
        district: 'Edremit',
        neighborhood: 'Akçay',
        coordinates: { lat: 39.5833, lng: 26.9167 },
        densityData: {
            sakin: 5,
            orta: 15,
            kalabalik: 30,
            lastUpdated: new Date()
        },
        places: [],
        isActive: true
    },
    
    // Muğla - Marmaris
    {
        city: 'Muğla',
        district: 'Marmaris',
        neighborhood: 'Marmaris Merkez',
        coordinates: { lat: 36.8549, lng: 28.2708 },
        densityData: {
            sakin: 2,
            orta: 10,
            kalabalik: 35,
            lastUpdated: new Date()
        },
        places: [],
        isActive: true
    },
    
    // Antalya - Side
    {
        city: 'Antalya',
        district: 'Manavgat',
        neighborhood: 'Side',
        coordinates: { lat: 36.7674, lng: 31.3892 },
        densityData: {
            sakin: 3,
            orta: 11,
            kalabalik: 26,
            lastUpdated: new Date()
        },
        places: [
            {
                name: 'Side Antik Tiyatro',
                type: 'müze',
                description: 'Antik Roma tiyatrosu',
                coordinates: { lat: 36.7674, lng: 31.3892 },
                isVerified: true,
                rating: 4.7
            }
        ],
        isActive: true
    }
];

async function seedLocations() {
    try {
        // MongoDB bağlantısı
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin');
        console.log('✅ MongoDB bağlantısı başarılı\n');

        // Mevcut lokasyonları kontrol et
        const existingCount = await Location.countDocuments();
        console.log(`📍 Mevcut lokasyon sayısı: ${existingCount}\n`);

        // Seed verilerini ekle
        let added = 0;
        let skipped = 0;
        let updated = 0;

        console.log('🔄 Lokasyon verileri ekleniyor...\n');

        for (const locationData of initialLocations) {
            const existing = await Location.findOne({
                city: locationData.city,
                district: locationData.district,
                neighborhood: locationData.neighborhood
            });

            if (existing) {
                // Mevcut lokasyonu güncelle (yoğunluk verilerini birleştir)
                existing.densityData.sakin = Math.max(existing.densityData.sakin, locationData.densityData.sakin);
                existing.densityData.orta = Math.max(existing.densityData.orta, locationData.densityData.orta);
                existing.densityData.kalabalik = Math.max(existing.densityData.kalabalik, locationData.densityData.kalabalik);
                existing.densityData.lastUpdated = new Date();
                
                // Yeni mekanları ekle (yoksa)
                if (locationData.places && locationData.places.length > 0) {
                    for (const place of locationData.places) {
                        const placeExists = existing.places.some(p => p.name === place.name);
                        if (!placeExists) {
                            existing.places.push({
                                ...place,
                                createdAt: new Date()
                            });
                        }
                    }
                }
                
                await existing.save();
                console.log(`🔄 Güncellendi: ${locationData.city} - ${locationData.district}${locationData.neighborhood ? ' - ' + locationData.neighborhood : ''}`);
                updated++;
            } else {
                const location = new Location(locationData);
                await location.save();
                console.log(`✅ Eklendi: ${locationData.city} - ${locationData.district}${locationData.neighborhood ? ' - ' + locationData.neighborhood : ''}`);
                added++;
            }
        }

        console.log('\n' + '='.repeat(60));
        console.log('\n📊 Özet:');
        console.log(`   ✅ Yeni eklenen: ${added}`);
        console.log(`   🔄 Güncellenen: ${updated}`);
        console.log(`   ⏭️  Atlanan: ${skipped}`);
        console.log(`   📍 Toplam lokasyon: ${await Location.countDocuments()}`);
        console.log('\n✅ Lokasyon verileri başarıyla yüklendi!\n');

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Seed hatası:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

seedLocations();

