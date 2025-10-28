# Yolcu Sensin - Tatil Yoğunluk Haritası

Tatilcilerin hangi bölgede yoğun olduğunu gösteren interaktif harita uygulaması.

## 🚀 Özellikler

### Kullanıcı Özellikleri
- 📍 Gerçek zamanlı yoğunluk haritası
- 📊 Kullanıcı anketi ve katkı sistemi
- 🏖️ Lokasyon bazlı yoğunluk verileri
- 🔍 Popüler bölgeler ve mekanlar
- 📱 Mobile-first responsive tasarım

### Admin Özellikleri
- 👥 Katkı yönetimi (onaylama/reddetme)
- 📍 Lokasyon yönetimi
- 📈 Detaylı analitikler ve istatistikler
- 🔐 İki faktörlü doğrulama (2FA)
- 🛡️ Güvenlik ve rate limiting

## 🛠️ Teknoloji Stack

- **Frontend**: HTML + Handlebars + TailwindCSS
- **Backend**: Node.js + Express.js
- **Veritabanı**: MongoDB
- **Map**: Leaflet.js
- **Charts**: Chart.js

## 📦 Kurulum

Detaylı kurulum talimatları için [KURULUM.md](./KURULUM.md) dosyasına bakın.

### Hızlı Başlangıç

```bash
# 1. Bağımlılıkları yükleyin
npm install

# 2. Environment dosyasını oluşturun
copy env.example .env

# 3. .env dosyasını düzenleyin
# MongoDB bağlantı bilgilerini güncelleyin

# 4. Başlangıç verilerini oluşturun
node scripts/initialize.js

# 5. Sunucuyu başlatın
npm run dev
```

### Varsayılan Admin Bilgileri
- **URL**: http://localhost:3000/admin
- **Username**: admin
- **Password**: admin123

⚠️ **Önemli**: Production ortamında mutlaka şifreyi değiştirin!

## 📖 Kullanım

### Ana Site
1. Ana sayfada anket doldurun
2. Şehir/ilçe/yoğunluk bilgisi verin
3. Opsiyonel olarak mekan bilgisi ekleyin
4. Haritada yoğunluk verilerini görüntüleyin

### Admin Panel
1. `/admin` adresine gidin
2. Admin bilgileri ile giriş yapın
3. Katkıları onaylayın veya reddedin
4. Lokasyonları yönetin
5. Analitikleri görüntüleyin

## 🔒 Güvenlik

- ✅ XSS koruması
- ✅ Input validation
- ✅ Rate limiting
- ✅ Helmet.js güvenlik header'ları
- ✅ MongoDB injection koruması
- ✅ Session yönetimi
- ✅ 2FA desteği

## 📁 Proje Yapısı

```
Yolcusensin/
├── config/          # Konfigürasyon
├── middleware/      # Middleware'ler
├── models/         # MongoDB modelleri
├── routes/        # Route dosyaları
├── public/        # Statik dosyalar
├── views/         # Handlebars views
├── scripts/        # Yardımcı scriptler
└── server.js     # Ana sunucu
```

## 🎨 Tema Renkleri

- Holiday Blue: `#0EA5E9`
- Holiday Green: `#10B981`
- Holiday Yellow: `#F59E0B`
- Holiday Red: `#EF4444`
- Holiday Purple: `#8B5CF6`
- Holiday Pink: `#EC4899`

## 📊 Database Modelleri

- **Contribution**: Kullanıcı katkıları
- **Location**: Lokasyon bilgileri
- **Admin**: Admin kullanıcıları
- **Analytics**: İstatistik verileri

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun
3. Değişikliklerinizi commit edin
4. Pull request gönderin

## 📄 Lisans

MIT License - Detaylar için LICENSE dosyasına bakın

## 📞 İletişim

- Email: info@yolcusensin.com
- Website: https://yolcusensin.com

---

Made with ❤️ by Yolcu Sensin Team