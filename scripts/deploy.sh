#!/bin/bash

# Deployment Script for AI-Enhanced Online Boutique
# GKE Turns 10 Hackathon Submission

set -euo pipefail

# Configuration
PROJECT_ID=${PROJECT_ID:-"your-gcp-project-id"}
CLUSTER_NAME=${CLUSTER_NAME:-"ai-boutique-cluster"}
REGION=${REGION:-"us-central1"}
IMAGE_TAG=${IMAGE_TAG:-"latest"}

echo "🚀 Deploying AI-Enhanced Online Boutique to GKE"
echo "   Project: $PROJECT_ID"
echo "   Cluster: $CLUSTER_NAME"
echo "   Region: $REGION"
echo "   Image Tag: $IMAGE_TAG"

# Check if required tools are installed
for tool in gcloud kubectl docker; do
    if ! command -v $tool &> /dev/null; then
        echo "❌ $tool is not installed. Please install it first."
        exit 1
    fi
done

# Set the project and get cluster credentials
echo "📝 Setting up GCP configuration..."
gcloud config set project $PROJECT_ID
gcloud container clusters get-credentials $CLUSTER_NAME --region=$REGION

# Check if cluster exists
if ! kubectl cluster-info &> /dev/null; then
    echo "❌ Cannot connect to cluster. Please run ./setup-gke.sh first."
    exit 1
fi

# Build and push Docker images
echo "🏗️  Building and pushing Docker images..."

# Configure Docker for GCR
gcloud auth configure-docker

# Build main application image
echo "📦 Building main application image..."
docker build -t gcr.io/$PROJECT_ID/ai-boutique:$IMAGE_TAG .
docker push gcr.io/$PROJECT_ID/ai-boutique:$IMAGE_TAG

echo "✅ Docker images built and pushed successfully!"

# Update Kubernetes manifests with correct project ID
echo "🔧 Updating Kubernetes manifests..."
find ../kubernetes -name "*.yaml" -exec sed -i.bak "s/YOUR_PROJECT_ID/$PROJECT_ID/g" {} \;

# Apply namespace and secrets first
echo "🏗️  Creating namespace and configuration..."
kubectl apply -f ../kubernetes/namespace.yaml

# Check if secrets exist, if not create them with placeholder values
if ! kubectl get secret ai-boutique-secrets -n ai-boutique &> /dev/null; then
    echo "⚠️  Creating placeholder secrets. Please update with real values!"
    
    # Prompt for Google AI API Key
    echo "🔑 Please provide your Google AI API Key (or press Enter to use demo mode):"
    read -r GOOGLE_AI_KEY
    
    if [ -z "$GOOGLE_AI_KEY" ]; then
        GOOGLE_AI_KEY="demo-key"
        echo "   Using demo mode (limited functionality)"
    fi
    
    # Create secret
    kubectl create secret generic ai-boutique-secrets \
        --from-literal=GOOGLE_AI_API_KEY="$GOOGLE_AI_KEY" \
        --from-literal=DATABASE_URL="demo-database" \
        -n ai-boutique
    
    echo "✅ Secrets created!"
fi

# Deploy applications in order
echo "🚀 Deploying applications..."

# Deploy supporting services first
echo "   📊 Deploying MCP server and Redis..."
kubectl apply -f ../kubernetes/mcp-server.yaml

# Wait for MCP server to be ready
echo "⏳ Waiting for MCP server to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/mcp-server -n ai-boutique
kubectl wait --for=condition=available --timeout=300s deployment/redis -n ai-boutique

# Deploy AI agents
echo "   🤖 Deploying AI agents..."
kubectl apply -f ../kubernetes/shopping-assistant.yaml
kubectl apply -f ../kubernetes/inventory-agent.yaml
kubectl apply -f ../kubernetes/customer-insights.yaml

# Wait for AI agents to be ready
echo "⏳ Waiting for AI agents to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/shopping-assistant-agent -n ai-boutique
kubectl wait --for=condition=available --timeout=300s deployment/inventory-agent -n ai-boutique
kubectl wait --for=condition=available --timeout=300s deployment/customer-insights-agent -n ai-boutique

# Deploy main application
echo "   🏪 Deploying main application..."
kubectl apply -f ../kubernetes/main-app.yaml

# Wait for main application to be ready
echo "⏳ Waiting for main application to be ready..."
kubectl wait --for=condition=available --timeout=300s deployment/ai-boutique-main -n ai-boutique

# Get service information
echo "📊 Getting deployment status..."
kubectl get pods -n ai-boutique
kubectl get services -n ai-boutique

# Get external IP
echo "🌐 Getting external IP address..."
EXTERNAL_IP=""
while [ -z "$EXTERNAL_IP" ]; do
    echo "   Waiting for external IP..."
    EXTERNAL_IP=$(kubectl get service ai-boutique-service -n ai-boutique --template="{{range .status.loadBalancer.ingress}}{{.ip}}{{end}}")
    if [ -z "$EXTERNAL_IP" ]; then
        sleep 10
    fi
done

echo "✅ Deployment completed successfully!"
echo ""
echo "🎯 Application Information:"
echo "   External IP: $EXTERNAL_IP"
echo "   Main Application: http://$EXTERNAL_IP"
echo "   Namespace: ai-boutique"
echo ""
echo "🔍 Useful commands:"
echo "   kubectl get pods -n ai-boutique"
echo "   kubectl logs -f deployment/ai-boutique-main -n ai-boutique"
echo "   kubectl describe service ai-boutique-service -n ai-boutique"
echo ""
echo "🤖 AI Agents Status:"
kubectl get deployments -n ai-boutique -l component=ai-agent
echo ""
echo "📊 Monitoring:"
echo "   kubectl top pods -n ai-boutique"
echo "   kubectl get hpa -n ai-boutique"

# Test the deployment
echo "🧪 Testing deployment..."
if curl -f -s "http://$EXTERNAL_IP/health" > /dev/null; then
    echo "✅ Health check passed!"
else
    echo "⚠️  Health check failed. Checking pod status..."
    kubectl get pods -n ai-boutique
    echo "   Check logs with: kubectl logs -f deployment/ai-boutique-main -n ai-boutique"
fi

# Display final information
echo ""
echo "🎉 Deployment complete! Your AI-Enhanced Online Boutique is running on GKE"
echo "🌍 Access your application at: http://$EXTERNAL_IP"
echo ""
echo "📚 API Endpoints:"
echo "   Main App: http://$EXTERNAL_IP"
echo "   Health Check: http://$EXTERNAL_IP/health"
echo "   Chat API: http://$EXTERNAL_IP/api/chat"
echo "   Recommendations: http://$EXTERNAL_IP/api/recommendations"
echo "   Inventory Insights: http://$EXTERNAL_IP/api/inventory/insights"
echo "   Customer Analytics: http://$EXTERNAL_IP/api/analytics/customer"
echo ""
echo "🏆 Ready for GKE Hackathon submission!"

# Clean up backup files
find ../kubernetes -name "*.yaml.bak" -delete
