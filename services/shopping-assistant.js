const { GoogleGenerativeAI } = require('@google-ai/generativelanguage');
const axios = require('axios');

class ShoppingAssistant {
  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY || 'demo-key';
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    // Mock product catalog for demo
    this.productCatalog = {
      't-shirt': {
        id: 'ts001',
        name: 'Vintage T-Shirt',
        price: 25.00,
        description: 'A classic tee with a timeless design',
        category: 'clothing',
        inStock: true,
        rating: 4.5,
        tags: ['vintage', 'casual', 'cotton']
      },
      'hoodie': {
        id: 'hd001',
        name: 'Cozy Hoodie',
        price: 45.00,
        description: 'The perfect hoodie for a relaxed evening',
        category: 'clothing',
        inStock: true,
        rating: 4.8,
        tags: ['cozy', 'warm', 'casual']
      },
      'jeans': {
        id: 'jn001',
        name: 'Slim Fit Jeans',
        price: 60.00,
        description: 'Comfortable and stylish denim',
        category: 'clothing',
        inStock: true,
        rating: 4.3,
        tags: ['denim', 'slim-fit', 'versatile']
      },
      'sneakers': {
        id: 'sn001',
        name: 'Urban Sneakers',
        price: 80.00,
        description: 'Comfortable sneakers for everyday wear',
        category: 'footwear',
        inStock: false,
        rating: 4.6,
        tags: ['urban', 'comfortable', 'sporty']
      }
    };

