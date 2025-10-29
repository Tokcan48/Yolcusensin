const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const helmet = require('helmet');
const compression = require('compression');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const cors = require('cors');
const path = require('path');
const middleware = require('./middleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB bağlantısı
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/yolcu-sensin', {
  // Deprecated options removed for MongoDB Driver 4.0+
})
.then(() => console.log('MongoDB bağlantısı başarılı'))
.catch(err => console.error('MongoDB bağlantı hatası:', err));

// Güvenlik middleware'leri
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://cdnjs.cloudflare.com", "https://unpkg.com", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com", "https://unpkg.com", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:", "https://unpkg.com"],
      connectSrc: ["'self'", "https://unpkg.com", "https://cdn.jsdelivr.net"],
      fontSrc: ["'self'", "https:", "data:"],
    },
  },
}));

app.use(compression());
app.use(mongoSanitize());
app.use(hpp());

// Rate limiting
app.use(middleware.generalLimiter);

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? ['https://yourdomain.com'] : true,
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security middleware
app.use(middleware.extractIP);
app.use(middleware.xssProtection);
app.use(middleware.requestLogger);

// Session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 saat
  }
}));

// Static dosyalar
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup (Handlebars)
const { engine } = require('express-handlebars');
app.engine('handlebars', engine({
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts'),
  partialsDir: path.join(__dirname, 'views/partials'),
  helpers: {
    formatDate: (date) => {
      // Null, undefined, empty string kontrolü
      if (!date || date === '' || date === null || date === undefined) {
        return '';
      }
      
      // String 'Invalid Date' kontrolü
      if (typeof date === 'string' && (date.toLowerCase().includes('invalid') || date === 'Invalid Date')) {
        return '';
      }
      
      try {
        const d = new Date(date);
        // NaN kontrolü
        if (isNaN(d.getTime())) {
          return '';
        }
        return d.toLocaleDateString('tr-TR');
      } catch (e) {
        return '';
      }
    },
    formatTime: (date) => {
      if (!date) return '';
      try {
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleTimeString('tr-TR');
      } catch (e) {
        return '';
      }
    },
    eq: (a, b) => a === b,
    ne: (a, b) => a !== b,
    gt: (a, b) => a > b,
    lt: (a, b) => a < b,
    and: (a, b) => a && b,
    or: (a, b) => a || b,
    length: (arr) => Array.isArray(arr) ? arr.length : (arr ? 1 : 0),
    json: (context) => JSON.stringify(context),
    multiply: (a, b) => a * b,
    divide: (a, b) => b !== 0 ? a / b : 0,
    times: (n, block) => {
      let accum = '';
      for (let i = 0; i < n; ++i) {
        accum += block.fn(i);
      }
      return accum;
    },
    add: (a, b) => a + b,
    subtract: (a, b) => a - b,
    round: (n) => Math.round(n),
    ceil: (n) => Math.ceil(n),
    floor: (n) => Math.floor(n),
    capitalize: (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '',
    truncate: (str, len) => str && str.length > len ? str.substring(0, len) + '...' : str,
    if_eq: function(a, b, opts) {
      if (a === b) {
        return opts.fn(this);
      } else {
        return opts.inverse(this);
      }
    },
    unless_eq: function(a, b, opts) {
      if (a !== b) {
        return opts.fn(this);
      } else {
        return opts.inverse(this);
      }
    }
  }
}));
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/', require('./routes/index'));
app.use('/admin', middleware.adminLimiter, require('./routes/admin'));
app.use('/api', middleware.apiLimiter, require('./routes/api'));

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Sayfa Bulunamadı',
    layout: 'main'
  });
});

// Error handler
app.use(middleware.errorHandler);

// Server başlatma
app.listen(PORT, () => {
  console.log(`🚀 Yolcu Sensin sunucusu ${PORT} portunda çalışıyor`);
  console.log(`🌐 http://localhost:${PORT}`);
});

module.exports = app;
