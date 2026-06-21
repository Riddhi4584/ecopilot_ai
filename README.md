# 🌱 EcoPilot AI

> Intelligence for a Sustainable Future

EcoPilot AI is an AI-powered Sustainability Intelligence Platform that helps individuals understand, track, analyze, predict, and reduce their carbon footprint through data-driven insights, personalized recommendations, interactive analytics, and future impact simulations.

Built with modern full-stack technologies, EcoPilot AI transforms sustainability awareness into actionable decision-making.

---

## 🚀 Features

### 📊 Carbon Footprint Tracking

* Calculate carbon emissions across:

  * Transportation
  * Electricity Consumption
  * Food Habits
  * Shopping Behavior
  * Waste Generation
* Transparent emission calculations with documented factors.

### 🤖 AI Sustainability Coach

* AI-powered lifestyle analysis
* Personalized carbon reduction recommendations
* Estimated CO₂ savings
* Estimated financial savings
* Difficulty assessment
* 7-Day sustainability action plan

### 📈 Analytics Dashboard

Interactive business-intelligence-style dashboard featuring:

* Monthly Carbon Footprint Trends
* Weekly Carbon Trends
* Carbon Source Breakdown
* Sustainability Score History
* Carbon Reduction Progress
* Goal Tracking Analytics
* Carbon Saved Over Time
* AI Insight Cards

### 🔮 Carbon Twin Forecasting

Simulate long-term environmental impact through:

* 1-Year Forecast
* 3-Year Forecast
* 5-Year Forecast
* 10-Year Forecast

Compare:

* Current trajectory
* Improved sustainability scenarios

### ⚡ Future Impact Simulator

Experiment with lifestyle changes in real-time.

Adjust:

* Travel habits
* Electricity consumption
* Shopping behavior
* Food preferences

Instantly view:

* CO₂ reduction
* Financial savings
* Trees equivalent
* Sustainability score impact

### 🎯 Smart Goals

Create sustainability goals and track:

* Progress Percentage
* Estimated Completion Date
* Required Weekly Reduction
* Goal Achievement Probability

### 📑 Sustainability Reports

Generate downloadable PDF reports containing:

* Carbon Footprint Summary
* Sustainability Score
* Emission Breakdown
* AI Recommendations
* Goal Progress
* Carbon Twin Forecasts

### 🌍 Community Impact Dashboard

View anonymized aggregate sustainability metrics:

* Average Carbon Footprint
* Total CO₂ Saved
* Most Common Emission Sources
* Community Sustainability Scores
* Goal Achievement Statistics

### 🔍 Explainability Layer

Every metric includes:

* Formula Used
* Emission Factors
* Calculation Logic
* Environmental Significance

Ensuring complete transparency and trust.

---

## 🏗️ System Architecture

```text
User Input
    │
    ▼
Lifestyle Questionnaire
    │
    ▼
Carbon Calculation Engine
    │
    ▼
Analytics Layer
    │
    ├── Sustainability Score Engine
    ├── Benchmarking Engine
    ├── Carbon Twin Forecasting
    └── Goal Intelligence
    │
    ▼
AI Sustainability Coach
    │
    ▼
Interactive Dashboard & Reports
```

---

## 🛠️ Tech Stack

### Frontend

* React
* TypeScript
* Tailwind CSS
* TanStack Start
* shadcn/ui
* Recharts
* Framer Motion

### Backend

* Supabase
* PostgreSQL

### Authentication

* Email/Password Authentication
* Google OAuth

### AI

* Google Gemini

### Reporting

* @react-pdf/renderer

### Testing

* Vitest

---

## 🗄️ Database Design

### Core Tables

| Table            | Purpose                       |
| ---------------- | ----------------------------- |
| profiles         | User profiles                 |
| lifestyle_inputs | Lifestyle questionnaire data  |
| carbon_records   | Carbon footprint calculations |
| score_history    | Sustainability score tracking |
| goals            | Goal management               |
| ai_reports       | AI-generated insights         |
| simulations      | Future simulations            |
| report_exports   | Generated PDF reports         |
| activity_log     | User activity history         |

---

## 📊 Carbon Factors Used

### Transportation

| Mode       | CO₂ Emission |
| ---------- | ------------ |
| Petrol Car | 0.171 kg/km  |
| Diesel Car | 0.168 kg/km  |
| CNG        | 0.115 kg/km  |
| EV         | 0.060 kg/km  |
| Bus        | 0.089 kg/km  |
| Metro      | 0.028 kg/km  |

### Electricity

| Source           | CO₂ Emission |
| ---------------- | ------------ |
| Grid Electricity | 0.82 kg/kWh  |

### Food

| Diet Type      | CO₂ Emission |
| -------------- | ------------ |
| Vegetarian     | 1.7 kg/day   |
| Mixed          | 3.3 kg/day   |
| Non-Vegetarian | 5.6 kg/day   |

---

## 🔒 Security

* Supabase Authentication
* Row Level Security (RLS)
* Protected Routes
* Server-side API Keys
* Input Validation using Zod
* Signed URLs for Report Downloads
* Secure OAuth Integration

---

## ♿ Accessibility

Designed to meet WCAG AA standards.

Features include:

* Semantic HTML
* Keyboard Navigation
* Focus Indicators
* ARIA Labels
* Screen Reader Support
* High Contrast Design
* Accessible Data Tables

---

## ⚡ Performance Optimizations

* Route-based Code Splitting
* Lazy Loading
* Memoized Analytics
* Optimized Charts
* Virtualized Lists
* Lighthouse Score Target > 95

---

## 🧪 Testing

Coverage includes:

* Carbon Calculation Engine
* Sustainability Score Engine
* Goal Intelligence
* Benchmarking Logic
* AI Response Parsing
* Form Validation
* Analytics Components

Run tests:

```bash
npm test
```

---

## 🚀 Installation

### Clone Repository

```bash
git clone https://github.com/your-username/ecopilot-ai.git
cd ecopilot-ai
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create `.env.local`

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

### Run Development Server

```bash
npm run dev
```

---

## 📸 Application Flow

```text
Sign Up
    ↓
Lifestyle Onboarding
    ↓
Carbon Footprint Analysis
    ↓
Dashboard Insights
    ↓
AI Sustainability Coach
    ↓
Future Simulation
    ↓
Carbon Twin Forecasting
    ↓
Goal Tracking
    ↓
Sustainability Reports
```

---

## 🎯 Problem Statement

Design a solution that helps individuals understand, track, and reduce their carbon footprint through simple actions and personalized insights.

EcoPilot AI addresses this challenge through:

* Data-driven carbon tracking
* AI-powered recommendations
* Sustainability forecasting
* Interactive visual analytics
* Transparent calculations
* Personalized action plans

---

## 🌟 Future Enhancements

* Receipt OCR Scanner
* Sustainability Leaderboards
* Smart Notifications
* Mobile Application
* Carbon Offset Marketplace
* Smart Device Integration

---

## 👨‍💻 Author

Developed as part of the Carbon Footprint Awareness Platform Challenge.

Building technology that empowers individuals to make informed and sustainable decisions.

---

### 🌍 Small Changes. Big Impact.

**EcoPilot AI – Intelligence for a Sustainable Future**
