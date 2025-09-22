# Demo Script for AI-Enhanced Online Boutique
# GKE Turns 10 Hackathon Submission

## 🎬 3-Minute Demo Video Script

### Opening (0:00 - 0:30)
**[Screen: Terminal with GKE cluster running]**

> "Welcome to our GKE Turns 10 Hackathon submission! I'm excited to show you how we've enhanced Google's Online Boutique with intelligent AI agents powered by Gemini, all running on Google Kubernetes Engine."

**[Screen: Show cluster overview]**
```bash
kubectl get pods -n ai-boutique
```

> "As you can see, we have multiple AI agents running as microservices in our GKE cluster - a Shopping Assistant, Inventory Intelligence agent, and Customer Insights agent, all communicating through our Model Context Protocol server."

### Main Demo (0:30 - 2:30)

#### Shopping Assistant Demo (0:30 - 1:00)
**[Screen: Switch to web application]**

> "Let me show you our AI-powered shopping experience. Here's our enhanced Online Boutique interface."

**[Type in chat]: "Hi, I'm looking for something comfortable for working from home"**

> "Watch how our Shopping Assistant agent, powered by Google Gemini, understands the context and provides personalized recommendations."

**[AI Response appears]: "I'd recommend our Cozy Hoodie - perfect for comfort while working from home! It's rated 4.8/5 and currently in stock at $45."**

**[Type]: "What about something more budget-friendly?"**

**[AI Response]: "Great question! Our Vintage T-Shirt at $25 would be perfect - it's comfortable, highly rated, and fits your budget."**

#### Multi-Agent Orchestration (1:00 - 1:30)
**[Screen: Split view showing multiple dashboards]**

> "What makes this special is our Agent-to-Agent communication. When you ask for recommendations, multiple agents work together."

**[Show API call in action]**
```bash
curl -X POST http://your-app-url/api/a2a/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"workflow": "personalized_shopping", "parameters": {"userId": "demo_user"}}'
```

> "The Shopping Assistant queries Customer Insights for behavior patterns, checks with Inventory Intelligence for stock levels, and provides optimized recommendations."

#### Real-time Intelligence (1:30 - 2:00)
**[Screen: Show inventory dashboard]**

> "Our Inventory Intelligence agent continuously monitors stock levels, predicts demand, and generates alerts."

**[Show inventory insights API]**
```bash
curl http://your-app-url/api/inventory/insights
```

> "Look at this - it's detected that our jeans are running low and recommends immediate reordering. It even calculates optimal quantities using demand forecasting."

#### Customer Analytics (2:00 - 2:30)
**[Screen: Customer analytics dashboard]**

> "The Customer Insights agent analyzes behavior patterns in real-time. It can predict customer churn, calculate lifetime value, and suggest personalized retention strategies."

**[Show analytics API]**
```bash
curl http://your-app-url/api/analytics/customer/cust_001
```

> "This customer has a low churn risk and high engagement score - perfect candidate for premium product recommendations."

### Technology Showcase (2:30 - 2:50)
**[Screen: Architecture diagram]**

> "All of this runs on Google Kubernetes Engine with horizontal auto-scaling. We're using Model Context Protocol for agent communication, and everything is containerized for maximum scalability."

**[Screen: Show scaling in action]**
```bash
kubectl get hpa -n ai-boutique
```

> "As traffic increases, GKE automatically scales our AI agents to handle the load."

### Closing (2:50 - 3:00)
**[Screen: Final application view]**

> "This demonstrates how GKE enables intelligent, scalable AI applications that can transform e-commerce. Our agents learn, adapt, and work together to create personalized shopping experiences - all powered by Google's infrastructure."

**[Text overlay: "Built for #GKEHackathon #GKETurns10"]**

---

## 🎯 Key Demo Points to Highlight

### 1. **AI Integration**
- Gemini-powered natural language understanding
- Contextual product recommendations
- Real-time customer service

### 2. **Multi-Agent Architecture**
- Shopping Assistant + Inventory Intelligence + Customer Insights
- Agent-to-Agent (A2A) communication
- Model Context Protocol (MCP) implementation

### 3. **Kubernetes Native**
- Microservices architecture
- Auto-scaling capabilities
- Health monitoring and self-healing

### 4. **Real-time Intelligence**
- Live inventory monitoring
- Customer behavior analysis
- Predictive analytics

### 5. **Scalability**
- Horizontal pod auto-scaling
- Load balancing
- Resource optimization

---

## 🛠 Demo Setup Instructions

