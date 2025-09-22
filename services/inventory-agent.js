const axios = require('axios');

class InventoryAgent {
  constructor() {
    this.inventoryData = new Map();
    this.alertThresholds = {
      lowStock: 10,
      criticalStock: 5
    };
    
    // Initialize with demo inventory data
    this.initializeDemoData();
    
    // Start inventory monitoring
    this.startInventoryMonitoring();
  }

  initializeDemoData() {
    const initialInventory = [
      {
        productId: 'ts001',
        name: 'Vintage T-Shirt',
        currentStock: 45,
        reservedStock: 3,
        availableStock: 42,
        reorderPoint: 15,
        maxStock: 100,
        avgDailySales: 2.5,
        leadTimeDays: 7,
        lastRestocked: new Date('2024-01-15'),
        supplier: 'TeeSupplier Co.',
        cost: 12.50,
        location: 'Warehouse A-1',
        trends: {
          dailySales: [2, 3, 1, 4, 2, 3, 2],
          weeklyMovement: 'stable'
        }
      },
      {
        productId: 'hd001',
        name: 'Cozy Hoodie',
        currentStock: 25,
        reservedStock: 2,
        availableStock: 23,
        reorderPoint: 20,
        maxStock: 75,
        avgDailySales: 1.8,
        leadTimeDays: 10,
        lastRestocked: new Date('2024-01-10'),
        supplier: 'WarmWear Inc.',
        cost: 22.00,
        location: 'Warehouse A-2',
        trends: {
          dailySales: [1, 2, 3, 1, 2, 2, 1],
          weeklyMovement: 'increasing'
        }
      },
      {
        productId: 'jn001',
        name: 'Slim Fit Jeans',
        currentStock: 8,
        reservedStock: 1,
        availableStock: 7,
        reorderPoint: 12,
        maxStock: 60,
        avgDailySales: 1.2,
        leadTimeDays: 14,
        lastRestocked: new Date('2024-01-05'),
        supplier: 'DenimCraft Ltd.',
        cost: 28.00,
        location: 'Warehouse B-1',
        trends: {
          dailySales: [1, 0, 2, 1, 1, 2, 1],
          weeklyMovement: 'declining'
        }
      },
      {
        productId: 'sn001',
        name: 'Urban Sneakers',
        currentStock: 2,
        reservedStock: 2,
        availableStock: 0,
        reorderPoint: 8,
        maxStock: 40,
        avgDailySales: 0.8,
        leadTimeDays: 21,
        lastRestocked: new Date('2023-12-20'),
        supplier: 'FootFashion Corp.',
        cost: 35.00,
        location: 'Warehouse B-2',
        trends: {
          dailySales: [1, 0, 1, 0, 0, 1, 0],
          weeklyMovement: 'critical'
        }
      }
    ];

    initialInventory.forEach(item => {
      this.inventoryData.set(item.productId, item);
    });
  }

  async getInventoryInsights() {
    const insights = {
      overview: this.getInventoryOverview(),
      alerts: this.generateAlerts(),
      trends: this.analyzeTrends(),
      recommendations: this.generateRecommendations(),
      forecasts: this.generateForecasts(),
      timestamp: new Date().toISOString()
    };

    return insights;
  }

  getInventoryOverview() {
    const items = Array.from(this.inventoryData.values());
    
    const totalItems = items.length;
    const totalStock = items.reduce((sum, item) => sum + item.currentStock, 0);
    const totalValue = items.reduce((sum, item) => sum + (item.currentStock * item.cost), 0);
    const lowStockItems = items.filter(item => item.currentStock <= this.alertThresholds.lowStock).length;
    const outOfStockItems = items.filter(item => item.availableStock === 0).length;

    return {
      totalItems,
      totalStock,
      totalValue: parseFloat(totalValue.toFixed(2)),
      averageStockLevel: parseFloat((totalStock / totalItems).toFixed(1)),
      lowStockItems,
      outOfStockItems,
      stockTurnover: this.calculateStockTurnover()
    };
  }

