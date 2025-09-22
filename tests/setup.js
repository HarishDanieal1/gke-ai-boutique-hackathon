// Test setup and global configurations
const { TextEncoder, TextDecoder } = require('util');

// Polyfills for Node.js environment
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Mock fetch for testing environment
global.fetch = jest.fn();

// Mock WebSocket for testing
global.WebSocket = jest.fn().mockImplementation(() => ({
  send: jest.fn(),
  close: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  readyState: 1, // OPEN
  OPEN: 1,
  CLOSED: 3
}));

// Mock environment variables
process.env.NODE_ENV = 'test';
process.env.PORT = '3001'; // Use different port for testing
process.env.GEMINI_API_KEY = 'test_api_key';

// Increase timeout for integration tests
jest.setTimeout(30000);

// Mock console.log in test environment to reduce noise
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

beforeAll(() => {
  console.log = jest.fn();
  console.error = jest.fn();
});

afterAll(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global test utilities
global.testUtils = {
  // Generate random test data
  generateRandomString: (length = 8) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  // Generate test session ID
  generateSessionId: () => `test_session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,

  // Generate test customer ID
  generateCustomerId: () => `test_customer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,

  // Wait utility for async tests
  wait: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock product data
  mockProduct: {
    id: 'TEST_PRODUCT_001',
    name: 'Test Product',
    price: 29.99,
    description: 'A test product for testing purposes',
    category: 'test',
    stock: 100,
    image: 'test-product.jpg'
  },

  // Mock customer data
  mockCustomer: {
    id: 'TEST_CUSTOMER_001',
    name: 'Test Customer',
    email: 'test@example.com',
    segment: 'premium',
    totalPurchases: 5,
    averageOrderValue: 125.50,
    lastPurchase: new Date().toISOString()
  },

  // Mock chat message
  mockChatMessage: {
    message: 'Hello, I need help with shopping',
    sessionId: 'test_session_123',
    timestamp: new Date().toISOString()
  },

  // Validate API response structure
  validateApiResponse: (response) => {
    expect(response).toHaveProperty('timestamp');
    expect(typeof response.timestamp).toBe('string');
    expect(new Date(response.timestamp)).toBeInstanceOf(Date);
  },

  // Validate chat response structure
  validateChatResponse: (response) => {
    expect(response).toHaveProperty('response');
    expect(response).toHaveProperty('sessionId');
    expect(response).toHaveProperty('timestamp');
    expect(response).toHaveProperty('metadata');
    expect(typeof response.response).toBe('string');
    expect(typeof response.sessionId).toBe('string');
    expect(typeof response.timestamp).toBe('string');
    expect(typeof response.metadata).toBe('object');
  },

  // Validate product structure
  validateProduct: (product) => {
    expect(product).toHaveProperty('id');
    expect(product).toHaveProperty('name');
    expect(product).toHaveProperty('price');
    expect(product).toHaveProperty('description');
    expect(product).toHaveProperty('category');
    expect(typeof product.id).toBe('string');
    expect(typeof product.name).toBe('string');
    expect(typeof product.price).toBe('number');
    expect(typeof product.description).toBe('string');
    expect(typeof product.category).toBe('string');
  },

  // Validate customer structure
  validateCustomer: (customer) => {
    expect(customer).toHaveProperty('id');
    expect(customer).toHaveProperty('segment');
    expect(customer).toHaveProperty('totalPurchases');
    expect(customer).toHaveProperty('averageOrderValue');
    expect(typeof customer.id).toBe('string');
    expect(typeof customer.segment).toBe('string');
    expect(typeof customer.totalPurchases).toBe('number');
    expect(typeof customer.averageOrderValue).toBe('number');
  },

  // Validate inventory insights structure
  validateInventoryInsights: (insights) => {
    expect(insights).toHaveProperty('overview');
    expect(insights).toHaveProperty('alerts');
    expect(insights).toHaveProperty('trends');
    expect(insights).toHaveProperty('recommendations');
    
    const overview = insights.overview;
    expect(overview).toHaveProperty('totalItems');
    expect(overview).toHaveProperty('totalStock');
    expect(overview).toHaveProperty('totalValue');
    expect(overview).toHaveProperty('lowStockItems');
    expect(overview).toHaveProperty('outOfStockItems');
    
    expect(Array.isArray(insights.alerts)).toBe(true);
    expect(Array.isArray(insights.trends)).toBe(true);
    expect(Array.isArray(insights.recommendations)).toBe(true);
  },

  // Validate analytics structure
  validateAnalytics: (analytics) => {
    expect(analytics).toHaveProperty('overview');
    expect(analytics).toHaveProperty('segments');
    expect(analytics).toHaveProperty('trends');
    
    const overview = analytics.overview;
    expect(overview).toHaveProperty('totalCustomers');
    expect(overview).toHaveProperty('activeCustomers');
    expect(overview).toHaveProperty('averageOrderValue');
    
    expect(Array.isArray(analytics.segments)).toBe(true);
    expect(Array.isArray(analytics.trends)).toBe(true);
  }
};

// Mock external services for testing
jest.mock('../services/shopping-assistant', () => {
  return jest.fn().mockImplementation(() => ({
    processMessage: jest.fn().mockResolvedValue({
      response: 'Test response from shopping assistant',
      sessionId: 'test_session',
      timestamp: new Date().toISOString(),
      metadata: { intent: 'greeting' }
    }),
    getProductRecommendations: jest.fn().mockResolvedValue([global.testUtils.mockProduct]),
    getPersonalizedRecommendations: jest.fn().mockResolvedValue([
      { ...global.testUtils.mockProduct, score: 0.95 }
    ]),
    analyzeIntent: jest.fn().mockReturnValue('greeting'),
    extractProducts: jest.fn().mockReturnValue(['shirt', 'shoes']),
    extractPriceRange: jest.fn().mockReturnValue({ min: 20, max: 100 })
  }));
});

jest.mock('../services/inventory-agent', () => {
  return jest.fn().mockImplementation(() => ({
    getInventoryInsights: jest.fn().mockResolvedValue({
      overview: {
        totalItems: 50,
        totalStock: 1250,
        totalValue: 25000,
        lowStockItems: 5,
        outOfStockItems: 2
      },
      alerts: [],
      trends: [],
      recommendations: []
    }),
    analyzeDemandPatterns: jest.fn().mockReturnValue({
      seasonal: [],
      trending: [],
      declining: []
    }),
    forecastDemand: jest.fn().mockReturnValue({
      productId: 'SHIRT_001',
      predictedDemand: 25,
      confidence: 0.85,
      factors: ['seasonal', 'trending']
    }),
    suggestReorder: jest.fn().mockReturnValue({
      productId: 'SHIRT_001',
      suggestedQuantity: 50,
      urgency: 'medium',
      reasoning: 'Based on demand forecast'
    }),
    optimizeInventory: jest.fn().mockReturnValue({
      currentValue: 25000,
      optimizedValue: 23000,
      potentialSavings: 2000,
      actions: []
    })
  }));
});

jest.mock('../services/customer-insights', () => {
  return jest.fn().mockImplementation(() => ({
    getCustomerAnalytics: jest.fn().mockResolvedValue({
      overview: {
        totalCustomers: 100,
        activeCustomers: 75,
        newCustomers: 10,
        averageOrderValue: 125.50,
        customerLifetimeValue: 750.00
      },
      segments: [],
      trends: []
    }),
    analyzeCustomer: jest.fn().mockResolvedValue({
      customer: global.testUtils.mockCustomer,
      insights: {},
      recommendations: []
    }),
    segmentCustomers: jest.fn().mockReturnValue([
      {
        name: 'Premium',
        count: 25,
        characteristics: ['high value', 'frequent buyer'],
        averageValue: 200
      }
    ]),
    analyzePurchasePatterns: jest.fn().mockReturnValue({
      frequency: 'monthly',
      seasonality: 'spring',
      categories: ['clothing', 'accessories'],
      pricePreference: { min: 50, max: 200, average: 125 }
    }),
    predictChurn: jest.fn().mockReturnValue({
      customerId: 'cust_001',
      riskLevel: 'low',
      probability: 0.15,
      factors: [],
      recommendations: []
    }),
    calculateCustomerLifetimeValue: jest.fn().mockReturnValue({
      customerId: 'cust_001',
      currentValue: 500,
      predictedValue: 750,
      timeframe: '12 months',
      confidence: 0.8
    }),
    getPersonalizedRecommendations: jest.fn().mockReturnValue([
      { productId: 'SHIRT_001', score: 0.9, reason: 'Based on purchase history' }
    ]),
    createCustomerProfile: jest.fn().mockReturnValue({
      customerId: 'cust_001',
      preferences: {
        categories: ['clothing'],
        priceRange: { min: 50, max: 200 },
        brands: ['premium']
      },
      behavior: {},
      demographics: {},
      engagement: {}
    })
  }));
});

jest.mock('../services/mcp-server', () => {
  return jest.fn().mockImplementation(() => ({
    handleRequest: jest.fn().mockResolvedValue({
      result: {
        protocolVersion: '2024-11-05',
        serverInfo: { name: 'test-server' },
        capabilities: {}
      }
    }),
    getResources: jest.fn().mockReturnValue([
      {
        uri: 'boutique://products/inventory',
        name: 'Product Inventory',
        description: 'Current product inventory data',
        mimeType: 'application/json'
      }
    ]),
    getTools: jest.fn().mockReturnValue([
      {
        name: 'get_product_recommendations',
        description: 'Get product recommendations',
        inputSchema: {
          type: 'object',
          properties: {
            category: { type: 'string' },
            limit: { type: 'number' }
          }
        }
      }
    ])
  }));
});

console.log('Test setup complete - AI-Enhanced Online Boutique Test Suite');
