# AI-Enhanced Online Boutique Architecture

## System Overview

This project enhances Google's Online Boutique demo application with intelligent AI agents powered by Google Gemini, deployed on Google Kubernetes Engine (GKE). The architecture follows a microservices pattern with external AI agents that interact with existing APIs through the Model Context Protocol (MCP).

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           Google Kubernetes Engine (GKE)                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────────┐│
│  │                          Load Balancer & Ingress                            ││
│  │                     (Google Cloud Load Balancer)                            ││
│  └─────────────────────────────┬───────────────────────────────────────────────┘│
│                                │                                                │
│  ┌─────────────────────────────▼───────────────────────────────────────────────┐│
│  │                        Frontend Service                                     ││
│  │                    (AI-Enhanced Web UI)                                     ││
│  │                         Port: 3000                                          ││
│  └─────────────────────────────┬───────────────────────────────────────────────┘│
│                                │                                                │
│  ┌─────────────────────────────▼───────────────────────────────────────────────┐│
│  │                     AI Agent Orchestration Layer                            ││
│  │                                                                             ││
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────────┐ ││
│  │  │   Shopping      │  │   Inventory     │  │    Customer Insights        │ ││
│  │  │   Assistant     │  │   Intelligence  │  │       Agent                 │ ││
│  │  │   Agent         │◄─┤     Agent       │◄─┤                             │ ││
│  │  │                 │  │                 │  │  • Behavior Analysis        │ ││
│  │  │ • Gemini AI     │  │ • Stock Alerts  │  │  • Personalization          │ ││
│  │  │ • Recommendations│  │ • Forecasting   │  │  • Churn Prediction         │ ││
│  │  │ • Chat Support  │  │ • Optimization  │  │  • Segmentation             │ ││
│  │  │                 │  │                 │  │                             │ ││
│  │  │   Port: 8001    │  │   Port: 8002    │  │      Port: 8003             │ ││
│  │  └─────────────────┘  └─────────────────┘  └─────────────────────────────┘ ││
│  └─────────────────────────┬───────────────────────────────────────────────────┘│
│                            │                                                    │
│  ┌─────────────────────────▼───────────────────────────────────────────────────┐│
│  │              Model Context Protocol (MCP) Server                            ││
│  │                                                                             ││
│  │  • API Gateway for Agent Communication                                      ││
│  │  • Resource Management (Products, Customers, Orders)                        ││
│  │  • Tool Orchestration                                                       ││
│  │  • WebSocket Support for Real-time Communication                            ││
│  │                                                                             ││
│  │                        Port: 8080 (HTTP) / 8081 (WebSocket)                ││
│  └─────────────────────────┬───────────────────────────────────────────────────┘│
│                            │                                                    │
│  ┌─────────────────────────▼───────────────────────────────────────────────────┐│
│  │                      Data & Caching Layer                                   ││
│  │                                                                             ││
│  │  ┌─────────────────┐                    ┌─────────────────────────────────┐ ││
│  │  │     Redis       │                    │        Mock Database            │ ││
│  │  │                 │                    │                                 │ ││
│  │  │ • Session Store │                    │ • Product Catalog               │ ││
│  │  │ • Cache Layer   │                    │ • Customer Profiles             │ ││
│  │  │ • Real-time     │                    │ • Order History                 │ ││
│  │  │   Metrics       │                    │ • Inventory Data                │ ││
│  │  │                 │                    │                                 │ ││
│  │  │   Port: 6379    │                    │      (In-Memory Demo Data)      │ ││
│  │  └─────────────────┘                    └─────────────────────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────────┘│
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
                    ┌─────────────────────────────────────┐
                    │         External Services           │
                    │                                     │
                    │  ┌─────────────────────────────────┐│
                    │  │       Google AI Platform        ││
                    │  │                                 ││
                    │  │ • Gemini Pro API                ││
                    │  │ • Vertex AI                     ││
                    │  │ • Natural Language Processing   ││
                    │  │                                 ││
                    │  └─────────────────────────────────┘│
                    └─────────────────────────────────────┘
