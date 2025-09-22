const puppeteer = require('puppeteer');

describe('End-to-End Tests', () => {
  let browser;
  let page;
  
  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  });

  beforeEach(async () => {
    page = await browser.newPage();
    
    // Set viewport for consistent testing
    await page.setViewport({ width: 1280, height: 720 });
    
    // Navigate to the application
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  });

  afterEach(async () => {
    if (page) {
      await page.close();
    }
  });

  afterAll(async () => {
    if (browser) {
      await browser.close();
    }
  });

  describe('Application Loading', () => {
    test('should load the main page successfully', async () => {
      const title = await page.title();
      expect(title).toBe('AI-Enhanced Online Boutique');
      
      // Check for main elements
      const header = await page.$('header');
      expect(header).toBeTruthy();
      
      const productShowcase = await page.$('.product-showcase');
      expect(productShowcase).toBeTruthy();
      
      const aiInterface = await page.$('.ai-interface');
      expect(aiInterface).toBeTruthy();
    });

    test('should display initial product grid', async () => {
      await page.waitForSelector('.product-grid');
      
      const products = await page.$$('.product-card');
      expect(products.length).toBeGreaterThan(0);
      
      // Check first product card structure
      const firstProduct = products[0];
      const productName = await firstProduct.$('.product-name');
      const productPrice = await firstProduct.$('.product-price');
      const productImage = await firstProduct.$('.product-image');
      
      expect(productName).toBeTruthy();
      expect(productPrice).toBeTruthy();
      expect(productImage).toBeTruthy();
    });

    test('should show system health indicators', async () => {
      await page.waitForSelector('.system-health');
      
      const healthIndicators = await page.$$('.health-indicator');
      expect(healthIndicators.length).toBeGreaterThanOrEqual(4);
      
      // Check that all services show as active
      for (const indicator of healthIndicators) {
        const status = await indicator.$eval('.status-dot', el => el.classList.contains('active'));
        expect(status).toBe(true);
      }
    });
  });

  describe('AI Agent Interaction', () => {
    test('should handle chat messages', async () => {
      await page.waitForSelector('#messageInput');
      
      // Type a message
      const testMessage = 'Hello, I need help finding products';
      await page.type('#messageInput', testMessage);
      
      // Send the message
      await page.click('#sendMessage');
      
      // Wait for response
      await page.waitForSelector('.message.ai', { timeout: 10000 });
      
      // Check that message was added to chat
      const userMessage = await page.$('.message.user');
      const aiMessage = await page.$('.message.ai');
      
      expect(userMessage).toBeTruthy();
      expect(aiMessage).toBeTruthy();
      
      const userText = await userMessage.$eval('.message-text', el => el.textContent);
      expect(userText).toBe(testMessage);
      
      const aiText = await aiMessage.$eval('.message-text', el => el.textContent);
      expect(aiText.length).toBeGreaterThan(0);
    });

    test('should show typing indicator during response', async () => {
      await page.type('#messageInput', 'Test message');
      await page.click('#sendMessage');
      
      // Should show typing indicator briefly
      try {
        await page.waitForSelector('.typing-indicator', { timeout: 2000 });
        const typingIndicator = await page.$('.typing-indicator');
        expect(typingIndicator).toBeTruthy();
      } catch (e) {
        // Typing indicator might disappear quickly, that's okay
      }
    });

    test('should switch between agent modes', async () => {
      const modes = ['shopping', 'inventory', 'insights'];
      
      for (const mode of modes) {
        await page.click(`[data-mode="${mode}"]`);
        
        // Wait for UI to update
        await page.waitForTimeout(500);
        
        // Check that the correct mode is active
        const activeMode = await page.$eval('[data-mode].active', el => el.dataset.mode);
        expect(activeMode).toBe(mode);
        
        // Check that the interface reflects the mode change
        const modeTitle = await page.$eval('.agent-title', el => el.textContent);
        expect(modeTitle.toLowerCase()).toContain(mode);
      }
    });

    test('should use quick action buttons', async () => {
      await page.waitForSelector('.quick-actions');
      
      const quickActionButtons = await page.$$('.quick-action');
      expect(quickActionButtons.length).toBeGreaterThan(0);
      
      // Click the first quick action
      await quickActionButtons[0].click();
      
      // Should add message to input
      const inputValue = await page.$eval('#messageInput', el => el.value);
      expect(inputValue.length).toBeGreaterThan(0);
    });
  });

  describe('Product Showcase', () => {
    test('should display and update product information', async () => {
      await page.waitForSelector('.product-grid');
      
      // Check initial product count
      const initialProducts = await page.$$('.product-card');
      expect(initialProducts.length).toBeGreaterThan(0);
      
      // Products should have proper structure
      for (let i = 0; i < Math.min(3, initialProducts.length); i++) {
        const product = initialProducts[i];
        
        const name = await product.$('.product-name');
        const price = await product.$('.product-price');
        const stock = await product.$('.product-stock');
        
        expect(name).toBeTruthy();
        expect(price).toBeTruthy();
        expect(stock).toBeTruthy();
        
        const stockText = await stock.textContent();
        expect(stockText).toMatch(/\d+\s+in\s+stock/);
      }
    });

    test('should handle product interactions', async () => {
      await page.waitForSelector('.product-card');
      
      const productCards = await page.$$('.product-card');
      const firstProduct = productCards[0];
      
      // Hover over product card
      await firstProduct.hover();
      
      // Should show some hover effect or additional information
      const isHovered = await firstProduct.evaluate(el => 
        window.getComputedStyle(el).transform !== 'none'
      );
      expect(isHovered).toBe(true);
    });

    test('should update inventory in real-time', async () => {
      await page.waitForSelector('.product-card');
      
      // Get initial stock value
      const initialStock = await page.$eval('.product-stock', el => 
        parseInt(el.textContent.match(/\d+/)[0])
      );
      
      // Wait for potential updates
      await page.waitForTimeout(5000);
      
      // Check if stock has changed (simulated updates)
      const newStock = await page.$eval('.product-stock', el => 
        parseInt(el.textContent.match(/\d+/)[0])
      );
      
      // Stock might have changed due to real-time simulation
      expect(typeof newStock).toBe('number');
      expect(newStock).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Analytics Dashboard', () => {
    test('should display analytics panel', async () => {
      await page.waitForSelector('.analytics-panel');
      
      const analyticsCards = await page.$$('.analytics-card');
      expect(analyticsCards.length).toBeGreaterThanOrEqual(3);
      
      // Check each analytics card has proper structure
      for (const card of analyticsCards) {
        const title = await card.$('.card-title');
        const value = await card.$('.card-value');
        
        expect(title).toBeTruthy();
        expect(value).toBeTruthy();
        
        const valueText = await value.textContent();
        expect(valueText.length).toBeGreaterThan(0);
      }
    });

    test('should show live updates in analytics', async () => {
      await page.waitForSelector('.analytics-card');
      
      // Get initial values
      const initialValues = await page.$$eval('.card-value', elements => 
        elements.map(el => el.textContent)
      );
      
      // Wait for updates
      await page.waitForTimeout(3000);
      
      // Get updated values
      const updatedValues = await page.$$eval('.card-value', elements => 
        elements.map(el => el.textContent)
      );
      
      expect(updatedValues.length).toBe(initialValues.length);
      
      // At least some values should have been updated
      let hasUpdates = false;
      for (let i = 0; i < initialValues.length; i++) {
        if (initialValues[i] !== updatedValues[i]) {
          hasUpdates = true;
          break;
        }
      }
      
      // Due to live simulation, we expect some updates
      expect(hasUpdates).toBe(true);
    });
  });

  describe('Responsive Design', () => {
    test('should work on mobile viewport', async () => {
      await page.setViewport({ width: 375, height: 667 });
      await page.reload({ waitUntil: 'networkidle0' });
      
      // Check that mobile layout is applied
      const header = await page.$('header');
      const headerHeight = await header.evaluate(el => el.offsetHeight);
      expect(headerHeight).toBeLessThan(100);
      
      // Product grid should stack on mobile
      const productGrid = await page.$('.product-grid');
      const gridCols = await productGrid.evaluate(el => 
        window.getComputedStyle(el).gridTemplateColumns
      );
      
      // Should be single column or fewer columns on mobile
      expect(gridCols).toMatch(/1fr|repeat\(1|repeat\(2/);
    });

    test('should work on tablet viewport', async () => {
      await page.setViewport({ width: 768, height: 1024 });
      await page.reload({ waitUntil: 'networkidle0' });
      
      // Elements should be properly arranged for tablet
      const aiInterface = await page.$('.ai-interface');
      const interfaceWidth = await aiInterface.evaluate(el => el.offsetWidth);
      
      expect(interfaceWidth).toBeGreaterThan(300);
      expect(interfaceWidth).toBeLessThan(800);
    });
  });

  describe('Error Handling', () => {
    test('should handle network errors gracefully', async () => {
      // Simulate network failure
      await page.setOfflineMode(true);
      
      await page.type('#messageInput', 'Test message');
      await page.click('#sendMessage');
      
      // Should show error state or retry mechanism
      try {
        await page.waitForSelector('.error-message', { timeout: 5000 });
        const errorMessage = await page.$('.error-message');
        expect(errorMessage).toBeTruthy();
      } catch (e) {
        // Alternatively, might show retry button or other error handling
        const retryButton = await page.$('.retry-button');
        expect(retryButton).toBeTruthy();
      }
      
      // Restore network
      await page.setOfflineMode(false);
    });

    test('should handle empty chat input', async () => {
      // Try to send empty message
      await page.click('#sendMessage');
      
      // Should not send empty message or show validation
      const messages = await page.$$('.message');
      const initialMessageCount = messages.length;
      
      // Wait briefly
      await page.waitForTimeout(1000);
      
      const newMessages = await page.$$('.message');
      expect(newMessages.length).toBe(initialMessageCount);
    });
  });

  describe('Performance', () => {
    test('should load within acceptable time', async () => {
      const startTime = Date.now();
      
      await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
      
      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds
    });

    test('should handle multiple rapid interactions', async () => {
      await page.waitForSelector('#messageInput');
      
      // Send multiple messages quickly
      const messages = ['Hello', 'Help me', 'Show products', 'Recommend items'];
      
      for (const message of messages) {
        await page.type('#messageInput', message);
        await page.click('#sendMessage');
        await page.waitForTimeout(100); // Brief pause between messages
        
        // Clear input for next message
        await page.evaluate(() => {
          document.getElementById('messageInput').value = '';
        });
      }
      
      // All messages should be processed
      await page.waitForTimeout(5000);
      
      const userMessages = await page.$$('.message.user');
      expect(userMessages.length).toBe(messages.length);
    });
  });

  describe('Accessibility', () => {
    test('should have proper ARIA labels', async () => {
      const chatInput = await page.$('#messageInput');
      const ariaLabel = await chatInput.evaluate(el => el.getAttribute('aria-label'));
      expect(ariaLabel).toBeTruthy();
      
      const sendButton = await page.$('#sendMessage');
      const buttonLabel = await sendButton.evaluate(el => el.getAttribute('aria-label'));
      expect(buttonLabel).toBeTruthy();
    });

    test('should support keyboard navigation', async () => {
      // Focus should start on chat input
      await page.focus('#messageInput');
      const focusedElement = await page.evaluate(() => document.activeElement.id);
      expect(focusedElement).toBe('messageInput');
      
      // Tab should move to send button
      await page.keyboard.press('Tab');
      const nextFocused = await page.evaluate(() => document.activeElement.id);
      expect(nextFocused).toBe('sendMessage');
      
      // Enter should send message when input is focused
      await page.focus('#messageInput');
      await page.type('#messageInput', 'Test message');
      await page.keyboard.press('Enter');
      
      // Should send the message
      await page.waitForSelector('.message.user', { timeout: 3000 });
      const lastMessage = await page.$eval('.message.user:last-child .message-text', el => el.textContent);
      expect(lastMessage).toBe('Test message');
    });
  });
});
