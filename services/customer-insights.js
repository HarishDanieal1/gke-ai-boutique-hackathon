class CustomerInsights {
  constructor() {
    this.customerData = new Map();
    this.sessionData = new Map();
    this.purchaseHistory = new Map();
    
    // Initialize with demo customer data
    this.initializeDemoData();
    
    // Start analytics processing
    this.startAnalyticsProcessing();
  }

  initializeDemoData() {
    const demoCustomers = [
      {
        customerId: 'cust_001',
        profile: {
          registrationDate: new Date('2023-08-15'),
          totalOrders: 12,
          totalSpent: 680.50,
          averageOrderValue: 56.71,
          preferredCategories: ['clothing', 'accessories'],
          preferredPriceRange: [20, 80],
          lastOrderDate: new Date('2024-01-18'),
          loyaltyTier: 'gold',
          communicationPreferences: ['email', 'sms']
        },
        behavior: {
          sessionCount: 45,
          averageSessionDuration: 8.5, // minutes
          pageViewsPerSession: 12,
          bounceRate: 0.15,
          conversionRate: 0.28,
          devicePreference: 'mobile',
          peakActivityHours: [19, 20, 21],
          preferredPaymentMethod: 'credit_card'
        },
        segments: ['high_value', 'frequent_buyer', 'mobile_user'],
        riskScores: {
          churn: 0.12,
          fraud: 0.02
        }
      },
      {
        customerId: 'cust_002',
        profile: {
          registrationDate: new Date('2023-11-22'),
          totalOrders: 3,
          totalSpent: 125.00,
          averageOrderValue: 41.67,
          preferredCategories: ['clothing'],
          preferredPriceRange: [15, 50],
          lastOrderDate: new Date('2024-01-05'),
          loyaltyTier: 'bronze',
          communicationPreferences: ['email']
        },
        behavior: {
          sessionCount: 18,
          averageSessionDuration: 6.2,
          pageViewsPerSession: 8,
          bounceRate: 0.35,
          conversionRate: 0.18,
          devicePreference: 'desktop',
          peakActivityHours: [14, 15, 16],
          preferredPaymentMethod: 'paypal'
        },
        segments: ['new_customer', 'price_conscious'],
        riskScores: {
          churn: 0.45,
          fraud: 0.01
        }
      },
      {
        customerId: 'cust_003',
        profile: {
          registrationDate: new Date('2023-06-10'),
          totalOrders: 25,
          totalSpent: 1250.75,
          averageOrderValue: 50.03,
          preferredCategories: ['clothing', 'footwear', 'accessories'],
          preferredPriceRange: [30, 100],
          lastOrderDate: new Date('2024-01-20'),
          loyaltyTier: 'platinum',
          communicationPreferences: ['email', 'push_notifications']
        },
        behavior: {
          sessionCount: 78,
          averageSessionDuration: 11.8,
          pageViewsPerSession: 15,
          bounceRate: 0.08,
          conversionRate: 0.35,
          devicePreference: 'mobile',
          peakActivityHours: [20, 21, 22],
          preferredPaymentMethod: 'credit_card'
        },
        segments: ['vip', 'frequent_buyer', 'brand_advocate'],
        riskScores: {
          churn: 0.05,
          fraud: 0.01
        }
      }
    ];

    demoCustomers.forEach(customer => {
      this.customerData.set(customer.customerId, customer);
      this.generatePurchaseHistory(customer.customerId, customer.profile.totalOrders);
    });
  }

  generatePurchaseHistory(customerId, orderCount) {
    const history = [];
    const customer = this.customerData.get(customerId);
    
    for (let i = 0; i < orderCount; i++) {
      const daysAgo = Math.floor(Math.random() * 180);
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - daysAgo);
      
      const order = {
        orderId: `order_${customerId}_${i + 1}`,
        customerId,
        orderDate,
        items: this.generateOrderItems(),
        totalAmount: 0,
        status: 'completed',
        paymentMethod: customer.behavior.preferredPaymentMethod,
        shippingAddress: {
          country: 'US',
          state: 'CA',
          city: 'San Francisco'
        }
      };
      
      order.totalAmount = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      history.push(order);
    }
    
    this.purchaseHistory.set(customerId, history);
    return history;
  }

  generateOrderItems() {
    const products = [
      { id: 'ts001', name: 'Vintage T-Shirt', price: 25.00, category: 'clothing' },
      { id: 'hd001', name: 'Cozy Hoodie', price: 45.00, category: 'clothing' },
      { id: 'jn001', name: 'Slim Fit Jeans', price: 60.00, category: 'clothing' },
      { id: 'sn001', name: 'Urban Sneakers', price: 80.00, category: 'footwear' }
    ];
    
    const itemCount = Math.floor(Math.random() * 3) + 1; // 1-3 items
    const selectedProducts = [];
    
    for (let i = 0; i < itemCount; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      selectedProducts.push({
        ...product,
        quantity: Math.floor(Math.random() * 2) + 1 // 1-2 quantity
      });
    }
    
    return selectedProducts;
  }

  async getCustomerAnalytics(customerId = null) {
    if (customerId) {
      return this.getIndividualCustomerAnalytics(customerId);
    } else {
      return this.getAggregateCustomerAnalytics();
    }
  }

  getIndividualCustomerAnalytics(customerId) {
    const customer = this.customerData.get(customerId);
    if (!customer) {
      throw new Error(`Customer ${customerId} not found`);
    }

    const purchaseHistory = this.purchaseHistory.get(customerId) || [];
    const insights = this.generateCustomerInsights(customer, purchaseHistory);
    
    return {
      customer: {
        id: customerId,
        profile: customer.profile,
        behavior: customer.behavior,
        segments: customer.segments,
        riskScores: customer.riskScores
      },
      insights,
      recommendations: this.generatePersonalizedRecommendations(customer, insights),
      nextBestActions: this.getNextBestActions(customer, insights),
      timestamp: new Date().toISOString()
    };
  }

  getAggregateCustomerAnalytics() {
    const allCustomers = Array.from(this.customerData.values());
    const aggregateMetrics = this.calculateAggregateMetrics(allCustomers);
    const segmentAnalysis = this.analyzeCustomerSegments(allCustomers);
    const cohortAnalysis = this.performCohortAnalysis(allCustomers);
    
    return {
      overview: aggregateMetrics,
      segments: segmentAnalysis,
      cohorts: cohortAnalysis,
      trends: this.analyzeTrends(allCustomers),
      predictions: this.generatePredictions(allCustomers),
      timestamp: new Date().toISOString()
    };
  }

  generateCustomerInsights(customer, purchaseHistory) {
    const insights = {
      lifetime: this.calculateLifetimeMetrics(customer, purchaseHistory),
      behavior: this.analyzeBehaviorPatterns(customer, purchaseHistory),
      preferences: this.extractPreferences(customer, purchaseHistory),
      engagement: this.assessEngagementLevel(customer),
      predictions: this.predictCustomerBehavior(customer, purchaseHistory)
    };

    return insights;
  }

  calculateLifetimeMetrics(customer, purchaseHistory) {
    const daysSinceRegistration = Math.floor(
      (new Date() - customer.profile.registrationDate) / (1000 * 60 * 60 * 24)
    );
    
    const orderFrequency = customer.profile.totalOrders / (daysSinceRegistration / 30); // Orders per month
    
    const recentOrders = purchaseHistory.filter(order => {
      const daysSinceOrder = Math.floor((new Date() - order.orderDate) / (1000 * 60 * 60 * 24));
      return daysSinceOrder <= 90;
    });

    return {
      customerLifetimeDays: daysSinceRegistration,
      totalLifetimeValue: customer.profile.totalSpent,
      averageOrderValue: customer.profile.averageOrderValue,
      orderFrequency: parseFloat(orderFrequency.toFixed(2)),
      recentOrderCount: recentOrders.length,
      predictedLifetimeValue: this.predictLifetimeValue(customer),
      loyaltyTier: customer.profile.loyaltyTier
    };
  }

  analyzeBehaviorPatterns(customer, purchaseHistory) {
    const seasonalPatterns = this.analyzeSeasonalBehavior(purchaseHistory);
    const timePreferences = this.analyzeTimePreferences(customer);
    const channelPreferences = this.analyzeChannelPreferences(customer);

    return {
      seasonal: seasonalPatterns,
      timePreferences,
      channelPreferences,
      sessionBehavior: {
        averageDuration: customer.behavior.averageSessionDuration,
        pagesPerSession: customer.behavior.pageViewsPerSession,
        bounceRate: customer.behavior.bounceRate,
        conversionRate: customer.behavior.conversionRate
      }
    };
  }

  extractPreferences(customer, purchaseHistory) {
    const categoryPreferences = this.analyzeCategoryPreferences(purchaseHistory);
    const pricePreferences = this.analyzePricePreferences(purchaseHistory);
    const brandPreferences = this.analyzeBrandPreferences(purchaseHistory);

    return {
      categories: categoryPreferences,
      priceRange: pricePreferences,
      brands: brandPreferences,
      paymentMethod: customer.behavior.preferredPaymentMethod,
      device: customer.behavior.devicePreference
    };
  }

  assessEngagementLevel(customer) {
    const daysSinceLastOrder = Math.floor(
      (new Date() - customer.profile.lastOrderDate) / (1000 * 60 * 60 * 24)
    );

    let engagementScore = 0;
    
    // Recent activity
    if (daysSinceLastOrder <= 30) engagementScore += 30;
    else if (daysSinceLastOrder <= 60) engagementScore += 20;
    else if (daysSinceLastOrder <= 90) engagementScore += 10;
    
    // Order frequency
    if (customer.profile.totalOrders >= 20) engagementScore += 25;
    else if (customer.profile.totalOrders >= 10) engagementScore += 20;
    else if (customer.profile.totalOrders >= 5) engagementScore += 15;
    
    // Session behavior
    if (customer.behavior.conversionRate >= 0.3) engagementScore += 25;
    else if (customer.behavior.conversionRate >= 0.2) engagementScore += 20;
    else if (customer.behavior.conversionRate >= 0.1) engagementScore += 15;
    
    // Loyalty tier
    const tierScores = { bronze: 10, silver: 15, gold: 20, platinum: 25 };
    engagementScore += tierScores[customer.profile.loyaltyTier] || 0;

    return {
      score: Math.min(engagementScore, 100),
      level: this.categorizeEngagementLevel(engagementScore),
      daysSinceLastOrder,
      factors: this.getEngagementFactors(customer, daysSinceLastOrder)
    };
  }

  predictCustomerBehavior(customer, purchaseHistory) {
    const churnProbability = this.calculateChurnProbability(customer);
    const nextPurchaseWindow = this.predictNextPurchase(customer, purchaseHistory);
    const upsellPotential = this.assessUpsellPotential(customer);

    return {
      churnProbability,
      nextPurchaseWindow,
      upsellPotential,
      recommendedActions: this.getRecommendedActions(customer, churnProbability)
    };
  }

  calculateAggregateMetrics(customers) {
    const totalCustomers = customers.length;
    const totalRevenue = customers.reduce((sum, c) => sum + c.profile.totalSpent, 0);
    const averageOrderValue = customers.reduce((sum, c) => sum + c.profile.averageOrderValue, 0) / totalCustomers;
    const averageLifetimeValue = totalRevenue / totalCustomers;

    const loyaltyDistribution = customers.reduce((dist, c) => {
      dist[c.profile.loyaltyTier] = (dist[c.profile.loyaltyTier] || 0) + 1;
      return dist;
    }, {});

    const deviceDistribution = customers.reduce((dist, c) => {
      dist[c.behavior.devicePreference] = (dist[c.behavior.devicePreference] || 0) + 1;
      return dist;
    }, {});

    return {
      totalCustomers,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      averageOrderValue: parseFloat(averageOrderValue.toFixed(2)),
      averageLifetimeValue: parseFloat(averageLifetimeValue.toFixed(2)),
      loyaltyDistribution,
      deviceDistribution,
      churnRisk: {
        high: customers.filter(c => c.riskScores.churn > 0.7).length,
        medium: customers.filter(c => c.riskScores.churn > 0.3 && c.riskScores.churn <= 0.7).length,
        low: customers.filter(c => c.riskScores.churn <= 0.3).length
      }
    };
  }

  analyzeCustomerSegments(customers) {
    const segments = {};
    
    customers.forEach(customer => {
      customer.segments.forEach(segment => {
        if (!segments[segment]) {
          segments[segment] = {
            customerCount: 0,
            totalRevenue: 0,
            averageOrderValue: 0,
            characteristics: []
          };
        }
        
        segments[segment].customerCount++;
        segments[segment].totalRevenue += customer.profile.totalSpent;
      });
    });

    // Calculate averages and add insights
    Object.keys(segments).forEach(segmentName => {
      const segment = segments[segmentName];
      segment.averageOrderValue = segment.totalRevenue / segment.customerCount;
      segment.characteristics = this.getSegmentCharacteristics(segmentName, customers);
    });

    return segments;
  }

  performCohortAnalysis(customers) {
    const cohorts = {};
    
    customers.forEach(customer => {
      const registrationMonth = customer.profile.registrationDate.toISOString().slice(0, 7);
      
      if (!cohorts[registrationMonth]) {
        cohorts[registrationMonth] = {
          initialSize: 0,
          currentActive: 0,
          totalRevenue: 0,
          retentionRate: 0
        };
      }
      
      cohorts[registrationMonth].initialSize++;
      cohorts[registrationMonth].totalRevenue += customer.profile.totalSpent;
      
      // Check if customer is still active (ordered in last 90 days)
      const daysSinceLastOrder = Math.floor(
        (new Date() - customer.profile.lastOrderDate) / (1000 * 60 * 60 * 24)
      );
      
      if (daysSinceLastOrder <= 90) {
        cohorts[registrationMonth].currentActive++;
      }
    });

    // Calculate retention rates
    Object.keys(cohorts).forEach(month => {
      const cohort = cohorts[month];
      cohort.retentionRate = parseFloat((cohort.currentActive / cohort.initialSize).toFixed(3));
    });

    return cohorts;
  }

  generatePersonalizedRecommendations(customer, insights) {
    const recommendations = [];
    
    // Product recommendations based on preferences
    const categoryPrefs = customer.profile.preferredCategories;
    const priceRange = customer.profile.preferredPriceRange;
    
    recommendations.push({
      type: 'product_recommendation',
      title: 'Products you might like',
      description: `Based on your preference for ${categoryPrefs.join(' and ')} items`,
      action: 'browse_recommended_products',
      priority: 'high'
    });

    // Loyalty tier progression
    if (customer.profile.loyaltyTier === 'bronze' || customer.profile.loyaltyTier === 'silver') {
      const nextTier = customer.profile.loyaltyTier === 'bronze' ? 'silver' : 'gold';
      const spendNeeded = this.calculateSpendForNextTier(customer);
      
      recommendations.push({
        type: 'loyalty_progression',
        title: `You're close to ${nextTier} tier!`,
        description: `Spend $${spendNeeded} more to unlock ${nextTier} benefits`,
        action: 'view_loyalty_benefits',
        priority: 'medium'
      });
    }

    // Churn prevention
    if (customer.riskScores.churn > 0.3) {
      recommendations.push({
        type: 'retention_offer',
        title: 'Special offer for you',
        description: 'Get 15% off your next order - we miss you!',
        action: 'apply_retention_discount',
        priority: 'high'
      });
    }

    return recommendations;
  }

  getNextBestActions(customer, insights) {
    const actions = [];
    
    const daysSinceLastOrder = Math.floor(
      (new Date() - customer.profile.lastOrderDate) / (1000 * 60 * 60 * 24)
    );

    // Re-engagement for inactive customers
    if (daysSinceLastOrder > 60) {
      actions.push({
        action: 'send_reengagement_email',
        priority: 'high',
        description: 'Customer has been inactive for over 60 days',
        expectedImpact: 'medium'
      });
    }

    // Upsell opportunity
    if (insights.predictions.upsellPotential.score > 0.7) {
      actions.push({
        action: 'present_upsell_offer',
        priority: 'medium',
        description: 'High potential for premium product upsell',
        expectedImpact: 'high'
      });
    }

    // Personalized promotion
    if (customer.behavior.conversionRate < 0.2) {
      actions.push({
        action: 'send_personalized_discount',
        priority: 'medium',
        description: 'Low conversion rate - price sensitivity detected',
        expectedImpact: 'medium'
      });
    }

    return actions;
  }

  async getDemandPatterns() {
    const patterns = {
      seasonal: this.analyzeSeasonalDemand(),
      weekly: this.analyzeWeeklyDemand(),
      daily: this.analyzeDailyDemand(),
      categoryTrends: this.analyzeCategoryTrends(),
      priceElasticity: this.analyzePriceElasticity()
    };

    return patterns;
  }

  analyzeSeasonalDemand() {
    // Simulate seasonal analysis
    return {
      spring: { multiplier: 1.1, topCategories: ['clothing', 'accessories'] },
      summer: { multiplier: 1.3, topCategories: ['clothing', 'footwear'] },
      fall: { multiplier: 1.0, topCategories: ['clothing', 'accessories'] },
      winter: { multiplier: 0.8, topCategories: ['clothing'] }
    };
  }

  analyzeWeeklyDemand() {
    return {
      monday: 0.8,
      tuesday: 0.9,
      wednesday: 1.0,
      thursday: 1.1,
      friday: 1.3,
      saturday: 1.4,
      sunday: 1.2
    };
  }

  analyzeDailyDemand() {
    const hourlyPatterns = {};
    for (let hour = 0; hour < 24; hour++) {
      if (hour >= 9 && hour <= 17) {
        hourlyPatterns[hour] = 0.8; // Work hours - lower activity
      } else if (hour >= 18 && hour <= 22) {
        hourlyPatterns[hour] = 1.4; // Evening peak
      } else {
        hourlyPatterns[hour] = 0.3; // Night/early morning
      }
    }
    return hourlyPatterns;
  }

  analyzeCategoryTrends() {
    return {
      clothing: { trend: 'stable', growth: 0.02 },
      footwear: { trend: 'growing', growth: 0.08 },
      accessories: { trend: 'declining', growth: -0.03 }
    };
  }

  analyzePriceElasticity() {
    return {
      'clothing': { elasticity: -1.2, priceOptimizationPotential: 'medium' },
      'footwear': { elasticity: -0.8, priceOptimizationPotential: 'high' },
      'accessories': { elasticity: -1.5, priceOptimizationPotential: 'low' }
    };
  }

  startAnalyticsProcessing() {
    // Simulate real-time analytics updates
    setInterval(() => {
      this.updateRealTimeMetrics();
    }, 30000); // Update every 30 seconds for demo
  }

  updateRealTimeMetrics() {
    // Simulate customer behavior updates
    this.customerData.forEach((customer, customerId) => {
      // Randomly update some metrics
      if (Math.random() < 0.1) { // 10% chance
        customer.behavior.sessionCount++;
        
        // Update risk scores slightly
        customer.riskScores.churn *= (0.95 + Math.random() * 0.1);
        customer.riskScores.churn = Math.min(customer.riskScores.churn, 1.0);
      }
    });
  }

  // Helper methods
  predictLifetimeValue(customer) {
    const monthlyValue = customer.profile.totalSpent / Math.max(1, Math.floor(
      (new Date() - customer.profile.registrationDate) / (1000 * 60 * 60 * 24 * 30)
    ));
    
    return parseFloat((monthlyValue * 24).toFixed(2)); // Predict 2 years
  }

  categorizeEngagementLevel(score) {
    if (score >= 80) return 'highly_engaged';
    if (score >= 60) return 'engaged';
    if (score >= 40) return 'moderately_engaged';
    if (score >= 20) return 'low_engaged';
    return 'at_risk';
  }

  calculateChurnProbability(customer) {
    return customer.riskScores.churn;
  }

  predictNextPurchase(customer, purchaseHistory) {
    const avgDaysBetweenOrders = this.calculateAverageDaysBetweenOrders(purchaseHistory);
    const daysSinceLastOrder = Math.floor(
      (new Date() - customer.profile.lastOrderDate) / (1000 * 60 * 60 * 24)
    );
    
    const nextPurchaseInDays = Math.max(0, avgDaysBetweenOrders - daysSinceLastOrder);
    
    return {
      estimatedDays: nextPurchaseInDays,
      confidence: nextPurchaseInDays <= 30 ? 'high' : nextPurchaseInDays <= 60 ? 'medium' : 'low'
    };
  }

  assessUpsellPotential(customer) {
    let score = 0;
    
    if (customer.profile.loyaltyTier === 'gold' || customer.profile.loyaltyTier === 'platinum') score += 0.3;
    if (customer.profile.averageOrderValue > 50) score += 0.2;
    if (customer.behavior.conversionRate > 0.25) score += 0.2;
    if (customer.profile.totalOrders > 10) score += 0.3;
    
    return {
      score: Math.min(score, 1.0),
      recommendation: score > 0.7 ? 'high_value_products' : score > 0.4 ? 'mid_tier_products' : 'value_products'
    };
  }

  calculateAverageDaysBetweenOrders(purchaseHistory) {
    if (purchaseHistory.length < 2) return 30; // Default
    
    const sortedOrders = purchaseHistory.sort((a, b) => new Date(a.orderDate) - new Date(b.orderDate));
    let totalDays = 0;
    
    for (let i = 1; i < sortedOrders.length; i++) {
      const daysDiff = Math.floor(
        (new Date(sortedOrders[i].orderDate) - new Date(sortedOrders[i-1].orderDate)) / (1000 * 60 * 60 * 24)
      );
      totalDays += daysDiff;
    }
    
    return Math.round(totalDays / (sortedOrders.length - 1));
  }

  getEngagementFactors(customer, daysSinceLastOrder) {
    const factors = [];
    
    if (daysSinceLastOrder <= 30) factors.push('recent_activity');
    if (customer.profile.totalOrders >= 10) factors.push('frequent_buyer');
    if (customer.behavior.conversionRate >= 0.2) factors.push('high_conversion');
    if (customer.profile.loyaltyTier === 'gold' || customer.profile.loyaltyTier === 'platinum') factors.push('loyalty_member');
    
    return factors;
  }
}

module.exports = CustomerInsights;
