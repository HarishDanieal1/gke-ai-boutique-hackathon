# Testing Guide

## AI-Enhanced Online Boutique Test Suite

This comprehensive test suite ensures the reliability and functionality of our AI-powered microservice application for the GKE Hackathon.

## Test Architecture

### Test Types

1. **API Tests** (`tests/api.test.js`)
   - Health check endpoints
   - Chat API functionality
   - Recommendations API
   - Inventory insights API
   - Customer analytics API
   - MCP protocol endpoints
   - Agent-to-Agent orchestration
   - Error handling and validation

2. **Service Unit Tests** (`tests/services.test.js`)
   - Shopping Assistant service
   - Inventory Agent service
   - Customer Insights service
   - MCP Server implementation
   - Business logic validation
   - Data processing functions

3. **End-to-End Tests** (`tests/e2e.test.js`)
   - Full application workflow
   - Frontend interaction testing
   - Real-time features validation
   - Responsive design testing
   - Performance testing
   - Accessibility testing

## Running Tests

### Quick Start

```bash
# Run all tests
npm test

# Run specific test types
npm run test:api          # API tests only
npm run test:services     # Service unit tests only
npm run test:e2e          # End-to-end tests only

# Run with coverage
npm run test:coverage

# Run in watch mode (for development)
npm run test:watch

# Run in CI mode
npm run test:ci
```

### Using the Test Runner Script

```bash
# Run all tests
./scripts/run-tests.sh

# Run specific test type
./scripts/run-tests.sh --type api
./scripts/run-tests.sh --type services
./scripts/run-tests.sh --type e2e

# Run E2E tests with browser UI (headed mode)
./scripts/run-tests.sh --type e2e --headed

# Run tests with coverage report
./scripts/run-tests.sh --coverage

# Run tests in watch mode
./scripts/run-tests.sh --watch

# Run tests in CI mode
./scripts/run-tests.sh --ci
```

## Test Configuration

### Jest Configuration
- **Environment**: Node.js
- **Timeout**: 30 seconds
- **Coverage Threshold**: 80% for branches, functions, lines, and statements
- **Test Pattern**: `**/tests/**/*.test.js`

### Coverage Reports
- **Text**: Console output
- **LCOV**: Machine-readable format
- **HTML**: Interactive browser report (`tests/coverage/lcov-report/index.html`)

## Test Data and Mocks

### Mock Services
All external dependencies are mocked for reliable testing:
- Google Gemini AI API
- External HTTP requests
- WebSocket connections
- File system operations

### Test Utilities
Global test utilities available in all test files:
- `generateRandomString()` - Random string generation
- `generateSessionId()` - Test session IDs
- `generateCustomerId()` - Test customer IDs
- `wait(ms)` - Async wait utility
- `validateApiResponse()` - API response validation
- `validateChatResponse()` - Chat response validation
- And more...

## Test Scenarios

### API Testing Scenarios

#### Health Check
- Verify service availability
- Check service status indicators
- Validate response structure

#### Chat Functionality
- Message processing
- Intent recognition
- Session management
- Error handling
- Response validation

#### Recommendations
- Product recommendation generation
- Personalized recommendations
- Category filtering
- Limit handling

#### Analytics
- Customer behavior analysis
- Inventory insights
- Performance metrics
- Data aggregation

### E2E Testing Scenarios

#### User Workflows
- **Shopping Flow**: Browse → Chat → Recommend → Purchase Intent
- **Analytics Flow**: View Dashboard → Analyze Trends → Generate Insights
- **Multi-Agent Flow**: Switch Modes → Interact → Compare Results

#### Real-Time Features
- Live inventory updates
- Real-time chat responses
- Dynamic analytics updates
- System health monitoring

#### Responsive Design
- Mobile viewport testing
- Tablet viewport testing
- Desktop optimization
- Cross-browser compatibility

## Performance Testing

### Metrics Tracked
- **Page Load Time**: < 5 seconds
- **API Response Time**: < 1 second for most endpoints
- **Chat Response Time**: < 3 seconds
- **Concurrent Request Handling**: 10+ simultaneous requests

### Load Testing
- Multiple rapid chat interactions
- Concurrent API requests
- Real-time update stress testing
- Memory leak detection

## Accessibility Testing

### ARIA Compliance
- Proper ARIA labels
- Screen reader compatibility
- Keyboard navigation
- Focus management

### WCAG Guidelines
- Color contrast compliance
- Alternative text for images
- Semantic HTML structure
- Accessible form controls

## CI/CD Integration

### GitHub Actions Compatible
```yaml
- name: Run Tests
  run: ./scripts/run-tests.sh --ci --coverage
```

### Test Reports
- JUnit XML format for CI systems
- Coverage reports for code quality gates
- Performance metrics logging

## Troubleshooting

### Common Issues

#### Application Not Running
```bash
# Start the application
npm start

# Or use the test runner which auto-starts
./scripts/run-tests.sh
```

#### Port Conflicts
Tests use port 3001 to avoid conflicts with development server on port 3000.

#### E2E Test Failures
```bash
# Run in headed mode to debug
./scripts/run-tests.sh --type e2e --headed

# Check browser console for errors
# Verify application is accessible
```

#### Coverage Issues
```bash
# Check which files are not covered
npm run test:coverage

# Review coverage report
open tests/coverage/lcov-report/index.html
```

### Debug Mode

#### Enable Verbose Logging
```bash
DEBUG=true npm test
```

#### Run Individual Tests
```bash
cd tests
npx jest tests/api.test.js --verbose
npx jest tests/services.test.js --verbose
npx jest tests/e2e.test.js --verbose
```

## Test Development Guidelines

### Writing New Tests

#### API Tests
```javascript
describe('New API Endpoint', () => {
  test('should handle valid requests', async () => {
    const response = await request(app)
      .post('/api/new-endpoint')
      .send({ data: 'test' })
      .expect(200);

    global.testUtils.validateApiResponse(response.body);
    expect(response.body).toHaveProperty('result');
  });
});
```

#### Service Tests
```javascript
describe('New Service', () => {
  let service;

  beforeEach(() => {
    service = new NewService();
  });

  test('should process data correctly', () => {
    const result = service.processData(testData);
    expect(result).toBeDefined();
    expect(typeof result).toBe('object');
  });
});
```

#### E2E Tests
```javascript
test('should complete user workflow', async () => {
  await page.goto('http://localhost:3000');
  await page.waitForSelector('.main-interface');
  
  // Simulate user actions
  await page.click('.action-button');
  await page.waitForSelector('.result');
  
  // Verify results
  const result = await page.$('.result');
  expect(result).toBeTruthy();
});
```

### Best Practices

1. **Isolation**: Each test should be independent
2. **Cleanup**: Always clean up after tests
3. **Mocking**: Mock external dependencies
4. **Assertions**: Use meaningful assertions
5. **Documentation**: Comment complex test logic
6. **Performance**: Keep tests fast and focused

## Continuous Improvement

### Test Metrics Dashboard
Track test performance and reliability over time:
- Test execution time trends
- Flaky test identification
- Coverage progression
- Performance regression detection

### Regular Maintenance
- Update test data regularly
- Review and update mocks
- Optimize slow tests
- Add tests for new features

## Support

For questions about testing:
1. Check this documentation
2. Review existing test patterns
3. Use the troubleshooting guide
4. Run tests with verbose output for debugging

The test suite is designed to be comprehensive, reliable, and maintainable, ensuring our AI-enhanced application meets the highest quality standards for the GKE Hackathon.
