const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import AI agent services
const ShoppingAssistant = require('./services/shopping-assistant');
const InventoryAgent = require('./services/inventory-agent');
const CustomerInsights = require('./services/customer-insights');
const MCPServer = require('./services/mcp-server');

const app = express();
const PORT = process.env.PORT || 3000;

// Security and middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.tailwindcss.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "https://cdn.tailwindcss.com"],
      imgSrc: ["'self'", "data:", "https://placehold.co"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(cors());
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files
app.use(express.static('.'));

// Initialize AI services
const shoppingAssistant = new ShoppingAssistant();
const inventoryAgent = new InventoryAgent();
const customerInsights = new CustomerInsights();
const mcpServer = new MCPServer();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      shoppingAssistant: 'active',
      inventoryAgent: 'active',
      customerInsights: 'active',
      mcpServer: 'active'
    }
  });
});

// AI Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message, sessionId = uuidv4() } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Process message through shopping assistant
    const response = await shoppingAssistant.processMessage(message, sessionId);
    
    res.json({
      response: response.message,
      sessionId,
      timestamp: new Date().toISOString(),
      metadata: response.metadata
    });

  } catch (error) {
    console.error('Chat API Error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to process chat message'
    });
  }
});

// Product recommendations endpoint
app.get('/api/recommendations/:userId?', async (req, res) => {
  try {
    const { userId } = req.params;
    const { category, priceRange, limit = 5 } = req.query;

    const recommendations = await shoppingAssistant.getRecommendations({
      userId,
      category,
      priceRange,
      limit: parseInt(limit)
    });

    res.json({
      recommendations,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Recommendations API Error:', error);
    res.status(500).json({
      error: 'Failed to get recommendations'
    });
  }
});

// Inventory insights endpoint
app.get('/api/inventory/insights', async (req, res) => {
  try {
    const insights = await inventoryAgent.getInventoryInsights();
    
    res.json({
      insights,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Inventory Insights API Error:', error);
    res.status(500).json({
      error: 'Failed to get inventory insights'
    });
  }
});

// Customer analytics endpoint
app.get('/api/analytics/customer/:userId?', async (req, res) => {
  try {
    const { userId } = req.params;
    const analytics = await customerInsights.getCustomerAnalytics(userId);
    
    res.json({
      analytics,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Customer Analytics API Error:', error);
    res.status(500).json({
      error: 'Failed to get customer analytics'
    });
  }
});

// MCP protocol endpoint
app.post('/api/mcp/:action', async (req, res) => {
  try {
    const { action } = req.params;
    const result = await mcpServer.handleAction(action, req.body);
    
    res.json({
      result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('MCP API Error:', error);
    res.status(500).json({
      error: 'MCP action failed'
    });
  }
});

// Agent-to-Agent communication endpoint
app.post('/api/a2a/orchestrate', async (req, res) => {
  try {
    const { workflow, parameters } = req.body;
    
    // Orchestrate multi-agent workflow
    const result = await orchestrateAgents(workflow, parameters);
    
    res.json({
      result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('A2A Orchestration Error:', error);
    res.status(500).json({
      error: 'Agent orchestration failed'
    });
  }
});

// Multi-agent orchestration function
async function orchestrateAgents(workflow, parameters) {
  switch (workflow) {
    case 'personalized_shopping':
      // 1. Get customer insights
      const customerData = await customerInsights.getCustomerAnalytics(parameters.userId);
      
      // 2. Check inventory availability
      const inventory = await inventoryAgent.getInventoryInsights();
      
      // 3. Generate personalized recommendations
      const recommendations = await shoppingAssistant.getRecommendations({
        userId: parameters.userId,
        customerData,
        inventory
      });
      
      return {
        workflow: 'personalized_shopping',
        customerData,
        inventory,
        recommendations
      };

    case 'inventory_optimization':
      // 1. Analyze current inventory
      const currentInventory = await inventoryAgent.getInventoryInsights();
      
      // 2. Get customer demand patterns
      const demandPatterns = await customerInsights.getDemandPatterns();
      
      // 3. Generate optimization recommendations
      const optimization = await inventoryAgent.optimizeInventory(currentInventory, demandPatterns);
      
      return {
        workflow: 'inventory_optimization',
        currentInventory,
        demandPatterns,
        optimization
      };

    default:
      throw new Error(`Unknown workflow: ${workflow}`);
  }
}

// Serve main application
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Index.html'));
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Unhandled Error:', error);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong'
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 GKE AI Boutique Server running on port ${PORT}`);
  console.log(`🤖 AI Agents: Shopping Assistant, Inventory Agent, Customer Insights`);
  console.log(`🔗 MCP Server: Active`);
  console.log(`☸️  Ready for deployment on Google Kubernetes Engine`);
});

module.exports = app;
