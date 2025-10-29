const mongoose = require('mongoose');

const locationSchema = new mongoose.Schema({
  // Temel lokasyon bilgileri
  city: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  district: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  neighborhood: {
    type: String,
    trim: true,
    index: true
  },
  
  // Koordinat bilgileri
  coordinates: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  
  // Yoğunluk verileri
  densityData: {
    sakin: {
      type: Number,
      default: 0
    },
    orta: {
      type: Number,
      default: 0
    },
    kalabalik: {
      type: Number,
      default: 0
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  
  // Mekanlar
  places: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['plaj', 'otel', 'restoran', 'cafe', 'park', 'müze', 'alışveriş', 'diğer'],
      required: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500
    },
    image: {
      type: String,
      trim: true
    },
    coordinates: {
      lat: Number,
      lng: Number
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Durum
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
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
locationSchema.index({ city: 1, district: 1, neighborhood: 1 });
locationSchema.index({ 'coordinates.lat': 1, 'coordinates.lng': 1 });
locationSchema.index({ 'densityData.lastUpdated': -1 });

// Virtual fields
locationSchema.virtual('locationString').get(function() {
  return `${this.city} - ${this.district}${this.neighborhood ? ' - ' + this.neighborhood : ''}`;
});

locationSchema.virtual('totalContributions').get(function() {
  return this.densityData.sakin + this.densityData.orta + this.densityData.kalabalik;
});

locationSchema.virtual('averageDensity').get(function() {
  const total = this.totalContributions;
  if (total === 0) return 'sakin';
  
  const sakinRatio = this.densityData.sakin / total;
  const ortaRatio = this.densityData.orta / total;
  const kalabalikRatio = this.densityData.kalabalik / total;
  
  if (kalabalikRatio > 0.4) return 'kalabalik';
  if (ortaRatio > 0.3) return 'orta';
  return 'sakin';
});

locationSchema.virtual('densityColor').get(function() {
  const colors = {
    'sakin': '#10B981', // yeşil
    'orta': '#F59E0B',  // sarı
    'kalabalik': '#EF4444' // kırmızı
  };
  return colors[this.averageDensity] || '#6B7280';
});

// Methods
locationSchema.methods.updateDensity = function(densityLevel) {
  if (this.densityData[densityLevel] !== undefined) {
    this.densityData[densityLevel]++;
    this.densityData.lastUpdated = new Date();
  }
  return this.save();
};

locationSchema.methods.addPlace = function(placeData) {
  this.places.push({
    ...placeData,
    createdAt: new Date()
  });
  return this.save();
};

locationSchema.methods.toPublicJSON = function() {
  return {
    id: this._id,
    city: this.city,
    district: this.district,
    neighborhood: this.neighborhood,
    coordinates: this.coordinates,
    densityData: this.densityData,
    averageDensity: this.averageDensity,
    densityColor: this.densityColor,
    totalContributions: this.totalContributions,
    places: this.places.filter(place => place.isVerified),
    locationString: this.locationString
  };
};

// Static methods
locationSchema.statics.findByLocation = function(city, district, neighborhood) {
  const query = { city, district };
  if (neighborhood) query.neighborhood = neighborhood;
  return this.findOne(query);
};

locationSchema.statics.getHeatmapData = async function() {
  return this.find({ isActive: true })
    .select('city district neighborhood coordinates densityData averageDensity densityColor')
    .lean();
};

locationSchema.statics.getPopularLocations = async function(limit = 20) {
  const locations = await this.find({ isActive: true })
    .sort({ 'densityData.lastUpdated': -1 })
    .limit(limit);
  
  // Virtual field'ları dahil etmek için toObject kullan
  return locations.map(loc => {
    const obj = loc.toObject({ virtuals: true });
    // _id'yi id'ye çevir
    obj.id = obj._id.toString();
    return obj;
  });
};

module.exports = mongoose.model('Location', locationSchema);
