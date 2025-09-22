const ShoppingAssistant = require('../services/shopping-assistant');
const InventoryAgent = require('../services/inventory-agent');
const CustomerInsights = require('../services/customer-insights');
const MCPServer = require('../services/mcp-server');

describe('Shopping Assistant', () => {
  let assistant;

  beforeEach(() => {
    assistant = new ShoppingAssistant();
  });

  describe('Product Recommendations', () => {
    test('should generate product recommendations', async () => {
      const recommendations = await assistant.getProductRecommendations();
      
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeGreaterThan(0);
      
      const firstRecommendation = recommendations[0];
      expect(firstRecommendation).toHaveProperty('id');
      expect(firstRecommendation).toHaveProperty('name');
      expect(firstRecommendation).toHaveProperty('price');
      expect(firstRecommendation).toHaveProperty('description');
      expect(firstRecommendation).toHaveProperty('category');
    });

    test('should generate personalized recommendations for user', async () => {
      const userId = 'test_user_123';
      const recommendations = await assistant.getPersonalizedRecommendations(userId);
      
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeGreaterThan(0);
      
      // Check that recommendations include personalization metadata
      recommendations.forEach(rec => {
        expect(rec).toHaveProperty('id');
        expect(rec).toHaveProperty('name');
        expect(rec).toHaveProperty('score');
        expect(typeof rec.score).toBe('number');
        expect(rec.score).toBeGreaterThan(0);
        expect(rec.score).toBeLessThanOrEqual(1);
      });
    });

    test('should filter recommendations by category', async () => {
      const recommendations = await assistant.getProductRecommendations('clothing');
      
      recommendations.forEach(product => {
        expect(product.category).toBe('clothing');
      });
    });

    test('should limit number of recommendations', async () => {
      const limit = 3;
      const recommendations = await assistant.getProductRecommendations('all', limit);
      
      expect(recommendations.length).toBeLessThanOrEqual(limit);
    });
  });

  describe('Chat Functionality', () => {
    test('should process chat messages', async () => {
      const message = 'Hello, I need help finding products';
      const sessionId = 'test_session';
      
      const response = await assistant.processMessage(message, sessionId);
      
      expect(response).toHaveProperty('response');
      expect(response).toHaveProperty('sessionId', sessionId);
      expect(response).toHaveProperty('timestamp');
      expect(response).toHaveProperty('metadata');
      expect(typeof response.response).toBe('string');
      expect(response.response.length).toBeGreaterThan(0);
    });

    test('should detect greeting intent', async () => {
      const greetings = ['hello', 'hi', 'good morning', 'hey there'];
      
      for (const greeting of greetings) {
        const response = await assistant.processMessage(greeting, 'test_session');
        expect(response.metadata.intent).toBe('greeting');
      }
    });

    test('should detect product search intent', async () => {
      const searches = ['show me shirts', 'I need shoes', 'looking for dresses'];
      
      for (const search of searches) {
        const response = await assistant.processMessage(search, 'test_session');
        expect(response.metadata.intent).toBe('product_search');
      }
    });

    test('should detect recommendation request intent', async () => {
      const requests = ['recommend something', 'what do you suggest', 'give me recommendations'];
      
      for (const request of requests) {
        const response = await assistant.processMessage(request, 'test_session');
        expect(response.metadata.intent).toBe('recommendation_request');
      }
    });

    test('should maintain conversation context', async () => {
      const sessionId = 'context_test_session';
      
      // First message
      const response1 = await assistant.processMessage('I like blue clothes', sessionId);
      expect(response1.sessionId).toBe(sessionId);
      
      // Second message should reference previous context
      const response2 = await assistant.processMessage('Show me some options', sessionId);
      expect(response2.sessionId).toBe(sessionId);
      
      // Response should be contextually aware
      expect(response2.response.toLowerCase()).toMatch(/blue|option|recommend/);
    });

    test('should handle empty or invalid messages', async () => {
      const response1 = await assistant.processMessage('', 'test_session');
      expect(response1.response).toContain('help');
      
      const response2 = await assistant.processMessage(null, 'test_session');
      expect(response2.response).toContain('help');
    });
  });

  describe('Intent Analysis', () => {
    test('should analyze message intent correctly', () => {
      const testCases = [
        { message: 'hello', expected: 'greeting' },
        { message: 'show me shirts', expected: 'product_search' },
        { message: 'recommend something', expected: 'recommendation_request' },
        { message: 'help me', expected: 'help_request' },
        { message: 'random text', expected: 'general_inquiry' }
      ];

      testCases.forEach(({ message, expected }) => {
        const intent = assistant.analyzeIntent(message);
        expect(intent).toBe(expected);
      });
    });

    test('should extract products from message', () => {
      const message = 'I want to buy a shirt and some shoes';
      const products = assistant.extractProducts(message);
      
      expect(Array.isArray(products)).toBe(true);
      expect(products).toContain('shirt');
      expect(products).toContain('shoes');
    });

    test('should extract price preferences', () => {
      const testCases = [
        { message: 'under $50', expected: { max: 50 } },
        { message: 'between $20 and $100', expected: { min: 20, max: 100 } },
        { message: 'around $75', expected: { target: 75 } }
      ];

      testCases.forEach(({ message, expected }) => {
        const priceRange = assistant.extractPriceRange(message);
        expect(priceRange).toMatchObject(expected);
      });
    });
  });
});

