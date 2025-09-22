# Country Explorer

A production-ready full-stack web application for exploring countries worldwide. Built with React frontend, Node.js/Express backend, and Docker containerization.

##  Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js (v18+) and npm

### Running with Docker (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd Yonder
```

2. **Run the application**
```bash
docker-compose up --build
```

3. **Access the application**
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001/api
- **Health Check**: http://localhost:5001/api/health

### Running in Development Mode

1. **Install dependencies**
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

2. **Start backend** (Terminal 1)
```bash
cd backend
PORT=5001 USE_API_SOURCE=true npm run dev
```

3. **Start frontend** (Terminal 2)
```bash
cd frontend
REACT_APP_API_BASE_URL=http://localhost:5001/api npm start
```

### Alternative Docker Setup (Individual Containers)

If Docker Compose fails due to network issues:

```bash
# Build images
docker build -t yonder-backend ./backend
docker build -t yonder-frontend ./frontend

# Run backend
docker run -d --name country-backend -p 5001:5001 \
  -e NODE_ENV=development \
  -e PORT=5001 \
  -e USE_API_SOURCE=true \
  yonder-backend

# Run frontend
docker run -d --name country-frontend -p 3000:3000 \
  -e REACT_APP_API_BASE_URL=http://localhost:5001/api \
  yonder-frontend
```

## 🛠️ Environment Configuration

Create `.env` file in the root directory:

```env
NODE_ENV=development
PORT=5001
USE_API_SOURCE=true
REST_COUNTRIES_API_URL=https://restcountries.com/v3.1
FRONTEND_URL=http://localhost:3000
REACT_APP_API_BASE_URL=http://localhost:5001/api
```

## 📦 Build Commands

```bash
# Backend build
cd backend && npm run build

# Frontend build
cd frontend && npm run build

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

## 🔧 Docker Management

```bash
# Stop containers
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Remove containers and volumes
docker-compose down -v
```

## ✨ Features
- Smart search with auto-suggestions
- Continental filtering
- Responsive design
- Cached APIS 
- SEO optimized
- Performance optimized