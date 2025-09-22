const request = require('supertest');
const app = require('../server');

describe('AI-Enhanced Online Boutique API', () => {
  describe('Health Check', () => {
    test('GET /health should return 200 and service status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('services');
      expect(response.body.services).toHaveProperty('shoppingAssistant', 'active');
      expect(response.body.services).toHaveProperty('inventoryAgent', 'active');
      expect(response.body.services).toHaveProperty('customerInsights', 'active');
      expect(response.body.services).toHaveProperty('mcpServer', 'active');
    });
  });

  describe('Chat API', () => {
    test('POST /api/chat should handle valid chat messages', async () => {
      const chatMessage = {
        message: 'Hello, I need help finding products',
        sessionId: 'test_session_123'
      };

      const response = await request(app)
        .post('/api/chat')
        .send(chatMessage)
        .expect(200);

      expect(response.body).toHaveProperty('response');
      expect(response.body).toHaveProperty('sessionId', 'test_session_123');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('metadata');
      expect(typeof response.body.response).toBe('string');
    });

    test('POST /api/chat should handle missing message', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Message is required');
    });

    test('POST /api/chat should generate session ID if not provided', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({ message: 'Test message' })
        .expect(200);

      expect(response.body).toHaveProperty('sessionId');
      expect(response.body.sessionId).toMatch(/^session_/);
    });

    test('POST /api/chat should handle product search queries', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({ message: 'Show me t-shirts' })
        .expect(200);

      expect(response.body.response).toContain('Vintage T-Shirt');
      expect(response.body.metadata).toHaveProperty('intent');
    });

    test('POST /api/chat should handle recommendation requests', async () => {
      const response = await request(app)
        .post('/api/chat')
        .send({ message: 'Recommend something for me' })
        .expect(200);

      expect(response.body.response).toBeDefined();
      expect(response.body.metadata.intent).toBe('recommendation_request');
    });
  });

  describe('Recommendations API', () => {
    test('GET /api/recommendations should return product recommendations', async () => {
      const response = await request(app)
        .get('/api/recommendations')
        .expect(200);

      expect(response.body).toHaveProperty('recommendations');
      expect(response.body).toHaveProperty('timestamp');
      expect(Array.isArray(response.body.recommendations)).toBe(true);
    });

    test('GET /api/recommendations with user ID should return personalized recommendations', async () => {
      const response = await request(app)
        .get('/api/recommendations/user123')
        .expect(200);

      expect(response.body).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.recommendations)).toBe(true);
    });

    test('GET /api/recommendations should handle query parameters', async () => {
      const response = await request(app)
        .get('/api/recommendations?category=clothing&limit=2')
        .expect(200);

      expect(response.body.recommendations.length).toBeLessThanOrEqual(2);
    });
  });

  describe('Inventory Insights API', () => {
    test('GET /api/inventory/insights should return inventory data', async () => {
      const response = await request(app)
        .get('/api/inventory/insights')
        .expect(200);

      expect(response.body).toHaveProperty('insights');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.insights).toHaveProperty('overview');
      expect(response.body.insights).toHaveProperty('alerts');
      expect(response.body.insights).toHaveProperty('trends');
      expect(response.body.insights).toHaveProperty('recommendations');
    });

    test('Inventory insights should include overview metrics', async () => {
      const response = await request(app)
        .get('/api/inventory/insights')
        .expect(200);

      const overview = response.body.insights.overview;
      expect(overview).toHaveProperty('totalItems');
      expect(overview).toHaveProperty('totalStock');
      expect(overview).toHaveProperty('totalValue');
      expect(overview).toHaveProperty('lowStockItems');
      expect(overview).toHaveProperty('outOfStockItems');
    });
  });

  describe('Customer Analytics API', () => {
    test('GET /api/analytics/customer should return aggregate analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/customer')
        .expect(200);

      expect(response.body).toHaveProperty('analytics');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body.analytics).toHaveProperty('overview');
      expect(response.body.analytics).toHaveProperty('segments');
      expect(response.body.analytics).toHaveProperty('trends');
    });

    test('GET /api/analytics/customer/:userId should return individual customer analytics', async () => {
      const response = await request(app)
        .get('/api/analytics/customer/cust_001')
        .expect(200);

      expect(response.body.analytics).toHaveProperty('customer');
      expect(response.body.analytics).toHaveProperty('insights');
      expect(response.body.analytics).toHaveProperty('recommendations');
      expect(response.body.analytics.customer.id).toBe('cust_001');
    });

    test('GET /api/analytics/customer with invalid user ID should handle gracefully', async () => {
      const response = await request(app)
        .get('/api/analytics/customer/invalid_user')
        .expect(500);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('MCP Protocol API', () => {
    test('POST /api/mcp/initialize should handle MCP initialization', async () => {
      const initData = {
        protocolVersion: '2024-11-05',
        capabilities: {},
        clientInfo: { name: 'test-client' }
      };

      const response = await request(app)
        .post('/api/mcp/initialize')
        .send(initData)
        .expect(200);

      expect(response.body).toHaveProperty('result');
      expect(response.body.result).toHaveProperty('protocolVersion');
      expect(response.body.result).toHaveProperty('serverInfo');
    });

    test('POST /api/mcp/resources/list should return available resources', async () => {
      const response = await request(app)
        .post('/api/mcp/resources/list')
        .send({})
        .expect(200);

      expect(response.body.result).toHaveProperty('resources');
      expect(Array.isArray(response.body.result.resources)).toBe(true);
    });

    test('POST /api/mcp/tools/list should return available tools', async () => {
      const response = await request(app)
        .post('/api/mcp/tools/list')
        .send({})
        .expect(200);

      expect(response.body.result).toHaveProperty('tools');
      expect(Array.isArray(response.body.result.tools)).toBe(true);
    });
  });

  describe('Agent-to-Agent Orchestration', () => {
    test('POST /api/a2a/orchestrate should handle personalized shopping workflow', async () => {
      const workflowData = {
        workflow: 'personalized_shopping',
        parameters: { userId: 'test_user' }
      };

      const response = await request(app)
        .post('/api/a2a/orchestrate')
        .send(workflowData)
        .expect(200);

      expect(response.body).toHaveProperty('result');
      expect(response.body.result).toHaveProperty('workflow', 'personalized_shopping');
      expect(response.body.result).toHaveProperty('customerData');
      expect(response.body.result).toHaveProperty('inventory');
      expect(response.body.result).toHaveProperty('recommendations');
    });

    test('POST /api/a2a/orchestrate should handle inventory optimization workflow', async () => {
      const workflowData = {
        workflow: 'inventory_optimization',
        parameters: {}
      };

      const response = await request(app)
        .post('/api/a2a/orchestrate')
        .send(workflowData)
        .expect(200);

      expect(response.body.result).toHaveProperty('workflow', 'inventory_optimization');
      expect(response.body.result).toHaveProperty('currentInventory');
      expect(response.body.result).toHaveProperty('demandPatterns');
      expect(response.body.result).toHaveProperty('optimization');
    });

    test('POST /api/a2a/orchestrate should handle unknown workflow', async () => {
      const workflowData = {
        workflow: 'unknown_workflow',
        parameters: {}
      };

      const response = await request(app)
        .post('/api/a2a/orchestrate')
        .send(workflowData)
        .expect(500);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Error Handling', () => {
    test('GET /nonexistent should return 404', async () => {
      const response = await request(app)
        .get('/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Not Found');
    });

    test('POST /api/chat with malformed JSON should return 400', async () => {
      const response = await request(app)
        .post('/api/chat')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);
    });
  });

  describe('Static File Serving', () => {
    test('GET / should serve the main HTML file', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.text).toContain('AI-Enhanced Online Boutique');
      expect(response.headers['content-type']).toMatch(/html/);
    });
  });
});