```

## Component Details

### 1. Frontend Service (Port 3000)
- **Technology**: Node.js + Express + HTML/CSS/JavaScript
- **Purpose**: Main web interface with integrated AI chat
- **Features**:
  - Product catalog display
  - Real-time AI chat interface
  - Shopping cart functionality
  - Customer dashboard

### 2. AI Agent Layer

#### Shopping Assistant Agent (Port 8001)
- **Technology**: Node.js + Google Gemini API
- **Purpose**: Intelligent shopping assistance and product recommendations
- **Capabilities**:
  - Natural language product search
  - Personalized recommendations
  - Price comparisons
  - Shopping cart optimization
  - Customer service chat

#### Inventory Intelligence Agent (Port 8002)
- **Technology**: Node.js + Analytics Engine
- **Purpose**: Smart inventory management and optimization
- **Capabilities**:
  - Real-time stock monitoring
  - Demand forecasting
  - Reorder point optimization
  - Supplier management
  - Trend analysis

#### Customer Insights Agent (Port 8003)
- **Technology**: Node.js + Analytics Engine
- **Purpose**: Customer behavior analysis and personalization
- **Capabilities**:
  - Behavior pattern recognition
  - Customer segmentation
  - Churn prediction
  - Lifetime value calculation
  - Personalization engine

### 3. Model Context Protocol (MCP) Server (Port 8080/8081)
- **Technology**: Node.js + WebSocket
- **Purpose**: Communication hub for agent interactions
- **Features**:
  - Resource management (products, customers, orders)
  - Tool orchestration
  - Real-time communication via WebSocket
  - Agent-to-Agent (A2A) protocol support

### 4. Data Layer
- **Redis**: Session storage, caching, real-time metrics
- **Mock Database**: Demo data for products, customers, orders

## Communication Patterns

### 1. Client → Frontend → AI Agents
```
User Request → Frontend Service → AI Agent → MCP Server → Data Layer
```

### 2. Agent-to-Agent Communication (A2A)
```
Shopping Assistant ↔ Customer Insights → Personalized Recommendations
Inventory Agent ↔ Customer Insights → Demand Forecasting
```

### 3. Real-time Updates
```
Data Changes → MCP Server → WebSocket → All Connected Agents → Frontend
```

## Deployment Architecture on GKE

### Namespace: `ai-boutique`

### Deployments:
1. **ai-boutique-main** (3 replicas)
2. **shopping-assistant-agent** (2 replicas)
3. **inventory-agent** (2 replicas)
4. **customer-insights-agent** (2 replicas)
5. **mcp-server** (2 replicas)
6. **redis** (1 replica)

### Services:
- **LoadBalancer**: External access to main application
- **ClusterIP**: Internal communication between services

### Auto-scaling:
- **HPA**: CPU and memory-based scaling
- **Node Auto-scaling**: Cluster-level scaling

### Security:
- **Workload Identity**: Google Cloud service account integration
- **Network Policies**: Micro-segmentation
- **Security Contexts**: Non-root containers
- **Secrets Management**: Kubernetes secrets for API keys

## Technology Stack

### Required Technologies (Hackathon Requirements)
- ✅ **Google Kubernetes Engine (GKE)**: Container orchestration
- ✅ **Google Gemini AI**: Core AI model for intelligent responses
- ✅ **Docker**: Containerization

### Optional Technologies (Bonus Points)
- ✅ **Model Context Protocol (MCP)**: API communication standard
- ✅ **Agent2Agent (A2A) Protocol**: Inter-agent communication
- ✅ **Agent Development Kit (ADK)**: Agent building framework concepts

### Supporting Technologies
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **Redis**: Caching and session storage
- **WebSocket**: Real-time communication
- **NGINX**: Load balancing (local development)

## Scalability Features

### Horizontal Scaling
- Multiple replicas of each service
- Auto-scaling based on CPU/memory usage
- Load balancing across replicas

### Vertical Scaling
- Resource requests and limits
- Node auto-scaling for increased capacity

### Performance Optimization
- Redis caching for frequently accessed data
- Connection pooling for database access
- Efficient Docker image layering
- Health checks and graceful shutdown

## Monitoring and Observability

### Health Checks
- Liveness probes for container health
- Readiness probes for traffic routing
- Custom health endpoints

### Logging
- Structured logging with Winston
- GKE logging integration
- Log aggregation and analysis

### Metrics
- Prometheus-compatible metrics
- GKE monitoring integration
- Custom business metrics

## Security Considerations

### Container Security
- Non-root user execution
- Minimal base images (Alpine Linux)
- Regular security updates

### Network Security
- Network policies for micro-segmentation
- TLS encryption for external communication
- Service mesh for advanced security (future enhancement)

### Access Control
- Kubernetes RBAC
- Workload Identity for GCP integration
- Secrets management for sensitive data

## Future Enhancements

### Advanced AI Features
- Voice-enabled shopping assistant
- Image recognition for product search
- AR/VR integration for virtual try-ons

### Blockchain Integration
- Decentralized loyalty programs
- Supply chain transparency
- Smart contracts for automated processes

### IoT Integration
- Smart inventory sensors
- Automated reordering systems
- Real-time location tracking

This architecture demonstrates the power of AI agents on Google Kubernetes Engine, showcasing how modern container orchestration enables intelligent, scalable applications that can revolutionize e-commerce experiences.