describe('Inventory Agent', () => {
  let agent;

  beforeEach(() => {
    agent = new InventoryAgent();
  });

  describe('Inventory Analysis', () => {
    test('should generate inventory insights', async () => {
      const insights = await agent.getInventoryInsights();
      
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
      
      expect(typeof overview.totalItems).toBe('number');
      expect(typeof overview.totalStock).toBe('number');
      expect(typeof overview.totalValue).toBe('number');
    });

    test('should identify low stock items', async () => {
      const insights = await agent.getInventoryInsights();
      const lowStockItems = insights.overview.lowStockItems;
      
      expect(typeof lowStockItems).toBe('number');
      expect(lowStockItems).toBeGreaterThanOrEqual(0);
    });

    test('should provide inventory recommendations', async () => {
      const insights = await agent.getInventoryInsights();
      const recommendations = insights.recommendations;
      
      expect(Array.isArray(recommendations)).toBe(true);
      recommendations.forEach(rec => {
        expect(rec).toHaveProperty('type');
        expect(rec).toHaveProperty('message');
        expect(rec).toHaveProperty('priority');
        expect(['high', 'medium', 'low']).toContain(rec.priority);
      });
    });
  });

  describe('Demand Forecasting', () => {
    test('should analyze demand patterns', () => {
      const patterns = agent.analyzeDemandPatterns();
      
      expect(patterns).toHaveProperty('seasonal');
      expect(patterns).toHaveProperty('trending');
      expect(patterns).toHaveProperty('declining');
      
      expect(Array.isArray(patterns.seasonal)).toBe(true);
      expect(Array.isArray(patterns.trending)).toBe(true);
      expect(Array.isArray(patterns.declining)).toBe(true);
    });

    test('should forecast demand for specific product', () => {
      const productId = 'SHIRT_001';
      const forecast = agent.forecastDemand(productId);
      
      expect(forecast).toHaveProperty('productId', productId);
      expect(forecast).toHaveProperty('predictedDemand');
      expect(forecast).toHaveProperty('confidence');
      expect(forecast).toHaveProperty('factors');
      
      expect(typeof forecast.predictedDemand).toBe('number');
      expect(typeof forecast.confidence).toBe('number');
      expect(forecast.confidence).toBeGreaterThan(0);
      expect(forecast.confidence).toBeLessThanOrEqual(1);
      expect(Array.isArray(forecast.factors)).toBe(true);
    });

    test('should suggest reorder quantities', () => {
      const productId = 'SHIRT_001';
      const suggestion = agent.suggestReorder(productId);
      
      expect(suggestion).toHaveProperty('productId', productId);
      expect(suggestion).toHaveProperty('suggestedQuantity');
      expect(suggestion).toHaveProperty('urgency');
      expect(suggestion).toHaveProperty('reasoning');
      
      expect(typeof suggestion.suggestedQuantity).toBe('number');
      expect(suggestion.suggestedQuantity).toBeGreaterThan(0);
      expect(['low', 'medium', 'high', 'critical']).toContain(suggestion.urgency);
    });
  });

  describe('Optimization', () => {
    test('should optimize inventory levels', () => {
      const optimization = agent.optimizeInventory();
      
      expect(optimization).toHaveProperty('currentValue');
      expect(optimization).toHaveProperty('optimizedValue');
      expect(optimization).toHaveProperty('potentialSavings');
      expect(optimization).toHaveProperty('actions');
      
      expect(typeof optimization.currentValue).toBe('number');
      expect(typeof optimization.optimizedValue).toBe('number');
      expect(typeof optimization.potentialSavings).toBe('number');
      expect(Array.isArray(optimization.actions)).toBe(true);
    });

    test('should provide actionable optimization recommendations', () => {
      const optimization = agent.optimizeInventory();
      const actions = optimization.actions;
      
      actions.forEach(action => {
        expect(action).toHaveProperty('type');
        expect(action).toHaveProperty('productId');
        expect(action).toHaveProperty('description');
        expect(action).toHaveProperty('impact');
        expect(['reduce', 'increase', 'maintain', 'discontinue']).toContain(action.type);
      });
    });
  });
});

