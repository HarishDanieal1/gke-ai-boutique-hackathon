#!/bin/bash

# Local Development Setup Script
# GKE AI-Enhanced Online Boutique

set -euo pipefail

echo "🚀 Setting up AI-Enhanced Online Boutique for local development"

# Check if required tools are installed
echo "🔍 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current version: $(node --version)"
    exit 1
fi

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Prerequisites check passed!"

# Install dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Copy environment file
echo "🔧 Setting up environment configuration..."
if [ ! -f .env ]; then
    cp env.example .env
    echo "📝 Created .env file from template. Please update with your actual values:"
    echo "   - GOOGLE_AI_API_KEY: Your Google AI API key"
    echo "   - GOOGLE_CLOUD_PROJECT: Your GCP project ID"
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs
mkdir -p data

# Build Docker images for local development
echo "🏗️  Building Docker images..."
docker-compose build

# Start services
echo "🚀 Starting services with Docker Compose..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Health check
echo "🏥 Performing health checks..."
HEALTH_CHECK_PASSED=true

services=("3000" "8080" "6379")
service_names=("Main Application" "MCP Server" "Redis")

for i in "${!services[@]}"; do
    port=${services[$i]}
    name=${service_names[$i]}
    
    if [ "$port" == "6379" ]; then
        # Redis health check
        if docker-compose exec -T redis redis-cli ping | grep -q "PONG"; then
            echo "✅ $name is healthy"
        else
            echo "❌ $name health check failed"
            HEALTH_CHECK_PASSED=false
        fi
    else
        # HTTP health check
        if curl -f -s "http://localhost:$port/health" > /dev/null; then
            echo "✅ $name is healthy"
        else
            echo "❌ $name health check failed"
            HEALTH_CHECK_PASSED=false
        fi
    fi
done

if [ "$HEALTH_CHECK_PASSED" = true ]; then
    echo ""
    echo "🎉 Local development environment is ready!"
    echo ""
    echo "🌍 Access points:"
    echo "   Main Application: http://localhost:3000"
    echo "   MCP Server: http://localhost:8080"
    echo "   Redis: localhost:6379"
    echo ""
    echo "📊 Service Status:"
    docker-compose ps
    echo ""
    echo "📝 Useful commands:"
    echo "   View logs: docker-compose logs -f"
    echo "   Stop services: docker-compose down"
    echo "   Restart services: docker-compose restart"
    echo "   Rebuild images: docker-compose build --no-cache"
    echo ""
    echo "🧪 Test the API:"
    echo "   curl http://localhost:3000/health"
    echo "   curl -X POST http://localhost:3000/api/chat -H 'Content-Type: application/json' -d '{\"message\":\"hello\"}'"
    echo ""
    echo "📚 Documentation:"
    echo "   Architecture: docs/architecture.md"
    echo "   Demo Script: docs/demo-script.md"
    echo "   API Documentation: Open http://localhost:3000 and check the interface"
else
    echo ""
    echo "❌ Some services failed to start properly."
    echo "🔍 Check the logs for more information:"
    echo "   docker-compose logs"
    echo ""
    echo "🛠️  Troubleshooting:"
    echo "   1. Make sure Docker is running"
    echo "   2. Check if ports 3000, 8080, 6379 are available"
    echo "   3. Verify your .env file has correct values"
    echo "   4. Try rebuilding images: docker-compose build --no-cache"
fi
