#!/bin/bash

# GKE Cluster Setup Script for AI-Enhanced Online Boutique
# GKE Turns 10 Hackathon Submission

set -euo pipefail

# Configuration
PROJECT_ID=${PROJECT_ID:-"your-gcp-project-id"}
CLUSTER_NAME=${CLUSTER_NAME:-"ai-boutique-cluster"}
REGION=${REGION:-"us-central1"}
ZONE=${ZONE:-"us-central1-a"}
MACHINE_TYPE=${MACHINE_TYPE:-"e2-standard-4"}
NUM_NODES=${NUM_NODES:-"3"}

echo "🚀 Setting up GKE cluster for AI-Enhanced Online Boutique"
echo "   Project: $PROJECT_ID"
echo "   Cluster: $CLUSTER_NAME"
echo "   Region: $REGION"
echo "   Machine Type: $MACHINE_TYPE"
echo "   Nodes: $NUM_NODES"

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI is not installed. Please install it first."
    exit 1
fi

# Check if kubectl is installed
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed. Please install it first."
    exit 1
fi

# Set the project
echo "📝 Setting GCP project..."
gcloud config set project $PROJECT_ID

# Enable required APIs
echo "🔧 Enabling required GCP APIs..."
gcloud services enable container.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable aiplatform.googleapis.com
gcloud services enable compute.googleapis.com

# Create GKE cluster with optimized configuration for AI workloads
echo "☸️  Creating GKE cluster..."
if gcloud container clusters describe $CLUSTER_NAME --region=$REGION &> /dev/null; then
    echo "   Cluster $CLUSTER_NAME already exists. Skipping creation."
else
    gcloud container clusters create $CLUSTER_NAME \
        --region=$REGION \
        --machine-type=$MACHINE_TYPE \
        --num-nodes=$NUM_NODES \
        --enable-autoscaling \
        --min-nodes=1 \
        --max-nodes=10 \
        --enable-autorepair \
        --enable-autoupgrade \
        --disk-size=100GB \
        --disk-type=pd-ssd \
        --image-type=COS_CONTAINERD \
        --enable-network-policy \
        --enable-ip-alias \
        --workload-pool=$PROJECT_ID.svc.id.goog \
        --enable-shielded-nodes \
        --enable-autorepair \
        --enable-autoupgrade \
        --metadata disable-legacy-endpoints=true \
        --max-surge=1 \
        --max-unavailable=0 \
        --addons=HorizontalPodAutoscaling,HttpLoadBalancing,NodeLocalDNS \
        --logging=SYSTEM,WORKLOAD,API_SERVER \
        --monitoring=SYSTEM,WORKLOAD \
        --release-channel=regular

    echo "✅ GKE cluster created successfully!"
fi

# Get cluster credentials
echo "🔑 Getting cluster credentials..."
gcloud container clusters get-credentials $CLUSTER_NAME --region=$REGION

# Create a separate node pool for AI workloads (optional)
echo "🤖 Creating AI workload node pool..."
if gcloud container node-pools describe ai-workloads --cluster=$CLUSTER_NAME --region=$REGION &> /dev/null; then
    echo "   AI workload node pool already exists. Skipping creation."
else
    gcloud container node-pools create ai-workloads \
        --cluster=$CLUSTER_NAME \
        --region=$REGION \
        --machine-type=n1-standard-4 \
        --num-nodes=2 \
        --enable-autoscaling \
        --min-nodes=0 \
        --max-nodes=5 \
        --node-taints=workload-type=ai:NoSchedule \
        --node-labels=workload-type=ai \
        --disk-size=100GB \
        --disk-type=pd-ssd \
        --enable-autorepair \
        --enable-autoupgrade \
        --max-surge=1 \
        --max-unavailable=0

    echo "✅ AI workload node pool created!"
fi

# Install necessary cluster components
echo "📦 Installing cluster components..."

# Install NGINX Ingress Controller
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/cloud/deploy.yaml

# Wait for ingress controller to be ready
echo "⏳ Waiting for ingress controller to be ready..."
kubectl wait --namespace ingress-nginx \
  --for=condition=ready pod \
  --selector=app.kubernetes.io/component=controller \
  --timeout=300s

# Create static IP for ingress
echo "🌐 Creating static IP address..."
if gcloud compute addresses describe ai-boutique-ip --region=$REGION &> /dev/null; then
    echo "   Static IP already exists. Skipping creation."
else
    gcloud compute addresses create ai-boutique-ip \
        --region=$REGION \
        --description="Static IP for AI Boutique Hackathon Project"
    
    echo "✅ Static IP created!"
fi

# Display the static IP
STATIC_IP=$(gcloud compute addresses describe ai-boutique-ip --region=$REGION --format="value(address)")
echo "📍 Static IP Address: $STATIC_IP"

# Create SSL policy for HTTPS
echo "🔒 Creating SSL policy..."
if gcloud compute ssl-policies describe ai-boutique-ssl-policy &> /dev/null; then
    echo "   SSL policy already exists. Skipping creation."
else
    gcloud compute ssl-policies create ai-boutique-ssl-policy \
        --profile MODERN \
        --min-tls-version 1.2 \
        --description="SSL policy for AI Boutique"
    
    echo "✅ SSL policy created!"
fi

# Configure Workload Identity (for Google AI API access)
echo "🔐 Configuring Workload Identity..."
gcloud container clusters update $CLUSTER_NAME \
    --region=$REGION \
    --workload-pool=$PROJECT_ID.svc.id.goog

# Create Google Service Account for AI APIs
if gcloud iam service-accounts describe ai-boutique-sa@$PROJECT_ID.iam.gserviceaccount.com &> /dev/null; then
    echo "   Service account already exists. Skipping creation."
else
    gcloud iam service-accounts create ai-boutique-sa \
        --display-name="AI Boutique Service Account" \
        --description="Service account for AI Boutique application"
    
    # Grant necessary permissions
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:ai-boutique-sa@$PROJECT_ID.iam.gserviceaccount.com" \
        --role="roles/aiplatform.user"
    
    gcloud projects add-iam-policy-binding $PROJECT_ID \
        --member="serviceAccount:ai-boutique-sa@$PROJECT_ID.iam.gserviceaccount.com" \
        --role="roles/storage.objectViewer"
    
    echo "✅ Service account created and configured!"
fi

# Set up monitoring and logging
echo "📊 Setting up monitoring..."
gcloud container clusters update $CLUSTER_NAME \
    --region=$REGION \
    --enable-cloud-logging \
    --enable-cloud-monitoring \
    --logging=SYSTEM,WORKLOAD,API_SERVER \
    --monitoring=SYSTEM,WORKLOAD

# Create namespace and apply initial configuration
echo "🏗️  Creating namespace and initial configuration..."
kubectl apply -f ../kubernetes/namespace.yaml

echo "✅ GKE cluster setup completed successfully!"
echo ""
echo "🎯 Next steps:"
echo "   1. Update the PROJECT_ID in kubernetes manifests"
echo "   2. Add your Google AI API key to the secrets"
echo "   3. Run ./deploy.sh to deploy the application"
echo "   4. Access your application at: http://$STATIC_IP"
echo ""
echo "🔍 Useful commands:"
echo "   kubectl get nodes"
echo "   kubectl get pods -n ai-boutique"
echo "   kubectl get services -n ai-boutique"
echo "   gcloud container clusters describe $CLUSTER_NAME --region=$REGION"