describe('Customer Insights', () => {
  let insights;

  beforeEach(() => {
    insights = new CustomerInsights();
  });

  describe('Customer Analytics', () => {
    test('should generate aggregate customer analytics', async () => {
      const analytics = await insights.getCustomerAnalytics();
      
      expect(analytics).toHaveProperty('overview');
      expect(analytics).toHaveProperty('segments');
      expect(analytics).toHaveProperty('trends');
      
      const overview = analytics.overview;
      expect(overview).toHaveProperty('totalCustomers');
      expect(overview).toHaveProperty('activeCustomers');
      expect(overview).toHaveProperty('newCustomers');
      expect(overview).toHaveProperty('averageOrderValue');
      expect(overview).toHaveProperty('customerLifetimeValue');
      
      expect(typeof overview.totalCustomers).toBe('number');
      expect(typeof overview.activeCustomers).toBe('number');
      expect(typeof overview.averageOrderValue).toBe('number');
    });

    test('should analyze individual customer', async () => {
      const customerId = 'cust_001';
      const analysis = await insights.analyzeCustomer(customerId);
      
      expect(analysis).toHaveProperty('customer');
      expect(analysis).toHaveProperty('insights');
      expect(analysis).toHaveProperty('recommendations');
      
      const customer = analysis.customer;
      expect(customer).toHaveProperty('id', customerId);
      expect(customer).toHaveProperty('totalPurchases');
      expect(customer).toHaveProperty('averageOrderValue');
      expect(customer).toHaveProperty('lastPurchase');
      expect(customer).toHaveProperty('segment');
    });

    test('should segment customers correctly', () => {
      const segments = insights.segmentCustomers();
      
      expect(Array.isArray(segments)).toBe(true);
      expect(segments.length).toBeGreaterThan(0);
      
      segments.forEach(segment => {
        expect(segment).toHaveProperty('name');
        expect(segment).toHaveProperty('count');
        expect(segment).toHaveProperty('characteristics');
        expect(segment).toHaveProperty('averageValue');
        
        expect(typeof segment.count).toBe('number');
        expect(typeof segment.averageValue).toBe('number');
        expect(Array.isArray(segment.characteristics)).toBe(true);
      });
    });
  });

  describe('Behavior Analysis', () => {
    test('should analyze purchase patterns', () => {
      const customerId = 'cust_001';
      const patterns = insights.analyzePurchasePatterns(customerId);
      
      expect(patterns).toHaveProperty('frequency');
      expect(patterns).toHaveProperty('seasonality');
      expect(patterns).toHaveProperty('categories');
      expect(patterns).toHaveProperty('pricePreference');
      
      expect(typeof patterns.frequency).toBe('string');
      expect(Array.isArray(patterns.categories)).toBe(true);
      expect(patterns.pricePreference).toHaveProperty('min');
      expect(patterns.pricePreference).toHaveProperty('max');
      expect(patterns.pricePreference).toHaveProperty('average');
    });

    test('should predict customer churn', () => {
      const customerId = 'cust_001';
      const churnPrediction = insights.predictChurn(customerId);
      
      expect(churnPrediction).toHaveProperty('customerId', customerId);
      expect(churnPrediction).toHaveProperty('riskLevel');
      expect(churnPrediction).toHaveProperty('probability');
      expect(churnPrediction).toHaveProperty('factors');
      expect(churnPrediction).toHaveProperty('recommendations');
      
      expect(['low', 'medium', 'high']).toContain(churnPrediction.riskLevel);
      expect(typeof churnPrediction.probability).toBe('number');
      expect(churnPrediction.probability).toBeGreaterThanOrEqual(0);
      expect(churnPrediction.probability).toBeLessThanOrEqual(1);
    });

    test('should calculate customer lifetime value', () => {
      const customerId = 'cust_001';
      const clv = insights.calculateCustomerLifetimeValue(customerId);
      
      expect(clv).toHaveProperty('customerId', customerId);
      expect(clv).toHaveProperty('currentValue');
      expect(clv).toHaveProperty('predictedValue');
      expect(clv).toHaveProperty('timeframe');
      expect(clv).toHaveProperty('confidence');
      
      expect(typeof clv.currentValue).toBe('number');
      expect(typeof clv.predictedValue).toBe('number');
      expect(typeof clv.confidence).toBe('number');
    });
  });

  describe('Personalization', () => {
    test('should generate personalized recommendations', () => {
      const customerId = 'cust_001';
      const recommendations = insights.getPersonalizedRecommendations(customerId);
      
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeGreaterThan(0);
      
      recommendations.forEach(rec => {
        expect(rec).toHaveProperty('productId');
        expect(rec).toHaveProperty('score');
        expect(rec).toHaveProperty('reason');
        
        expect(typeof rec.score).toBe('number');
        expect(rec.score).toBeGreaterThan(0);
        expect(rec.score).toBeLessThanOrEqual(1);
      });
    });

    test('should create customer profile', () => {
      const customerId = 'cust_001';
      const profile = insights.createCustomerProfile(customerId);
      
      expect(profile).toHaveProperty('customerId', customerId);
      expect(profile).toHaveProperty('preferences');
      expect(profile).toHaveProperty('behavior');
      expect(profile).toHaveProperty('demographics');
      expect(profile).toHaveProperty('engagement');
      
      expect(profile.preferences).toHaveProperty('categories');
      expect(profile.preferences).toHaveProperty('priceRange');
      expect(profile.preferences).toHaveProperty('brands');
      
      expect(Array.isArray(profile.preferences.categories)).toBe(true);
    });
  });
});