describe('Performance Tests', () => {
  test('Health check should respond within 100ms', async () => {
    const start = Date.now();
    await request(app)
      .get('/health')
      .expect(200);
    const duration = Date.now() - start;
    
    expect(duration).toBeLessThan(100);
  });

  test('Chat API should handle concurrent requests', async () => {
    const requests = Array(10).fill().map((_, i) => 
      request(app)
        .post('/api/chat')
        .send({ message: `Test message ${i}` })
    );

    const responses = await Promise.all(requests);
    
    responses.forEach(response => {
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('response');
    });
  });
});

describe('Integration Tests', () => {
  test('End-to-end shopping flow', async () => {
    // 1. Get recommendations
    const recommendationsResponse = await request(app)
      .get('/api/recommendations')
      .expect(200);

    expect(recommendationsResponse.body.recommendations.length).toBeGreaterThan(0);

    // 2. Ask about a product
    const chatResponse = await request(app)
      .post('/api/chat')
      .send({ message: 'Tell me about the Vintage T-Shirt' })
      .expect(200);

    expect(chatResponse.body.response).toContain('Vintage T-Shirt');

    // 3. Check inventory
    const inventoryResponse = await request(app)
      .get('/api/inventory/insights')
      .expect(200);

    expect(inventoryResponse.body.insights.overview.totalItems).toBeGreaterThan(0);

    // 4. Get customer analytics
    const analyticsResponse = await request(app)
      .get('/api/analytics/customer')
      .expect(200);

    expect(analyticsResponse.body.analytics.overview.totalCustomers).toBeGreaterThan(0);
  });

  test('Multi-agent workflow integration', async () => {
    // Test complete multi-agent orchestration
    const orchestrationResponse = await request(app)
      .post('/api/a2a/orchestrate')
      .send({
        workflow: 'personalized_shopping',
        parameters: { userId: 'cust_001' }
      })
      .expect(200);

    const result = orchestrationResponse.body.result;
    
    // Verify all agents contributed to the response
    expect(result.customerData).toBeDefined();
    expect(result.inventory).toBeDefined();
    expect(result.recommendations).toBeDefined();
    
    // Verify data consistency
    expect(Array.isArray(result.recommendations)).toBe(true);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });
});
