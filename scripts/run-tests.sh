#!/bin/bash

# Test Runner Script for AI-Enhanced Online Boutique
# Comprehensive testing with setup, execution, and reporting

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    log_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Default values
TEST_TYPE="all"
HEADLESS=true
COVERAGE=false
WATCH=false
CI_MODE=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --type)
            TEST_TYPE="$2"
            shift 2
            ;;
        --headed)
            HEADLESS=false
            shift
            ;;
        --coverage)
            COVERAGE=true
            shift
            ;;
        --watch)
            WATCH=true
            shift
            ;;
        --ci)
            CI_MODE=true
            shift
            ;;
        --help|-h)
            echo "AI-Enhanced Online Boutique Test Runner"
            echo ""
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --type TYPE      Test type: all, api, services, e2e (default: all)"
            echo "  --headed         Run E2E tests in headed mode (with browser UI)"
            echo "  --coverage       Generate coverage report"
            echo "  --watch          Run tests in watch mode"
            echo "  --ci             Run tests in CI mode"
            echo "  --help, -h       Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0                           # Run all tests"
            echo "  $0 --type api                # Run only API tests"
            echo "  $0 --type e2e --headed       # Run E2E tests with browser UI"
            echo "  $0 --coverage                # Run all tests with coverage"
            echo "  $0 --watch                   # Run tests in watch mode"
            echo "  $0 --ci                      # Run tests in CI mode"
            exit 0
            ;;
        *)
            log_error "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

log_info "Starting AI-Enhanced Online Boutique Test Suite"
echo "======================================================"

# Check Node.js version
NODE_VERSION=$(node --version)
log_info "Node.js version: $NODE_VERSION"

# Check if the main application is running
log_info "Checking if application is running..."
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    log_success "Application is running on port 3000"
    APP_WAS_RUNNING=true
else
    log_warning "Application not running, starting it..."
    APP_WAS_RUNNING=false
    
    # Start the application in background
    npm start > server.log 2>&1 &
    SERVER_PID=$!
    
    # Wait for server to start
    log_info "Waiting for server to start..."
    for i in {1..30}; do
        if curl -s http://localhost:3000/health > /dev/null 2>&1; then
            log_success "Server started successfully"
            break
        fi
        sleep 1
        if [ $i -eq 30 ]; then
            log_error "Server failed to start within 30 seconds"
            if [ ! -z "$SERVER_PID" ]; then
                kill $SERVER_PID 2>/dev/null || true
            fi
            exit 1
        fi
    done
fi

# Navigate to tests directory and install dependencies
log_info "Setting up test environment..."
cd tests

if [ ! -d "node_modules" ]; then
    log_info "Installing test dependencies..."
    npm install
else
    log_info "Test dependencies already installed"
fi

# Export environment variables for tests
export HEADLESS=$HEADLESS
export CI=$CI_MODE

# Function to run specific test type
run_tests() {
    local test_type=$1
    local options=$2
    
    case $test_type in
        "api")
            log_info "Running API tests..."
            npm run test:api $options
            ;;
        "services")
            log_info "Running service unit tests..."
            npm run test:services $options
            ;;
        "e2e")
            log_info "Running end-to-end tests..."
            if [ "$HEADLESS" = false ]; then
                npm run test:e2e:headed $options
            else
                npm run test:e2e $options
            fi
            ;;
        "all")
            log_info "Running all tests..."
            if [ "$COVERAGE" = true ]; then
                npm run test:coverage $options
            elif [ "$WATCH" = true ]; then
                npm run test:watch $options
            elif [ "$CI_MODE" = true ]; then
                npm run test:ci $options
            else
                npm test $options
            fi
            ;;
        *)
            log_error "Unknown test type: $test_type"
            exit 1
            ;;
    esac
}

# Build test options
TEST_OPTIONS=""
if [ "$CI_MODE" = true ]; then
    TEST_OPTIONS="--ci --watchAll=false"
fi

# Run the tests
log_info "Executing tests (type: $TEST_TYPE)..."
echo "======================================================"

if run_tests $TEST_TYPE "$TEST_OPTIONS"; then
    log_success "All tests passed!"
    TEST_EXIT_CODE=0
else
    log_error "Some tests failed!"
    TEST_EXIT_CODE=1
fi

# Generate coverage report if requested
if [ "$COVERAGE" = true ] && [ $TEST_EXIT_CODE -eq 0 ]; then
    log_info "Generating coverage report..."
    
    if [ -d "coverage" ]; then
        log_success "Coverage report generated in tests/coverage/"
        
        # Open coverage report if not in CI mode
        if [ "$CI_MODE" = false ] && command -v open > /dev/null 2>&1; then
            log_info "Opening coverage report in browser..."
            open coverage/lcov-report/index.html
        fi
    fi
fi

# Cleanup
cd ..

# Stop the server if we started it
if [ "$APP_WAS_RUNNING" = false ] && [ ! -z "$SERVER_PID" ]; then
    log_info "Stopping test server..."
    kill $SERVER_PID 2>/dev/null || true
    rm -f server.log
fi

# Print summary
echo ""
echo "======================================================"
if [ $TEST_EXIT_CODE -eq 0 ]; then
    log_success "Test suite completed successfully!"
    echo ""
    log_info "Summary:"
    echo "  - Test type: $TEST_TYPE"
    echo "  - Coverage: $([ "$COVERAGE" = true ] && echo "enabled" || echo "disabled")"
    echo "  - Mode: $([ "$CI_MODE" = true ] && echo "CI" || echo "development")"
    echo "  - E2E: $([ "$HEADLESS" = true ] && echo "headless" || echo "headed")"
else
    log_error "Test suite failed!"
    echo ""
    log_info "Troubleshooting tips:"
    echo "  - Check server logs for errors"
    echo "  - Ensure all dependencies are installed"
    echo "  - Verify application is accessible at http://localhost:3000"
    echo "  - Run tests individually to isolate issues"
fi

echo "======================================================"

exit $TEST_EXIT_CODE