  generateAlerts() {
    const alerts = [];
    
    this.inventoryData.forEach((item, productId) => {
      // Critical stock alert
      if (item.availableStock === 0) {
        alerts.push({
          type: 'OUT_OF_STOCK',
          severity: 'critical',
          productId,
          productName: item.name,
          message: `${item.name} is out of stock`,
          currentStock: item.currentStock,
          availableStock: item.availableStock,
          actionRequired: 'Immediate restock needed'
        });
      }
      // Low stock alert
      else if (item.currentStock <= this.alertThresholds.criticalStock) {
        alerts.push({
          type: 'CRITICAL_STOCK',
          severity: 'high',
          productId,
          productName: item.name,
          message: `${item.name} has critically low stock`,
          currentStock: item.currentStock,
          reorderPoint: item.reorderPoint,
          actionRequired: 'Reorder immediately'
        });
      }
      // Reorder point reached
      else if (item.currentStock <= item.reorderPoint) {
        alerts.push({
          type: 'REORDER_POINT',
          severity: 'medium',
          productId,
          productName: item.name,
          message: `${item.name} has reached reorder point`,
          currentStock: item.currentStock,
          reorderPoint: item.reorderPoint,
          actionRequired: 'Schedule reorder'
        });
      }
      
      // Slow moving inventory
      if (item.trends.weeklyMovement === 'declining' && item.currentStock > item.reorderPoint * 2) {
        alerts.push({
          type: 'SLOW_MOVING',
          severity: 'low',
          productId,
          productName: item.name,
          message: `${item.name} is moving slowly with high stock`,
          currentStock: item.currentStock,
          avgDailySales: item.avgDailySales,
          actionRequired: 'Consider promotion or discount'
        });
      }
    });

    return alerts.sort((a, b) => {
      const severityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  analyzeTrends() {
    const trends = {
      fastMoving: [],
      slowMoving: [],
      stockoutRisk: [],
      overstock: []
    };

    this.inventoryData.forEach((item, productId) => {
      const daysOfStock = item.currentStock / (item.avgDailySales || 0.1);
      
      // Fast moving (high velocity)
      if (item.avgDailySales > 2 && item.trends.weeklyMovement === 'increasing') {
        trends.fastMoving.push({
          productId,
          name: item.name,
          dailySales: item.avgDailySales,
          daysOfStock: Math.round(daysOfStock)
        });
      }
      
      // Slow moving (low velocity)
      if (item.avgDailySales < 1 && daysOfStock > 30) {
        trends.slowMoving.push({
          productId,
          name: item.name,
          dailySales: item.avgDailySales,
          daysOfStock: Math.round(daysOfStock)
        });
      }
      
      // Stockout risk
      if (daysOfStock < item.leadTimeDays && item.currentStock > 0) {
        trends.stockoutRisk.push({
          productId,
          name: item.name,
          daysOfStock: Math.round(daysOfStock),
          leadTimeDays: item.leadTimeDays
        });
      }
      
      // Overstock
      if (item.currentStock > item.maxStock * 0.8) {
        trends.overstock.push({
          productId,
          name: item.name,
          currentStock: item.currentStock,
          maxStock: item.maxStock,
          overstockPercentage: Math.round((item.currentStock / item.maxStock) * 100)
        });
      }
    });

    return trends;
  }

  generateRecommendations() {
    const recommendations = [];
    
    this.inventoryData.forEach((item, productId) => {
      const daysOfStock = item.currentStock / (item.avgDailySales || 0.1);
      
      // Reorder recommendations
      if (item.currentStock <= item.reorderPoint) {
        const optimalOrderQuantity = this.calculateOptimalOrderQuantity(item);
        recommendations.push({
          type: 'REORDER',
          priority: item.availableStock === 0 ? 'critical' : 'high',
          productId,
          productName: item.name,
          action: 'Place reorder',
          quantity: optimalOrderQuantity,
          estimatedCost: optimalOrderQuantity * item.cost,
          supplier: item.supplier,
          expectedDelivery: this.calculateExpectedDelivery(item.leadTimeDays)
        });
      }
      
      // Promotion recommendations for slow movers
      if (item.trends.weeklyMovement === 'declining' && daysOfStock > 45) {
        recommendations.push({
          type: 'PROMOTION',
          priority: 'medium',
          productId,
          productName: item.name,
          action: 'Create promotion',
          reason: 'Slow moving inventory',
          suggestedDiscount: '15-25%',
          currentStock: item.currentStock
        });
      }
      
      // Price optimization for fast movers
      if (item.avgDailySales > 2 && item.trends.weeklyMovement === 'increasing') {
        recommendations.push({
          type: 'PRICE_OPTIMIZATION',
          priority: 'low',
          productId,
          productName: item.name,
          action: 'Consider price increase',
          reason: 'High demand product',
          currentDemand: item.avgDailySales
        });
      }
    });

    return recommendations.sort((a, b) => {
      const priorityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  generateForecasts() {
    const forecasts = {};
    
    this.inventoryData.forEach((item, productId) => {
      const forecast = this.forecastDemand(item);
      forecasts[productId] = {
        productName: item.name,
        currentStock: item.currentStock,
        forecastedDemand: forecast,
        stockoutRisk: this.calculateStockoutRisk(item, forecast),
        recommendedAction: this.getRecommendedAction(item, forecast)
      };
    });
    
    return forecasts;
  }

  forecastDemand(item) {
    const seasonalMultiplier = this.getSeasonalMultiplier();
    const trendMultiplier = this.getTrendMultiplier(item.trends.weeklyMovement);
    
    const baseDemand = item.avgDailySales;
    const forecast = {
      nextWeek: Math.round(baseDemand * 7 * seasonalMultiplier * trendMultiplier),
      nextMonth: Math.round(baseDemand * 30 * seasonalMultiplier * trendMultiplier),
      nextQuarter: Math.round(baseDemand * 90 * seasonalMultiplier * trendMultiplier)
    };
    
    return forecast;
  }

  calculateOptimalOrderQuantity(item) {
    // Simple EOQ (Economic Order Quantity) calculation
    const annualDemand = item.avgDailySales * 365;
    const orderingCost = 50; // Assumed fixed ordering cost
    const holdingCostRate = 0.2; // 20% of item cost per year
    const holdingCost = item.cost * holdingCostRate;
    
    const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
    
    // Ensure minimum order covers lead time + safety stock
    const safetyStock = item.avgDailySales * 3; // 3 days safety stock
    const leadTimeDemand = item.avgDailySales * item.leadTimeDays;
    const minimumOrder = leadTimeDemand + safetyStock;
    
    return Math.max(Math.round(eoq), minimumOrder);
  }

  calculateExpectedDelivery(leadTimeDays) {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + leadTimeDays);
    return deliveryDate.toISOString().split('T')[0];
  }

  calculateStockTurnover() {
    const items = Array.from(this.inventoryData.values());
    const totalAnnualSales = items.reduce((sum, item) => sum + (item.avgDailySales * 365), 0);
    const averageInventory = items.reduce((sum, item) => sum + item.currentStock, 0) / items.length;
    
    return parseFloat((totalAnnualSales / averageInventory).toFixed(2));
  }

  calculateStockoutRisk(item, forecast) {
    const daysOfStock = item.currentStock / (item.avgDailySales || 0.1);
    
    if (daysOfStock < item.leadTimeDays) {
      return 'high';
    } else if (daysOfStock < item.leadTimeDays * 1.5) {
      return 'medium';
    } else {
      return 'low';
    }
  }

  getRecommendedAction(item, forecast) {
    const daysOfStock = item.currentStock / (item.avgDailySales || 0.1);
    
    if (item.availableStock === 0) {
      return 'Emergency restock - product out of stock';
    } else if (daysOfStock < item.leadTimeDays) {
      return 'Immediate reorder - stockout risk within lead time';
    } else if (item.currentStock <= item.reorderPoint) {
      return 'Schedule reorder - below reorder point';
    } else if (daysOfStock > 60) {
      return 'Consider promotion - excess inventory';
    } else {
      return 'Monitor - stock levels normal';
    }
  }

  getSeasonalMultiplier() {
    const month = new Date().getMonth();
    // Simple seasonal adjustment (can be made more sophisticated)
    const seasonalFactors = [0.8, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.2, 1.0, 0.9, 1.1, 1.4];
    return seasonalFactors[month];
  }

  getTrendMultiplier(weeklyMovement) {
    switch (weeklyMovement) {
      case 'increasing': return 1.2;
      case 'declining': return 0.8;
      case 'critical': return 0.5;
      case 'stable':
      default: return 1.0;
    }
  }

  async optimizeInventory(currentInventory, demandPatterns) {
    const optimizations = [];
    
    this.inventoryData.forEach((item, productId) => {
      const optimization = {
        productId,
        productName: item.name,
        currentStock: item.currentStock,
        optimalStock: this.calculateOptimalStock(item, demandPatterns),
        action: null,
        savings: 0
      };
      
      const stockDifference = optimization.optimalStock - item.currentStock;
      
      if (stockDifference > 10) {
        optimization.action = 'increase_stock';
        optimization.quantity = stockDifference;
        optimization.cost = stockDifference * item.cost;
      } else if (stockDifference < -10) {
        optimization.action = 'reduce_stock';
        optimization.quantity = Math.abs(stockDifference);
        optimization.savings = Math.abs(stockDifference) * item.cost * 0.2; // Holding cost savings
      } else {
        optimization.action = 'maintain_current';
      }
      
      optimizations.push(optimization);
    });
    
    return {
      optimizations,
      totalSavings: optimizations.reduce((sum, opt) => sum + opt.savings, 0),
      totalInvestment: optimizations
        .filter(opt => opt.action === 'increase_stock')
        .reduce((sum, opt) => sum + (opt.cost || 0), 0)
    };
  }

  calculateOptimalStock(item, demandPatterns) {
    const forecast = this.forecastDemand(item);
    const safetyStock = item.avgDailySales * 5; // 5 days safety stock
    const cycleDemand = forecast.nextMonth / 2; // Assume bi-weekly replenishment
    
    return Math.round(cycleDemand + safetyStock);
  }

  startInventoryMonitoring() {
    // Simulate real-time inventory updates
    setInterval(() => {
      this.simulateInventoryChanges();
    }, 60000); // Update every minute for demo
  }

  simulateInventoryChanges() {
    // Simulate sales and stock movements
    this.inventoryData.forEach((item, productId) => {
      // Random sale (0-3 items)
      const saleQuantity = Math.floor(Math.random() * 4);
      if (saleQuantity > 0 && item.availableStock >= saleQuantity) {
        item.currentStock -= saleQuantity;
        item.availableStock = Math.max(0, item.currentStock - item.reservedStock);
        
        // Update daily sales average
        item.avgDailySales = (item.avgDailySales * 6 + saleQuantity) / 7;
      }
      
      // Update trend based on recent activity
      if (item.avgDailySales > 2.5) {
        item.trends.weeklyMovement = 'increasing';
      } else if (item.avgDailySales < 1) {
        item.trends.weeklyMovement = 'declining';
      } else {
        item.trends.weeklyMovement = 'stable';
      }
    });
  }
}

module.exports = InventoryAgent;
