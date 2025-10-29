// Endpoint Test Scripti
const http = require('http');

const PORT = process.env.PORT || 3000;
const BASE_URL = `http://localhost:${PORT}`;

const endpoints = [
    { path: '/', name: 'Ana Sayfa', expectedStatus: 200 },
    { path: '/harita', name: 'Harita Sayfası', expectedStatus: 200 },
    { path: '/bolgeler', name: 'Bölgeler Sayfası', expectedStatus: 200 },
    { path: '/hakkimizda', name: 'Hakkımızda', expectedStatus: 200 },
    { path: '/iletisim', name: 'İletişim', expectedStatus: 200 },
    { path: '/admin', name: 'Admin Giriş', expectedStatus: [200, 302] }, // 302 redirect normal
    { path: '/api/stats', name: 'API - İstatistikler', expectedStatus: 200 },
    { path: '/api/cities', name: 'API - Şehirler', expectedStatus: 200 },
    { path: '/api/heatmap-data', name: 'API - Heatmap Verileri', expectedStatus: 200 },
];

async function testEndpoint(endpoint) {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: endpoint.path,
            method: 'GET',
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                const expected = Array.isArray(endpoint.expectedStatus) 
                    ? endpoint.expectedStatus 
                    : [endpoint.expectedStatus];
                const passed = expected.includes(res.statusCode);
                resolve({
                    name: endpoint.name,
                    path: endpoint.path,
                    status: res.statusCode,
                    expected: Array.isArray(endpoint.expectedStatus) 
                        ? endpoint.expectedStatus.join(' veya ') 
                        : endpoint.expectedStatus,
                    passed,
                    size: data.length
                });
            });
        });

        req.on('error', (error) => {
            resolve({
                name: endpoint.name,
                path: endpoint.path,
                status: 'ERROR',
                expected: endpoint.expectedStatus,
                passed: false,
                error: error.message
            });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({
                name: endpoint.name,
                path: endpoint.path,
                status: 'TIMEOUT',
                expected: endpoint.expectedStatus,
                passed: false,
                error: 'Request timeout'
            });
        });

        req.end();
    });
}

async function runEndpointTests() {
    console.log('\n🔍 Endpoint Testleri Başlıyor...\n');
    console.log('='.repeat(60));

    const results = [];

    for (const endpoint of endpoints) {
        console.log(`\n📡 Test: ${endpoint.name} (${endpoint.path})`);
        const result = await testEndpoint(endpoint);
        results.push(result);

        if (result.passed) {
            console.log(`   ✅ Durum: ${result.status} (Beklenen: ${result.expected})`);
            console.log(`   📦 Boyut: ${result.size} bytes`);
        } else {
            console.log(`   ❌ Durum: ${result.status} (Beklenen: ${result.expected})`);
            if (result.error) {
                console.log(`   ⚠️  Hata: ${result.error}`);
            }
        }
    }

    // Özet
    console.log('\n' + '='.repeat(60));
    console.log('\n📊 Test Özeti:\n');

    const passed = results.filter(r => r.passed).length;
    const failed = results.filter(r => !r.passed).length;

    results.forEach(result => {
        const icon = result.passed ? '✅' : '❌';
        const status = typeof result.status === 'number' ? result.status : result.status;
        console.log(`${icon} ${result.name.padEnd(25)} ${status.toString().padStart(10)} ${result.path}`);
    });

    console.log(`\n${'='.repeat(60)}`);
    console.log(`\nToplam: ${results.length} | ✅ Başarılı: ${passed} | ❌ Başarısız: ${failed}\n`);

    if (failed === 0) {
        console.log('🎉 Tüm testler başarılı!\n');
    } else {
        console.log('⚠️  Bazı testler başarısız oldu.\n');
    }

    process.exit(failed === 0 ? 0 : 1);
}

// Testleri çalıştır
runEndpointTests().catch(error => {
    console.error('❌ Test çalıştırma hatası:', error.message);
    process.exit(1);
});

