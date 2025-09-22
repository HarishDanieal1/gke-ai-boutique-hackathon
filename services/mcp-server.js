const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

class MCPServer {
  constructor() {
    this.connections = new Map();
    this.messageHandlers = new Map();
    this.resources = new Map();
    
    this.initializeHandlers();
    this.initializeResources();
  }

  initializeHandlers() {
    // Register MCP protocol handlers
    this.messageHandlers.set('initialize', this.handleInitialize.bind(this));
    this.messageHandlers.set('resources/list', this.handleResourcesList.bind(this));
    this.messageHandlers.set('resources/read', this.handleResourceRead.bind(this));
    this.messageHandlers.set('tools/list', this.handleToolsList.bind(this));
    this.messageHandlers.set('tools/call', this.handleToolCall.bind(this));
    this.messageHandlers.set('prompts/list', this.handlePromptsList.bind(this));
    this.messageHandlers.set('prompts/get', this.handlePromptGet.bind(this));
  }

  initializeResources() {
    // Initialize available resources for the Online Boutique
    this.resources.set('products', {
      uri: 'boutique://products',
      name: 'Product Catalog',
      description: 'Complete product catalog with inventory data',
      mimeType: 'application/json'
    });

    this.resources.set('customers', {
      uri: 'boutique://customers',
      name: 'Customer Database',
      description: 'Customer profiles and behavior data',
      mimeType: 'application/json'
    });

    this.resources.set('orders', {
      uri: 'boutique://orders',
      name: 'Order Management',
      description: 'Order history and transaction data',
      mimeType: 'application/json'
    });

    this.resources.set('inventory', {
      uri: 'boutique://inventory',
      name: 'Inventory System',
      description: 'Real-time inventory levels and analytics',
      mimeType: 'application/json'
    });

    this.resources.set('analytics', {
      uri: 'boutique://analytics',
      name: 'Business Analytics',
      description: 'Sales metrics and business intelligence',
      mimeType: 'application/json'
    });
  }

  async handleAction(action, data) {
    try {
      const handler = this.messageHandlers.get(action);
      if (!handler) {
        throw new Error(`Unknown action: ${action}`);
      }

      return await handler(data);
    } catch (error) {
      console.error(`MCP Action Error [${action}]:`, error);
      throw error;
    }
  }

  async handleInitialize(data) {
    const { protocolVersion, capabilities, clientInfo } = data;
    
    return {
      protocolVersion: '2024-11-05',
      capabilities: {
        logging: {},
        resources: {
          subscribe: true,
          listChanged: true
        },
        tools: {
          listChanged: true
        },
        prompts: {
          listChanged: false
        }
      },
      serverInfo: {
        name: 'boutique-mcp-server',
        version: '1.0.0',
        description: 'MCP Server for AI-Enhanced Online Boutique'
      },
      instructions: 'Connected to Boutique MCP Server. Available resources: products, customers, orders, inventory, analytics.'
    };
  }

  async handleResourcesList(data) {
    const resourceList = Array.from(this.resources.values());
    
    return {
      resources: resourceList
    };
  }

