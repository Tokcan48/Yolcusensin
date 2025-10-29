const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

// Rate limiting middleware
const createRateLimit = (windowMs, max, message) => {
    return rateLimit({
        windowMs,
        max,
        message: { success: false, message },
        standardHeaders: true,
        legacyHeaders: false,
    });
};

// General rate limiting - Artırıldı
const generalLimiter = createRateLimit(
    15 * 60 * 1000, // 15 minutes
    500, // limit each IP to 500 requests per windowMs (100'den artırıldı)
    'Çok fazla istek gönderildi, lütfen daha sonra tekrar deneyin.'
);

// API rate limiting - Artırıldı
const apiLimiter = createRateLimit(
    15 * 60 * 1000, // 15 minutes
    200, // limit each IP to 200 requests per windowMs (50'den artırıldı)
    'API rate limit aşıldı, lütfen daha sonra tekrar deneyin.'
);

// Contribution rate limiting - Artırıldı
const contributionLimiter = createRateLimit(
    60 * 60 * 1000, // 1 hour
    50, // limit each IP to 50 contributions per hour (10'dan artırıldı)
    'Saatlik katkı limitiniz dolmuştur, lütfen daha sonra tekrar deneyin.'
);

// Admin rate limiting - Çok artırıldı (admin paneli için yüksek limit)
const adminLimiter = createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // limit each IP to 500 requests per windowMs (çok yüksek limit)
    message: { success: false, message: 'Admin paneli rate limit aşıldı, lütfen birkaç dakika bekleyin.' },
    standardHeaders: true,
    legacyHeaders: false,
    // Skip rate limiting for successful requests (sadece hata durumlarında limit uygula)
    skip: (req) => {
        // GET isteklerini skip et (sadece POST/PUT/DELETE için limit uygula)
        return req.method === 'GET';
    },
    // Rate limit'i aşanlar için skip successful yanıtları
    skipSuccessfulRequests: false,
    // Rate limit'i aşanlar için skip failed yanıtları  
    skipFailedRequests: false
});

// Validation middleware
const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Geçersiz veri',
            errors: errors.array()
        });
    }
    next();
};

// Survey validation rules
const surveyValidation = [
    body('city')
        .trim()
        .notEmpty()
        .withMessage('Şehir alanı zorunludur')
        .isLength({ min: 2, max: 50 })
        .withMessage('Şehir adı 2-50 karakter arasında olmalıdır'),
    
    body('district')
        .trim()
        .notEmpty()
        .withMessage('İlçe alanı zorunludur')
        .isLength({ min: 2, max: 50 })
        .withMessage('İlçe adı 2-50 karakter arasında olmalıdır'),
    
    body('neighborhood')
        .optional()
        .trim()
        .isLength({ max: 50 })
        .withMessage('Mahalle adı en fazla 50 karakter olabilir'),
    
    body('densityLevel')
        .isIn(['sakin', 'orta', 'kalabalik'])
        .withMessage('Geçersiz yoğunluk seviyesi'),
    
    body('placeName')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Mekan adı en fazla 100 karakter olabilir'),
    
    body('placeType')
        .optional()
        .isIn(['plaj', 'otel', 'restoran', 'cafe', 'park', 'müze', 'alışveriş', 'diğer'])
        .withMessage('Geçersiz mekan türü'),
    
    body('placeDescription')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Açıklama en fazla 500 karakter olabilir'),
    
    body('lat')
        .optional()
        .isFloat({ min: -90, max: 90 })
        .withMessage('Geçersiz enlem değeri'),
    
    body('lng')
        .optional()
        .isFloat({ min: -180, max: 180 })
        .withMessage('Geçersiz boylam değeri')
];