### Pre-Demo Checklist
```bash
# 1. Ensure cluster is running
kubectl get nodes

# 2. Check all pods are healthy
kubectl get pods -n ai-boutique

# 3. Verify external IP is accessible
kubectl get service ai-boutique-service -n ai-boutique

# 4. Test all API endpoints
curl http://EXTERNAL_IP/health
curl http://EXTERNAL_IP/api/chat -X POST -H "Content-Type: application/json" -d '{"message":"hello"}'

# 5. Prepare demo data
curl http://EXTERNAL_IP/api/inventory/insights
curl http://EXTERNAL_IP/api/analytics/customer
```

### Demo Commands

#### Show Cluster Status
```bash
# Show running pods
kubectl get pods -n ai-boutique -o wide

# Show services
kubectl get services -n ai-boutique

# Show horizontal pod autoscaler
kubectl get hpa -n ai-boutique

# Show resource usage
kubectl top pods -n ai-boutique
```

#### Test AI Chat Interface
```bash
# Shopping assistance
curl -X POST http://EXTERNAL_IP/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "I need something comfortable for work from home"}'

# Product search
curl -X POST http://EXTERNAL_IP/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Show me products under $30"}'
```

#### Demonstrate Multi-Agent Orchestration
```bash
# Personalized shopping workflow
curl -X POST http://EXTERNAL_IP/api/a2a/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "workflow": "personalized_shopping",
    "parameters": {
      "userId": "cust_001"
    }
  }'

# Inventory optimization workflow
curl -X POST http://EXTERNAL_IP/api/a2a/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "workflow": "inventory_optimization",
    "parameters": {}
  }'
```

#### Show Real-time Analytics
```bash
# Inventory insights
curl http://EXTERNAL_IP/api/inventory/insights | jq

# Customer analytics
curl http://EXTERNAL_IP/api/analytics/customer/cust_001 | jq

# Product recommendations
curl http://EXTERNAL_IP/api/recommendations | jq
```

#### Demonstrate Scalability
```bash
# Apply load and watch scaling
kubectl get hpa -n ai-boutique -w

# Scale manually for demonstration
kubectl scale deployment ai-boutique-main --replicas=5 -n ai-boutique

# Show scaling events
kubectl describe hpa ai-boutique-hpa -n ai-boutique
```

---

## 📱 Interactive Demo Flow

### 1. **Welcome & Overview** (30 seconds)
- Show GKE cluster dashboard
- Introduce the AI-enhanced boutique concept
- Highlight Google Cloud technologies used

### 2. **AI Shopping Assistant** (45 seconds)
- Open web interface
- Demonstrate natural language queries
- Show product recommendations
- Highlight Gemini AI integration

### 3. **Multi-Agent Intelligence** (45 seconds)
- Trigger agent orchestration workflow
- Show real-time agent communication
- Demonstrate MCP protocol in action
- Display Agent-to-Agent collaboration

### 4. **Real-time Analytics** (30 seconds)
- Show inventory monitoring dashboard
- Display customer insights
- Demonstrate predictive capabilities
- Highlight business intelligence features

### 5. **Kubernetes Showcase** (30 seconds)
- Display auto-scaling in action
- Show container orchestration
- Highlight GKE features
- Demonstrate resilience

### 6. **Wrap-up** (20 seconds)
- Summarize key innovations
- Mention future possibilities
- Thank judges and audience
- Display contact information

---

## 🎥 Video Production Tips

### Visual Elements
- Use split-screen for before/after comparisons
- Highlight key metrics with callout boxes
- Use smooth transitions between sections
- Include code snippets for technical depth

### Audio
- Clear narration with enthusiasm
- Background music (subtle)
- Sound effects for notifications/alerts
- Professional microphone quality

### Technical Setup
- Screen recording in 1080p minimum
- Multiple browser tabs ready
- Terminal sessions prepared
- API responses formatted (jq)

### Backup Plans
- Pre-recorded sections for complex demos
- Static screenshots for unreliable network
- Local development environment as fallback
- Practice multiple times

---

## 🏆 Judging Criteria Alignment

### Innovation (25%)
- ✅ Novel AI agent architecture
- ✅ Multi-agent orchestration
- ✅ Real-time intelligence capabilities

### Technical Excellence (25%)
- ✅ Kubernetes-native design
- ✅ Proper microservices architecture
- ✅ Production-ready deployment

### Google Cloud Integration (25%)
- ✅ GKE as primary platform
- ✅ Gemini AI integration
- ✅ Cloud-native best practices

### Business Impact (25%)
- ✅ Enhanced customer experience
- ✅ Operational efficiency gains
- ✅ Scalable business model

---

This demo script showcases all the key hackathon requirements while demonstrating the real-world value of AI agents on Google Kubernetes Engine!