    this.sessionContext = new Map();
  }

  async processMessage(message, sessionId) {
    try {
      // Get or create session context
      let context = this.sessionContext.get(sessionId) || {
        conversationHistory: [],
        userPreferences: {},
        currentIntent: null
      };

      // Analyze message intent
      const intent = this.analyzeIntent(message);
      context.currentIntent = intent;

      // Add to conversation history
      context.conversationHistory.push({
        type: 'user',
        message,
        timestamp: new Date().toISOString(),
        intent
      });

      let response;
      let metadata = {};

      switch (intent.type) {
        case 'product_search':
          response = await this.handleProductSearch(intent.entities, context);
          metadata.products = response.products;
          break;
        
        case 'recommendation_request':
          response = await this.handleRecommendationRequest(intent.entities, context);
          metadata.recommendations = response.recommendations;
          break;
        
        case 'price_inquiry':
          response = await this.handlePriceInquiry(intent.entities, context);
          metadata.priceInfo = response.priceInfo;
          break;
        
        case 'availability_check':
          response = await this.handleAvailabilityCheck(intent.entities, context);
          metadata.availability = response.availability;
          break;
        
        case 'general_inquiry':
        default:
          response = await this.handleGeneralInquiry(message, context);
          break;
      }

      // Add AI response to conversation history
      context.conversationHistory.push({
        type: 'assistant',
        message: response.message,
        timestamp: new Date().toISOString(),
        metadata
      });

      // Update session context
      this.sessionContext.set(sessionId, context);

      return {
        message: response.message,
        metadata: {
          intent: intent.type,
          ...metadata,
          sessionId
        }
      };

    } catch (error) {
      console.error('Shopping Assistant Error:', error);
      return {
        message: "I'm sorry, I encountered an issue. Could you please try again?",
        metadata: { error: true, sessionId }
      };
    }
  }

  analyzeIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    // Product search patterns
    if (lowerMessage.match(/(show|find|search|looking for|want to buy)/)) {
      return {
        type: 'product_search',
        entities: this.extractProductEntities(message)
      };
    }
    
    // Recommendation patterns
    if (lowerMessage.match(/(recommend|suggest|what should|best|popular)/)) {
      return {
        type: 'recommendation_request',
        entities: this.extractPreferenceEntities(message)
      };
    }
    
    // Price inquiry patterns
    if (lowerMessage.match(/(price|cost|how much|expensive|cheap|budget)/)) {
      return {
        type: 'price_inquiry',
        entities: this.extractProductEntities(message)
      };
    }
    
    // Availability patterns
    if (lowerMessage.match(/(available|in stock|out of stock|inventory)/)) {
      return {
        type: 'availability_check',
        entities: this.extractProductEntities(message)
      };
    }
    
    return {
      type: 'general_inquiry',
      entities: []
    };
  }

  extractProductEntities(message) {
    const entities = [];
    const lowerMessage = message.toLowerCase();
    
    // Extract product names
    Object.keys(this.productCatalog).forEach(key => {
      const product = this.productCatalog[key];
      if (lowerMessage.includes(key) || 
          lowerMessage.includes(product.name.toLowerCase())) {
        entities.push({
          type: 'product',
          value: key,
          product: product
        });
      }
    });
    
    // Extract categories
    const categories = ['clothing', 'footwear', 'accessories'];
    categories.forEach(category => {
      if (lowerMessage.includes(category)) {
        entities.push({
          type: 'category',
          value: category
        });
      }
    });
    
    return entities;
  }

  extractPreferenceEntities(message) {
    const entities = [];
    const lowerMessage = message.toLowerCase();
    
    // Extract price preferences
    if (lowerMessage.match(/(cheap|affordable|budget|under)/)) {
      entities.push({ type: 'price_preference', value: 'budget' });
    } else if (lowerMessage.match(/(expensive|premium|high-end)/)) {
      entities.push({ type: 'price_preference', value: 'premium' });
    }
    
    // Extract style preferences
    const styles = ['casual', 'formal', 'sporty', 'vintage', 'modern'];
    styles.forEach(style => {
      if (lowerMessage.includes(style)) {
        entities.push({ type: 'style_preference', value: style });
      }
    });
    
    return entities;
  }

  async handleProductSearch(entities, context) {
    let products = [];
    
    if (entities.length === 0) {
      // Show all products
      products = Object.values(this.productCatalog);
    } else {
      // Filter products based on entities
      entities.forEach(entity => {
        if (entity.type === 'product') {
          products.push(entity.product);
        } else if (entity.type === 'category') {
          const categoryProducts = Object.values(this.productCatalog)
            .filter(p => p.category === entity.value);
          products.push(...categoryProducts);
        }
      });
    }
    
    // Remove duplicates
    products = products.filter((product, index, self) => 
      index === self.findIndex(p => p.id === product.id)
    );

    let message;
    if (products.length === 0) {
      message = "I couldn't find any products matching your search. Could you try different keywords?";
    } else if (products.length === 1) {
      const product = products[0];
      message = `I found the ${product.name}! It's ${product.description} and costs $${product.price.toFixed(2)}. ${product.inStock ? 'It\'s currently in stock.' : 'Unfortunately, it\'s currently out of stock.'}`;
    } else {
      const productList = products.map(p => `${p.name} ($${p.price.toFixed(2)})`).join(', ');
      message = `I found ${products.length} products for you: ${productList}. Which one would you like to know more about?`;
    }

    return { message, products };
  }

  async handleRecommendationRequest(entities, context) {
    let recommendations = Object.values(this.productCatalog);
    
    // Filter based on preferences
    entities.forEach(entity => {
      if (entity.type === 'price_preference') {
        if (entity.value === 'budget') {
          recommendations = recommendations.filter(p => p.price < 40);
        } else if (entity.value === 'premium') {
          recommendations = recommendations.filter(p => p.price > 60);
        }
      } else if (entity.type === 'style_preference') {
        recommendations = recommendations.filter(p => 
          p.tags.some(tag => tag.includes(entity.value))
        );
      }
    });

    // Sort by rating and availability
    recommendations.sort((a, b) => {
      if (a.inStock && !b.inStock) return -1;
      if (!a.inStock && b.inStock) return 1;
      return b.rating - a.rating;
    });

    // Limit to top 3
    recommendations = recommendations.slice(0, 3);

    let message;
    if (recommendations.length === 0) {
      message = "I couldn't find products matching your preferences. Would you like to see our full catalog?";
    } else {
      const recList = recommendations.map(p => 
        `${p.name} ($${p.price.toFixed(2)}, rated ${p.rating}/5)`
      ).join(', ');
      message = `Based on your preferences, I recommend: ${recList}. These are highly rated and match what you're looking for!`;
    }

    return { message, recommendations };
  }

  async handlePriceInquiry(entities, context) {
    let priceInfo = [];
    
    if (entities.length === 0) {
      // Show price range
      const prices = Object.values(this.productCatalog).map(p => p.price);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      
      priceInfo = { range: { min: minPrice, max: maxPrice } };
      return {
        message: `Our products range from $${minPrice.toFixed(2)} to $${maxPrice.toFixed(2)}. What specific item are you interested in?`,
        priceInfo
      };
    }

    entities.forEach(entity => {
      if (entity.type === 'product') {
        priceInfo.push({
          product: entity.product.name,
          price: entity.product.price
        });
      }
    });

    const priceList = priceInfo.map(p => `${p.product}: $${p.price.toFixed(2)}`).join(', ');
    const message = `Here are the prices: ${priceList}.`;

    return { message, priceInfo };
  }

  async handleAvailabilityCheck(entities, context) {
    let availability = [];
    
    if (entities.length === 0) {
      // Show general availability
      const inStock = Object.values(this.productCatalog).filter(p => p.inStock).length;
      const total = Object.values(this.productCatalog).length;
      
      return {
        message: `We currently have ${inStock} out of ${total} products in stock. Which specific item would you like to check?`,
        availability: { inStock, total }
      };
    }

    entities.forEach(entity => {
      if (entity.type === 'product') {
        availability.push({
          product: entity.product.name,
          inStock: entity.product.inStock
        });
      }
    });

    const availabilityList = availability.map(a => 
      `${a.product}: ${a.inStock ? 'In Stock' : 'Out of Stock'}`
    ).join(', ');
    
    const message = `Availability status: ${availabilityList}.`;

    return { message, availability };
  }

  async handleGeneralInquiry(message, context) {
    // Use Gemini for general responses when API key is available
    if (this.apiKey !== 'demo-key') {
      try {
        const prompt = `You are a helpful shopping assistant for an online boutique. 
        The user said: "${message}"
        
        Available products: ${JSON.stringify(this.productCatalog, null, 2)}
        
        Provide a helpful, friendly response about shopping or our products. Keep it concise and engaging.`;

        const result = await this.model.generateContent(prompt);
        const response = await result.response;
        return { message: response.text() };
      } catch (error) {
        console.warn('Gemini API call failed, using fallback response');
      }
    }

    // Fallback responses for demo
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon'];
    const lowerMessage = message.toLowerCase();
    
    if (greetings.some(greeting => lowerMessage.includes(greeting))) {
      return {
        message: "Hello! Welcome to our AI-powered boutique! I'm here to help you find the perfect products. You can ask me about our items, get recommendations, check prices, or see what's in stock. How can I assist you today?"
      };
    }
    
    if (lowerMessage.includes('help')) {
      return {
        message: "I can help you with: 🔍 Finding products, 💡 Getting recommendations, 💰 Checking prices, 📦 Inventory status, and 🛒 General shopping advice. What would you like to know?"
      };
    }
    
    return {
      message: "I'm here to help with your shopping! You can ask me about products, prices, availability, or get personalized recommendations. What would you like to know?"
    };
  }

  async getRecommendations({ userId, category, priceRange, limit = 5, customerData, inventory }) {
    let products = Object.values(this.productCatalog);
    
    // Filter by category if specified
    if (category) {
      products = products.filter(p => p.category === category);
    }
    
    // Filter by price range if specified
    if (priceRange) {
      const [min, max] = priceRange.split('-').map(Number);
      products = products.filter(p => p.price >= min && p.price <= max);
    }
    
    // Consider customer data if provided
    if (customerData && customerData.preferences) {
      // Apply personalization logic based on customer history
      products = products.map(p => ({
        ...p,
        relevanceScore: this.calculateRelevanceScore(p, customerData.preferences)
      }));
      
      products.sort((a, b) => b.relevanceScore - a.relevanceScore);
    } else {
      // Default sorting by rating and availability
      products.sort((a, b) => {
        if (a.inStock && !b.inStock) return -1;
        if (!a.inStock && b.inStock) return 1;
        return b.rating - a.rating;
      });
    }
    
    return products.slice(0, limit);
  }

  calculateRelevanceScore(product, preferences) {
    let score = product.rating;
    
    // Boost score based on user preferences
    if (preferences.categories && preferences.categories.includes(product.category)) {
      score += 1;
    }
    
    if (preferences.priceRange) {
      const [min, max] = preferences.priceRange;
      if (product.price >= min && product.price <= max) {
        score += 0.5;
      }
    }
    
    if (preferences.styles) {
      const matchingStyles = product.tags.filter(tag => 
        preferences.styles.some(style => tag.includes(style))
      );
      score += matchingStyles.length * 0.3;
    }
    
    // Boost in-stock items
    if (product.inStock) {
      score += 0.5;
    }
    
    return score;
  }
}

module.exports = ShoppingAssistant;