// Contact form validation rules
const contactValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Ad soyad alanı zorunludur')
        .isLength({ min: 2, max: 100 })
        .withMessage('Ad soyad 2-100 karakter arasında olmalıdır'),
    
    body('email')
        .trim()
        .notEmpty()
        .withMessage('E-posta alanı zorunludur')
        .isEmail()
        .withMessage('Geçerli bir e-posta adresi giriniz')
        .normalizeEmail(),
    
    body('subject')
        .trim()
        .notEmpty()
        .withMessage('Konu alanı zorunludur')
        .isLength({ min: 5, max: 200 })
        .withMessage('Konu 5-200 karakter arasında olmalıdır'),
    
    body('message')
        .trim()
        .notEmpty()
        .withMessage('Mesaj alanı zorunludur')
        .isLength({ min: 10, max: 1000 })
        .withMessage('Mesaj 10-1000 karakter arasında olmalıdır')
];

// Admin login validation rules
const adminLoginValidation = [
    body('username')
        .trim()
        .notEmpty()
        .withMessage('Kullanıcı adı zorunludur')
        .isLength({ min: 3, max: 50 })
        .withMessage('Kullanıcı adı 3-50 karakter arasında olmalıdır'),
    
    body('password')
        .notEmpty()
        .withMessage('Şifre alanı zorunludur')
        .isLength({ min: 6 })
        .withMessage('Şifre en az 6 karakter olmalıdır'),
    
    body('twoFactorCode')
        .optional()
        .isLength({ min: 6, max: 6 })
        .withMessage('2FA kodu 6 haneli olmalıdır')
        .isNumeric()
        .withMessage('2FA kodu sadece rakam içermelidir')
];

// XSS protection middleware
const xssProtection = (req, res, next) => {
    // Sanitize string inputs
    const sanitizeString = (str) => {
        if (typeof str !== 'string') return str;
        return str
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#x27;')
            .replace(/\//g, '&#x2F;');
    };
    
    const sanitizeObject = (obj) => {
        if (obj === null || typeof obj !== 'object') return obj;
        
        if (Array.isArray(obj)) {
            return obj.map(sanitizeObject);
        }
        
        const sanitized = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                sanitized[key] = typeof obj[key] === 'string' ? sanitizeString(obj[key]) : sanitizeObject(obj[key]);
            }
        }
        return sanitized;
    };
    
    if (req.body) {
        req.body = sanitizeObject(req.body);
    }
    
    if (req.query) {
        req.query = sanitizeObject(req.query);
    }
    
    next();
};

// IP address extraction middleware
const extractIP = (req, res, next) => {
    req.ip = req.headers['x-forwarded-for'] || 
             req.headers['x-real-ip'] || 
             req.connection.remoteAddress || 
             req.socket.remoteAddress ||
             (req.connection.socket ? req.connection.socket.remoteAddress : null);
    
    // Handle multiple IPs (from proxy)
    if (req.ip && req.ip.includes(',')) {
        req.ip = req.ip.split(',')[0].trim();
    }
    
    next();
};

// Request logging middleware
const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        const logData = {
            method: req.method,
            url: req.url,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString()
        };
        
        if (res.statusCode >= 400) {
            console.error('Request Error:', logData);
        } else {
            console.log('Request:', logData);
        }
    });
    
    next();
};

// Error handling middleware
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({
            success: false,
            message: 'Veri doğrulama hatası',
            errors
        });
    }
    
    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(400).json({
            success: false,
            message: `${field} zaten kullanımda`
        });
    }
    
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Geçersiz token'
        });
    }
    
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token süresi dolmuş'
        });
    }
    
    // Default error
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Sunucu hatası'
    });
};

// 404 handler
const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Sayfa bulunamadı'
    });
};

module.exports = {
    // Rate limiters
    generalLimiter,
    apiLimiter,
    contributionLimiter,
    adminLimiter,
    
    // Validation
    validateRequest,
    surveyValidation,
    contactValidation,
    adminLoginValidation,
    
    // Security
    xssProtection,
    extractIP,
    
    // Logging and error handling
    requestLogger,
    errorHandler,
    notFoundHandler
};
