const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema({
  // Anonim kullanıcı bilgileri
  ipAddress: {
    type: String,
    required: true,
    index: true
  },
  userAgent: String,
  
  // Lokasyon bilgileri
  city: {
    type: String,
    required: true,
    trim: true
  },
  district: {
    type: String,
    required: true,
    trim: true
  },
  neighborhood: {
    type: String,
    trim: true
  },
  
  // Yoğunluk durumu
  densityLevel: {
    type: String,
    enum: ['sakin', 'orta', 'kalabalik'],
    required: true
  },
  
  // Mekan bilgileri (opsiyonel)
  placeName: {
    type: String,
    trim: true
  },
  placeType: {
    type: String,
    enum: ['plaj', 'otel', 'restoran', 'cafe', 'park', 'müze', 'alışveriş', 'diğer'],
    trim: true
  },
  placeDescription: {
    type: String,
    trim: true,
    maxlength: 500
  },
  placeImage: {
    type: String,
    trim: true
  },
  
  // Koordinat bilgileri (opsiyonel)
  coordinates: {
    lat: Number,
    lng: Number
  },
  
  // Durum ve tarih
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index'ler
contributionSchema.index({ city: 1, district: 1 });
contributionSchema.index({ createdAt: -1 });
contributionSchema.index({ densityLevel: 1 });
contributionSchema.index({ status: 1 });

// Virtual fields
contributionSchema.virtual('locationString').get(function() {
  return `${this.city} - ${this.district}${this.neighborhood ? ' - ' + this.neighborhood : ''}`;
});

contributionSchema.virtual('densityLevelText').get(function() {
  const levels = {
    'sakin': 'Sakin',
    'orta': 'Orta',
    'kalabalik': 'Kalabalık'
  };
  return levels[this.densityLevel] || this.densityLevel;
});

// Methods
contributionSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    city: this.city,
    district: this.district,
    neighborhood: this.neighborhood,
    densityLevel: this.densityLevel,
    densityLevelText: this.densityLevelText,
    placeName: this.placeName,
    placeType: this.placeType,
    placeDescription: this.placeDescription,
    placeImage: this.placeImage,
    coordinates: this.coordinates,
    createdAt: this.createdAt,
    locationString: this.locationString
  };
};

// Static methods
contributionSchema.statics.getDensityStats = async function(city, district) {
  const matchStage = {};
  if (city) matchStage.city = city;
  if (district) matchStage.district = district;
  matchStage.status = 'approved';
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$densityLevel',
        count: { $sum: 1 },
        avgLat: { $avg: '$coordinates.lat' },
        avgLng: { $avg: '$coordinates.lng' }
      }
    }
  ]);
  
  return stats;
};

contributionSchema.statics.getRecentContributions = async function(limit = 50) {
  const contributions = await this.find({ status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('city district neighborhood densityLevel placeName placeType createdAt updatedAt');
  
  // Virtual field'ları dahil etmek için toObject kullan
  return contributions.map(contrib => contrib.toObject({ virtuals: true }));
};

module.exports = mongoose.model('Contribution', contributionSchema);
