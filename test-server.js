// Yolcu Sensin Proje Test Scripti
const http = require('http');
const mongoose = require('mongoose');
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin';

const tests = [];
const results = [];

function test(name, fn) {
    tests.push({ name, fn });
}

async function runTests() {
    console.log('\n🧪 Yolcu Sensin Proje Testleri Başlıyor...\n');
    console.log('='.repeat(50));

    // Test 1: MongoDB Bağlantısı
    test('MongoDB Bağlantısı', async () => {
        try {
            await mongoose.connect(MONGODB_URI);
            console.log('✓ MongoDB\'ye bağlanıldı');
            await mongoose.connection.close();
            return true;
        } catch (error) {
            console.log('✗ MongoDB bağlantı hatası:', error.message);
            return false;
        }
    });

    // Test 2: Sunucu Başlatma
    test('Sunucu Başlatma', async () => {
        return new Promise((resolve) => {
            try {
                const app = require('./server');
                
                // Sunucunun başlaması için kısa bir bekleme
                setTimeout(async () => {
                    try {
                        const response = await makeRequest('GET', '/');
                        const status = response.status === 200 || response.status === 404;
                        console.log(status ? '✓ Sunucu çalışıyor' : `✗ Sunucu yanıt vermiyor (Status: ${response.status})`);
                        await mongoose.connection.close();
                        resolve(status);
                        process.exit(status ? 0 : 1);
                    } catch (error) {
                        console.log('✗ Sunucu test hatası:', error.message);
                        await mongoose.connection.close();
                        resolve(false);
                        process.exit(1);
                    }
                }, 3000);
            } catch (error) {
                console.log('✗ Sunucu başlatma hatası:', error.message);
                resolve(false);
                process.exit(1);
            }
        });
    });

    // Test 3: Ana Sayfa Endpoint
    test('Ana Sayfa Endpoint (/)', async () => {
        try {
            const response = await makeRequest('GET', '/');
            return response.status === 200;
        } catch (error) {
            return false;
        }
    });

    // Testleri çalıştır
    for (const { name, fn } of tests) {
        console.log(`\n📋 Test: ${name}`);
        try {
            const result = await fn();
            results.push({ name, passed: result });
        } catch (error) {
            console.log(`✗ Hata: ${error.message}`);
            results.push({ name, passed: false });
        }
    }

    // Sonuçları göster
    console.log('\n' + '='.repeat(50));
    console.log('\n📊 Test Sonuçları:\n');
    
    let passed = 0;
    let failed = 0;
    
    results.forEach(result => {
        if (result.passed) {
            console.log(`✅ ${result.name}`);
            passed++;
        } else {
            console.log(`❌ ${result.name}`);
            failed++;
        }
    });
    
    console.log(`\nToplam: ${results.length} | Geçti: ${passed} | Başarısız: ${failed}\n`);
    
    process.exit(failed === 0 ? 0 : 1);
}

function makeRequest(method, path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: path,
            method: method
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    headers: res.headers,
                    body: data
                });
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.end();
    });
}

// Testleri başlat
runTests().catch(error => {
    console.error('Test çalıştırma hatası:', error);
    process.exit(1);
});