  async handleResourceRead(data) {
    const { uri } = data;
    const resourceId = uri.split('://')[1];
    
    switch (resourceId) {
      case 'products':
        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(await this.getProductData(), null, 2)
          }]
        };
        
      case 'customers':
        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(await this.getCustomerData(), null, 2)
          }]
        };
        
      case 'orders':
        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(await this.getOrderData(), null, 2)
          }]
        };
        
      case 'inventory':
        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(await this.getInventoryData(), null, 2)
          }]
        };
        
      case 'analytics':
        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(await this.getAnalyticsData(), null, 2)
          }]
        };
        
      default:
        throw new Error(`Resource not found: ${uri}`);
    }
  }

  async handleToolsList(data) {
    return {
      tools: [
        {
          name: 'search_products',
          description: 'Search for products in the catalog',
          inputSchema: {
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'Search query for products'
              },
              category: {
                type: 'string',
                description: 'Product category filter'
              },
              priceRange: {
                type: 'object',
                properties: {
                  min: { type: 'number' },
                  max: { type: 'number' }
                }
              }
            },
            required: ['query']
          }
        },
        {
          name: 'get_customer_profile',
          description: 'Retrieve customer profile and behavior data',
          inputSchema: {
            type: 'object',
            properties: {
              customerId: {
                type: 'string',
                description: 'Customer identifier'
              }
            },
            required: ['customerId']
          }
        },
        {
          name: 'check_inventory',
          description: 'Check inventory levels for products',
          inputSchema: {
            type: 'object',
            properties: {
              productIds: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of product IDs to check'
              }
            },
            required: ['productIds']
          }
        },
        {
          name: 'create_recommendation',
          description: 'Generate product recommendations',
          inputSchema: {
            type: 'object',
            properties: {
              customerId: {
                type: 'string',
                description: 'Customer ID for personalization'
              },
              context: {
                type: 'string',
                description: 'Recommendation context'
              },
              limit: {
                type: 'number',
                description: 'Maximum number of recommendations'
              }
            }
          }
        },
        {
          name: 'track_event',
          description: 'Track customer interaction events',
          inputSchema: {
            type: 'object',
            properties: {
              eventType: {
                type: 'string',
                description: 'Type of event (view, click, purchase, etc.)'
              },
              customerId: {
                type: 'string',
                description: 'Customer identifier'
              },
              productId: {
                type: 'string',
                description: 'Product identifier'
              },
              metadata: {
                type: 'object',
                description: 'Additional event metadata'
              }
            },
            required: ['eventType']
          }
        }
      ]
    };
  }

  async handleToolCall(data) {
    const { name, arguments: args } = data;
    
    switch (name) {
      case 'search_products':
        return await this.searchProducts(args);
        
      case 'get_customer_profile':
        return await this.getCustomerProfile(args);
        
      case 'check_inventory':
        return await this.checkInventory(args);
        
      case 'create_recommendation':
        return await this.createRecommendation(args);
        
      case 'track_event':
        return await this.trackEvent(args);
        
      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  }

  async handlePromptsList(data) {
    return {
      prompts: [
        {
          name: 'customer_service_response',
          description: 'Generate customer service responses',
          arguments: [
            {
              name: 'customer_query',
              description: 'The customer\'s question or concern',
              required: true
            },
            {
              name: 'customer_context',
              description: 'Customer profile and history context',
              required: false
            }
          ]
        },
        {
          name: 'product_description',
          description: 'Generate compelling product descriptions',
          arguments: [
            {
              name: 'product_data',
              description: 'Product specifications and features',
              required: true
            },
            {
              name: 'target_audience',
              description: 'Target customer segment',
              required: false
            }
          ]
        },
        {
          name: 'recommendation_explanation',
          description: 'Explain why products are recommended',
          arguments: [
            {
              name: 'recommended_products',
              description: 'List of recommended products',
              required: true
            },
            {
              name: 'customer_preferences',
              description: 'Customer preferences and history',
              required: true
            }
          ]
        }
      ]
    };
  }

  async handlePromptGet(data) {
    const { name, arguments: args } = data;
    
    switch (name) {
      case 'customer_service_response':
        return {
          description: 'Generate helpful customer service responses',
          messages: [
            {
              role: 'system',
              content: {
                type: 'text',
                text: `You are a helpful customer service agent for an online boutique. 
                       Customer Query: ${args.customer_query}
                       ${args.customer_context ? `Customer Context: ${args.customer_context}` : ''}
                       
                       Provide a helpful, professional, and personalized response.`
              }
            }
          ]
        };
        
      case 'product_description':
        return {
          description: 'Generate compelling product descriptions',
          messages: [
            {
              role: 'system',
              content: {
                type: 'text',
                text: `Create an engaging product description for:
                       ${args.product_data}
                       ${args.target_audience ? `Target Audience: ${args.target_audience}` : ''}
                       
                       Focus on benefits, features, and emotional appeal.`
              }
            }
          ]
        };
        
      case 'recommendation_explanation':
        return {
          description: 'Explain product recommendations',
          messages: [
            {
              role: 'system',
              content: {
                type: 'text',
                text: `Explain why these products are recommended:
                       Recommended Products: ${args.recommended_products}
                       Customer Preferences: ${args.customer_preferences}
                       
                       Provide clear, personalized reasoning for each recommendation.`
              }
            }
          ]
        };
        
      default:
        throw new Error(`Unknown prompt: ${name}`);
    }
  }

  // Tool implementation methods

  async searchProducts(args) {
    const { query, category, priceRange } = args;
    
    // Mock product search implementation
    const products = await this.getProductData();
    let results = products.filter(product => {
      const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase()) ||
                          product.description.toLowerCase().includes(query.toLowerCase());
      
      const matchesCategory = !category || product.category === category;
      
      const matchesPrice = !priceRange || 
                          (product.price >= priceRange.min && product.price <= priceRange.max);
      
      return matchesQuery && matchesCategory && matchesPrice;
    });

    return {
      content: [
        {
          type: 'text',
          text: `Found ${results.length} products matching "${query}":\n\n${
            results.map(p => `- ${p.name}: $${p.price} (${p.category})`).join('\n')
          }`
        }
      ]
    };
  }

  async getCustomerProfile(args) {
    const { customerId } = args;
    
    // Mock customer profile retrieval
    const customers = await this.getCustomerData();
    const customer = customers.find(c => c.id === customerId);
    
    if (!customer) {
      return {
        content: [
          {
            type: 'text',
            text: `Customer ${customerId} not found.`
          }
        ]
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: `Customer Profile for ${customerId}:
          Name: ${customer.name}
          Tier: ${customer.loyaltyTier}
          Total Orders: ${customer.totalOrders}
          Lifetime Value: $${customer.lifetimeValue}
          Preferred Categories: ${customer.preferredCategories.join(', ')}
          Last Order: ${customer.lastOrderDate}`
        }
      ]
    };
  }

  async checkInventory(args) {
    const { productIds } = args;
    
    const inventory = await this.getInventoryData();
    const results = productIds.map(id => {
      const item = inventory.find(i => i.productId === id);
      return {
        productId: id,
        inStock: item ? item.currentStock > 0 : false,
        quantity: item ? item.currentStock : 0,
        status: item ? (item.currentStock > 10 ? 'In Stock' : 
                       item.currentStock > 0 ? 'Low Stock' : 'Out of Stock') : 'Unknown'
      };
    });

    return {
      content: [
        {
          type: 'text',
          text: `Inventory Status:\n${
            results.map(r => `${r.productId}: ${r.status} (${r.quantity} units)`).join('\n')
          }`
        }
      ]
    };
  }

  async createRecommendation(args) {
    const { customerId, context, limit = 3 } = args;
    
    // Mock recommendation generation
    const products = await this.getProductData();
    const recommendations = products.slice(0, limit);

    return {
      content: [
        {
          type: 'text',
          text: `Recommendations${customerId ? ` for customer ${customerId}` : ''}:
          ${context ? `Context: ${context}\n` : ''}
          
          ${recommendations.map((p, i) => 
            `${i + 1}. ${p.name} - $${p.price}\n   ${p.description}`
          ).join('\n\n')}`
        }
      ]
    };
  }

  async trackEvent(args) {
    const { eventType, customerId, productId, metadata } = args;
    
    // Mock event tracking
    const eventId = uuidv4();
    const timestamp = new Date().toISOString();
    
    // In a real implementation, this would persist to a database
    console.log(`Event Tracked: ${eventType}`, {
      eventId,
      customerId,
      productId,
      timestamp,
      metadata
    });

    return {
      content: [
        {
          type: 'text',
          text: `Event tracked successfully:
          Event ID: ${eventId}
          Type: ${eventType}
          Customer: ${customerId || 'Anonymous'}
          Product: ${productId || 'N/A'}
          Timestamp: ${timestamp}`
        }
      ]
    };
  }

  // Data retrieval methods (mock implementations)

  async getProductData() {
    return [
      {
        id: 'ts001',
        name: 'Vintage T-Shirt',
        price: 25.00,
        category: 'clothing',
        description: 'A classic tee with a timeless design',
        inStock: true,
        rating: 4.5
      },
      {
        id: 'hd001',
        name: 'Cozy Hoodie',
        price: 45.00,
        category: 'clothing',
        description: 'The perfect hoodie for a relaxed evening',
        inStock: true,
        rating: 4.8
      },
      {
        id: 'jn001',
        name: 'Slim Fit Jeans',
        price: 60.00,
        category: 'clothing',
        description: 'Comfortable and stylish denim',
        inStock: true,
        rating: 4.3
      },
      {
        id: 'sn001',
        name: 'Urban Sneakers',
        price: 80.00,
        category: 'footwear',
        description: 'Comfortable sneakers for everyday wear',
        inStock: false,
        rating: 4.6
      }
    ];
  }

  async getCustomerData() {
    return [
      {
        id: 'cust_001',
        name: 'Alice Johnson',
        loyaltyTier: 'gold',
        totalOrders: 12,
        lifetimeValue: 680.50,
        preferredCategories: ['clothing', 'accessories'],
        lastOrderDate: '2024-01-18'
      },
      {
        id: 'cust_002',
        name: 'Bob Smith',
        loyaltyTier: 'bronze',
        totalOrders: 3,
        lifetimeValue: 125.00,
        preferredCategories: ['clothing'],
        lastOrderDate: '2024-01-05'
      },
      {
        id: 'cust_003',
        name: 'Carol Williams',
        loyaltyTier: 'platinum',
        totalOrders: 25,
        lifetimeValue: 1250.75,
        preferredCategories: ['clothing', 'footwear', 'accessories'],
        lastOrderDate: '2024-01-20'
      }
    ];
  }

  async getOrderData() {
    return [
      {
        orderId: 'order_001',
        customerId: 'cust_001',
        date: '2024-01-18',
        total: 85.00,
        status: 'completed',
        items: [
          { productId: 'ts001', quantity: 2, price: 25.00 },
          { productId: 'jn001', quantity: 1, price: 60.00 }
        ]
      },
      {
        orderId: 'order_002',
        customerId: 'cust_002',
        date: '2024-01-05',
        total: 45.00,
        status: 'shipped',
        items: [
          { productId: 'hd001', quantity: 1, price: 45.00 }
        ]
      }
    ];
  }

  async getInventoryData() {
    return [
      {
        productId: 'ts001',
        currentStock: 45,
        reservedStock: 3,
        reorderPoint: 15,
        status: 'in_stock'
      },
      {
        productId: 'hd001',
        currentStock: 25,
        reservedStock: 2,
        reorderPoint: 20,
        status: 'in_stock'
      },
      {
        productId: 'jn001',
        currentStock: 8,
        reservedStock: 1,
        reorderPoint: 12,
        status: 'low_stock'
      },
      {
        productId: 'sn001',
        currentStock: 0,
        reservedStock: 0,
        reorderPoint: 8,
        status: 'out_of_stock'
      }
    ];
  }

  async getAnalyticsData() {
    return {
      salesMetrics: {
        totalRevenue: 2056.25,
        totalOrders: 40,
        averageOrderValue: 51.41,
        conversionRate: 0.24
      },
      topProducts: [
        { productId: 'hd001', sales: 18, revenue: 810.00 },
        { productId: 'ts001', sales: 15, revenue: 375.00 },
        { productId: 'jn001', sales: 12, revenue: 720.00 }
      ],
      customerSegments: {
        new: 15,
        returning: 20,
        vip: 5
      },
      trends: {
        daily_sales: [120, 150, 180, 145, 190, 220, 165],
        weekly_growth: 0.12
      }
    };
  }

  // WebSocket server for real-time MCP communication
  startWebSocketServer(port = 8080) {
    const wss = new WebSocket.Server({ port });
    
    wss.on('connection', (ws) => {
      const connectionId = uuidv4();
      this.connections.set(connectionId, ws);
      
      console.log(`MCP Client connected: ${connectionId}`);
      
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data.toString());
          const response = await this.handleMCPMessage(message);
          ws.send(JSON.stringify(response));
        } catch (error) {
          console.error('MCP Message Error:', error);
          ws.send(JSON.stringify({
            error: {
              code: -1,
              message: error.message
            }
          }));
        }
      });
      
      ws.on('close', () => {
        this.connections.delete(connectionId);
        console.log(`MCP Client disconnected: ${connectionId}`);
      });
    });
    
    console.log(`MCP WebSocket Server running on port ${port}`);
    return wss;
  }

  async handleMCPMessage(message) {
    const { id, method, params } = message;
    
    try {
      const result = await this.handleAction(method, params);
      
      return {
        jsonrpc: '2.0',
        id,
        result
      };
    } catch (error) {
      return {
        jsonrpc: '2.0',
        id,
        error: {
          code: -1,
          message: error.message
        }
      };
    }
  }

  // Broadcast updates to all connected clients
  broadcastUpdate(resource, data) {
    const notification = {
      jsonrpc: '2.0',
      method: 'notifications/resources/updated',
      params: {
        uri: `boutique://${resource}`,
        data
      }
    };

    this.connections.forEach((ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(notification));
      }
    });
  }
}

module.exports = MCPServer;
