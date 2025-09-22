#!/bin/bash

# GitHub Repository Setup Script
# AI-Enhanced Online Boutique - GKE Hackathon 2024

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

# Repository configuration
REPO_NAME="gke-ai-boutique-hackathon"
REPO_DESCRIPTION="AI-Enhanced Online Boutique - Microservice upgrade with Google Gemini, MCP, and A2A protocols for GKE Hackathon 2024"
GITHUB_USERNAME=""

echo "======================================================"
echo "  AI-Enhanced Online Boutique - GitHub Setup"
echo "  GKE Hackathon 2024 Submission"
echo "======================================================"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    log_error "package.json not found. Please run this script from the project root."
    exit 1
fi

# Get GitHub username
read -p "Enter your GitHub username: " GITHUB_USERNAME
if [ -z "$GITHUB_USERNAME" ]; then
    log_error "GitHub username is required"
    exit 1
fi

# Check if git is initialized
if [ ! -d ".git" ]; then
    log_info "Initializing Git repository..."
    git init
else
    log_info "Git repository already initialized"
fi

# Create .gitignore if it doesn't exist
if [ ! -f ".gitignore" ]; then
    log_info "Creating .gitignore file..."
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
tests/node_modules/

# Environment variables
.env
.env.local
.env.development
.env.test
.env.production

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
logs/
server.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/
tests/coverage/
.nyc_output

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# parcel-bundler cache (https://parceljs.org/)
.cache
.parcel-cache

# next.js build output
.next

# nuxt.js build output
.nuxt

# vuepress build output
.vuepress/dist

# Serverless directories
.serverless

# FuseBox cache
.fusebox/

# DynamoDB Local files
.dynamodb/

# IDE files
.vscode/
.idea/
*.swp
*.swo
*~

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Docker
.docker/

# Kubernetes secrets (if any)
secrets/
*.key
*.crt

# Test artifacts
test-results/
screenshots/
videos/

# Build artifacts
dist/
build/
EOF
    log_success ".gitignore created"
else
    log_info ".gitignore already exists"
fi

# Check for sensitive files
log_info "Checking for sensitive files..."
if grep -r "API_KEY\|SECRET\|PASSWORD" . --exclude-dir=node_modules --exclude-dir=.git --exclude="*.sh" --exclude="*.md" 2>/dev/null; then
    log_warning "Found potential sensitive data. Please review and move to environment variables."
fi

# Add all files to git
log_info "Adding files to Git..."
git add .

# Check git status
log_info "Git status:"
git status --short

# Commit changes
log_info "Creating initial commit..."
if git diff --cached --quiet; then
    log_warning "No changes to commit"
else
    git commit -m "Initial commit: AI-Enhanced Online Boutique for GKE Hackathon 2024

Features:
- Google Gemini AI integration for intelligent shopping assistance
- Model Context Protocol (MCP) for standardized agent communication
- Agent-to-Agent (A2A) protocol for multi-agent workflows
- Kubernetes deployment configurations for GKE
- Real-time inventory management and customer insights
- Comprehensive test suite with API, unit, and E2E tests
- Production-ready Docker containerization
- Auto-scaling and health monitoring

Technologies:
- Node.js/Express.js backend
- Google Gemini AI
- Redis for caching
- WebSocket for real-time features
- Docker & Kubernetes
- Jest testing framework

Deployment:
- Google Kubernetes Engine (GKE) ready
- Automated deployment scripts
- Production security configurations
- Load balancing and SSL termination"
fi

# Check if GitHub CLI is available
if command -v gh &> /dev/null; then
    log_info "GitHub CLI detected. Creating repository..."
    
    # Create repository using GitHub CLI
    gh repo create $REPO_NAME \
        --description "$REPO_DESCRIPTION" \
        --public \
        --source=. \
        --remote=origin \
        --push
    
    log_success "Repository created and pushed using GitHub CLI!"
    log_info "Repository URL: https://github.com/$GITHUB_USERNAME/$REPO_NAME"
    
else
    log_warning "GitHub CLI not found. Using manual setup process..."
    
    echo ""
    echo "======================================================"
    echo "  MANUAL REPOSITORY SETUP INSTRUCTIONS"
    echo "======================================================"
    echo ""
    echo "1. Go to GitHub and create a new repository:"
    echo "   https://github.com/new"
    echo ""
    echo "2. Repository settings:"
    echo "   - Repository name: $REPO_NAME"
    echo "   - Description: $REPO_DESCRIPTION"
    echo "   - Visibility: Public (for hackathon submission)"
    echo "   - Do NOT initialize with README, .gitignore, or license"
    echo ""
    echo "3. After creating the repository, run these commands:"
    echo ""
    echo "   git remote add origin https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
    echo "   git branch -M main"
    echo "   git push -u origin main"
    echo ""
    echo "======================================================"
    echo ""
    
    read -p "Have you created the repository on GitHub? (y/n): " created
    
    if [[ $created =~ ^[Yy]$ ]]; then
        log_info "Adding remote origin..."
        git remote add origin https://github.com/$GITHUB_USERNAME/$REPO_NAME.git
        
        log_info "Setting main branch..."
        git branch -M main
        
        log_info "Pushing to GitHub..."
        git push -u origin main
        
        log_success "Repository setup complete!"
    else
        log_info "Please create the repository manually and run the push commands when ready."
    fi
fi

# Repository setup complete
echo ""
echo "======================================================"
echo "  REPOSITORY SETUP COMPLETE!"
echo "======================================================"
echo ""
log_success "Your AI-Enhanced Online Boutique is now on GitHub!"
echo ""
echo "Repository Information:"
echo "  - Name: $REPO_NAME"
echo "  - URL: https://github.com/$GITHUB_USERNAME/$REPO_NAME"
echo "  - Branch: main"
echo ""
echo "Next Steps for GKE Hackathon:"
echo "  1. ✅ Code repository (completed)"
echo "  2. 🚀 Deploy to GKE: ./scripts/deploy.sh"
echo "  3. 📊 Get hosted URL for submission"
echo "  4. 📝 Prepare demo video (3 minutes max)"
echo "  5. 🏆 Submit to hackathon"
echo ""
echo "Hackathon Submission Checklist:"
echo "  ✅ Hosted project URL (deploy to get this)"
echo "  ✅ Text description (in README.md)"
echo "  ✅ Code repository (this repository)"
echo "  ✅ Architecture diagram (in docs/architecture.md)"
echo "  ⏳ Demo video (create 3-minute demo)"
echo ""
echo "For deployment help:"
echo "  ./scripts/setup-gke.sh  # Set up GKE cluster"
echo "  ./scripts/deploy.sh     # Deploy application"
echo ""
log_success "Good luck with the GKE Hackathon! 🏆"
echo "======================================================"