describe('MCP Server', () => {
  let mcpServer;

  beforeEach(() => {
    mcpServer = new MCPServer();
  });

  describe('Protocol Handling', () => {
    test('should handle initialization request', async () => {
      const initRequest = {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test-client' }
      };

      const response = await mcpServer.handleRequest('initialize', initRequest);
      
      expect(response).toHaveProperty('result');
      expect(response.result).toHaveProperty('protocolVersion');
      expect(response.result).toHaveProperty('serverInfo');
      expect(response.result).toHaveProperty('capabilities');
    });

    test('should list available resources', async () => {
      const response = await mcpServer.handleRequest('resources/list', {});
      
      expect(response).toHaveProperty('result');
      expect(response.result).toHaveProperty('resources');
      expect(Array.isArray(response.result.resources)).toBe(true);
      
      const resources = response.result.resources;
      resources.forEach(resource => {
        expect(resource).toHaveProperty('uri');
        expect(resource).toHaveProperty('name');
        expect(resource).toHaveProperty('description');
        expect(resource).toHaveProperty('mimeType');
      });
    });

    test('should list available tools', async () => {
      const response = await mcpServer.handleRequest('tools/list', {});
      
      expect(response).toHaveProperty('result');
      expect(response.result).toHaveProperty('tools');
      expect(Array.isArray(response.result.tools)).toBe(true);
      
      const tools = response.result.tools;
      tools.forEach(tool => {
        expect(tool).toHaveProperty('name');
        expect(tool).toHaveProperty('description');
        expect(tool).toHaveProperty('inputSchema');
      });
    });

    test('should handle resource read requests', async () => {
      const readRequest = {
        uri: 'boutique://products/inventory'
      };

      const response = await mcpServer.handleRequest('resources/read', readRequest);
      
      expect(response).toHaveProperty('result');
      expect(response.result).toHaveProperty('contents');
      expect(Array.isArray(response.result.contents)).toBe(true);
    });

    test('should execute tools', async () => {
      const toolRequest = {
        name: 'get_product_recommendations',
        arguments: { category: 'clothing', limit: 5 }
      };

      const response = await mcpServer.handleRequest('tools/call', toolRequest);
      
      expect(response).toHaveProperty('result');
      expect(response.result).toHaveProperty('content');
      expect(Array.isArray(response.result.content)).toBe(true);
    });

    test('should handle invalid requests', async () => {
      const response = await mcpServer.handleRequest('invalid/method', {});
      
      expect(response).toHaveProperty('error');
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    });
  });

  describe('Resource Management', () => {
    test('should manage product resources', () => {
      const resources = mcpServer.getResources();
      const productResources = resources.filter(r => r.uri.includes('products'));
      
      expect(productResources.length).toBeGreaterThan(0);
      
      productResources.forEach(resource => {
        expect(resource.uri).toMatch(/^boutique:\/\/products\/.+/);
        expect(resource.mimeType).toBe('application/json');
      });
    });

    test('should manage customer resources', () => {
      const resources = mcpServer.getResources();
      const customerResources = resources.filter(r => r.uri.includes('customers'));
      
      expect(customerResources.length).toBeGreaterThan(0);
      
      customerResources.forEach(resource => {
        expect(resource.uri).toMatch(/^boutique:\/\/customers\/.+/);
      });
    });
  });

  describe('Tool Orchestration', () => {
    test('should orchestrate multiple tools', async () => {
      const tools = mcpServer.getTools();
      expect(tools.length).toBeGreaterThan(0);
      
      const toolNames = tools.map(t => t.name);
      expect(toolNames).toContain('get_product_recommendations');
      expect(toolNames).toContain('analyze_customer_behavior');
      expect(toolNames).toContain('get_inventory_insights');
    });

    test('should validate tool arguments', () => {
      const tool = mcpServer.getTools().find(t => t.name === 'get_product_recommendations');
      expect(tool).toBeDefined();
      
      const schema = tool.inputSchema;
      expect(schema).toHaveProperty('type', 'object');
      expect(schema).toHaveProperty('properties');
    });
  });
});
