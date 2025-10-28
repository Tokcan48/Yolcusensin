# Yolcu Sensin - Tatil Yoğunluk Haritası Projesi

## Kurulum Talimatları

### Gereksinimler
- Node.js (v14 veya üzeri)
- MongoDB (v4 veya üzeri)
- NPM veya Yarn

### Adım 1: Bağımlılıkları Yükleyin

PowerShell kullanıyorsanız:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
npm install
```

CMD veya Git Bash kullanıyorsanız:
```bash
npm install
```

### Adım 2: Environment Dosyasını Oluşturun

`env.example` dosyasını kopyalayıp `.env` olarak kaydedin ve gerekli bilgileri doldurun:

```bash
copy env.example .env
```

`.env` dosyasında düzenleme yapın:
```
MONGODB_URI=mongodb://localhost:27017/yolcu-sensin
SESSION_SECRET=your-super-secret-session-key-here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### Adım 3: MongoDB'yi Başlatın

MongoDB'nin kurulu ve çalışır durumda olduğundan emin olun:

```bash
mongod
```

### Adım 4: Başlangıç Verilerini Oluşturun

```bash
node scripts/initialize.js
```

Bu komut default admin kullanıcısını oluşturur:
- Username: `admin`
- Password: `admin123`

### Adım 5: Sunucuyu Başlatın

Development modu:
```bash
npm run dev
```

Production modu:
```bash
npm start
```

### Adım 6: Uygulamaya Erişin

- Ana Site: http://localhost:3000
- Admin Panel: http://localhost:3000/admin
- Admin Giriş Bilgileri: admin / admin123

## Proje Yapısı

```
Yolcusensin/
├── config/           # Konfigürasyon dosyaları
├── middleware/       # Express middleware'leri
├── models/          # MongoDB modelleri
├── routes/          # Route dosyaları
├── public/          # Statik dosyalar
│   ├── css/
│   ├── js/
│   ├── images/
│   └── uploads/
├── views/           # Handlebars view dosyaları
│   ├── layouts/    # Layout şablonları
│   ├── partials/   # Partial şablonları
│   ├── admin/      # Admin panel sayfaları
│   └── *.handlebars # Sayfa şablonları
├── scripts/        # Yardımcı scriptler
├── server.js       # Ana sunucu dosyası
├── package.json    # Bağımlılıklar
└── README.md       # Proje dokümantasyonu
```

## Özellikler

### Kullanıcı Özellikleri
- ✅ Gerçek zamanlı yoğunluk haritası
- ✅ Kullanıcı anketi (şehir/ilçe/yoğunluk)
- ✅ Mekan ekleme ve görüntüleme
- ✅ Lokasyon bazlı yoğunluk verileri
- ✅ Son katkılar listesi
- ✅ Popüler bölgeler

### Admin Özellikleri
- ✅ Katkı yönetimi (onaylama/reddetme)
- ✅ Lokasyon yönetimi
- ✅ Analitikler ve istatistikler
- ✅ 2FA (İki faktörlü doğrulama)
- ✅ Güvenlik ve rate limiting
- ✅ Dashboard ve raporlar

### Güvenlik
- ✅ XSS koruması
- ✅ Input validation
- ✅ Rate limiting
- ✅ Helmet.js ile güvenlik header'ları
- ✅ MongoDB NoSQL injection koruması
- ✅ Session yönetimi
- ✅ 2FA desteği

## API Endpoints

### Public API
- `GET /` - Ana sayfa
- `GET /harita` - Harita sayfası
- `GET /bolgeler` - Bölgeler sayfası
- `GET /hakkimizda` - Hakkımızda
- `GET /iletisim` - İletişim
- `POST /api/survey` - Anket gönderimi
- `POST /api/contribute` - Katkı gönderimi
- `GET /api/heatmap-data` - Harita verileri
- `GET /api/location/:id` - Lokasyon detayları

### Admin API
- `GET /admin` - Admin dashboard
- `GET /admin/contributions` - Katkı yönetimi
- `GET /admin/locations` - Lokasyon yönetimi
- `GET /admin/analytics` - Analitikler
- `GET /admin/settings` - Ayarlar

## Geliştirme

### Yeni Özellik Ekleme
1. İlgili model dosyasını oluşturun (`models/`)
2. Route dosyasını ekleyin (`routes/`)
3. View dosyasını oluşturun (`views/`)
4. API endpoint'ini ekleyin (`routes/api.js`)

### Veritabanı Değişiklikleri
Model dosyalarını düzenledikten sonra:
1. Veritabanını sıfırlamak için MongoDB'yi durdurun
2. Veritabanını silin
3. `node scripts/initialize.js` komutunu çalıştırın
4. Sunucuyu yeniden başlatın

## Deployment

### Production Hazırlığı
1. `.env` dosyasında `NODE_ENV=production` ayarlayın
2. Admin şifresini güçlü bir şifre ile değiştirin
3. `SESSION_SECRET` değerini güçlü ve rastgele bir değer ile değiştirin
4. MongoDB bağlantı string'ini production server'a göre güncelleyin
5. SSL sertifikası kurun (HTTPS için)

### PM2 ile Deployment
```bash
npm install -g pm2
pm2 start server.js --name yolcu-sensin
pm2 save
pm2 startup
```

## Sorun Giderme

### MongoDB Bağlantı Hatası
- MongoDB'nin çalıştığından emin olun: `mongod`
- `.env` dosyasındaki `MONGODB_URI` değerini kontrol edin

### Port Kullanımda
- Farklı bir port kullanın: `PORT=3001 npm start`

### Admin Giriş Yapamıyor
- Veritabanında admin kullanıcısının olup olmadığını kontrol edin
- `node scripts/initialize.js` komutunu tekrar çalıştırın

## Lisans
MIT License

## İletişim
info@yolcusensin.com
