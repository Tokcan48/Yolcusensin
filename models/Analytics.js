const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  // Tarih bilgisi
  date: {
    type: Date,
    required: true,
    index: true
  },
  
  // Günlük istatistikler
  dailyStats: {
    totalContributions: {
      type: Number,
      default: 0
    },
    uniqueVisitors: {
      type: Number,
      default: 0
    },
    pageViews: {
      type: Number,
      default: 0
    },
    newLocations: {
      type: Number,
      default: 0
    },
    newPlaces: {
      type: Number,
      default: 0
    }
  },
  
  // Yoğunluk dağılımı
  densityDistribution: {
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
    }
  },
  
  // Şehir bazlı istatistikler
  cityStats: [{
    city: {
      type: String,
      required: true
    },
    contributions: {
      type: Number,
      default: 0
    },
    densityLevel: {
      type: String,
      enum: ['sakin', 'orta', 'kalabalik']
    }
  }],
  
  // Mekan türü dağılımı
  placeTypeDistribution: [{
    type: {
      type: String,
      required: true
    },
    count: {
      type: Number,
      default: 0
    }
  }],
  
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
  timestamps: true
});

// Index'ler
analyticsSchema.index({ date: -1 });
analyticsSchema.index({ 'dailyStats.totalContributions': -1 });

// Virtual fields
analyticsSchema.virtual('totalContributions').get(function() {
  return this.dailyStats.totalContributions;
});

analyticsSchema.virtual('mostPopularCity').get(function() {
  if (this.cityStats.length === 0) return null;
  return this.cityStats.reduce((prev, current) => 
    (prev.contributions > current.contributions) ? prev : current
  );
});

analyticsSchema.virtual('mostPopularPlaceType').get(function() {
  if (this.placeTypeDistribution.length === 0) return null;
  return this.placeTypeDistribution.reduce((prev, current) => 
    (prev.count > current.count) ? prev : current
  );
});

// Methods
analyticsSchema.methods.updateStats = function(stats) {
  Object.assign(this.dailyStats, stats);
  this.updatedAt = new Date();
  return this.save();
};

analyticsSchema.methods.addCityStat = function(city, contributions, densityLevel) {
  const existingCity = this.cityStats.find(stat => stat.city === city);
  if (existingCity) {
    existingCity.contributions += contributions;
    existingCity.densityLevel = densityLevel;
  } else {
    this.cityStats.push({ city, contributions, densityLevel });
  }
  return this.save();
};

analyticsSchema.methods.addPlaceTypeStat = function(type, count = 1) {
  const existingType = this.placeTypeDistribution.find(stat => stat.type === type);
  if (existingType) {
    existingType.count += count;
  } else {
    this.placeTypeDistribution.push({ type, count });
  }
  return this.save();
};

// Static methods
analyticsSchema.statics.getTodayAnalytics = async function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let analytics = await this.findOne({ date: today });
  
  if (!analytics) {
    analytics = new this({
      date: today,
      dailyStats: {
        totalContributions: 0,
        uniqueVisitors: 0,
        pageViews: 0,
        newLocations: 0,
        newPlaces: 0
      },
      densityDistribution: {
        sakin: 0,
        orta: 0,
        kalabalik: 0
      },
      cityStats: [],
      placeTypeDistribution: []
    });
    await analytics.save();
  }
  
  return analytics;
};

analyticsSchema.statics.getWeeklyStats = async function() {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 7);
  
  return this.find({
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ date: -1 });
};

analyticsSchema.statics.getMonthlyStats = async function() {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 1);
  
  return this.find({
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ date: -1 });
};

analyticsSchema.statics.getTopCities = async function(limit = 10) {
  const pipeline = [
    {
      $unwind: '$cityStats'
    },
    {
      $group: {
        _id: '$cityStats.city',
        totalContributions: { $sum: '$cityStats.contributions' },
        avgDensity: { $avg: '$cityStats.densityLevel' }
      }
    },
    {
      $sort: { totalContributions: -1 }
    },
    {
      $limit: limit
    }
  ];
  
  return this.aggregate(pipeline);
};

module.exports = mongoose.model('Analytics', analyticsSchema);
