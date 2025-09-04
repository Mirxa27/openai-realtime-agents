# Newomen Platform - AI Companion for Personal Growth

Newomen is a production-ready AI conversational platform designed to support women's personal growth journeys through culturally-sensitive conversations, Narrative Identity Exploration, and transformative guidance.

## 🌟 Platform Overview

**Mission**: Build an emotionally intelligent companion designed to support women globally through profound, personalized conversations with NewMe, our signature AI guide.

**Founded by**: Katrina Zhuk

**Core Features**:
- 🎤 **Speech-to-Speech AI Conversations** using OpenAI Realtime API with WebRTC
- 🧠 **Narrative Identity Exploration** - Help users understand and reshape their personal stories
- 🌍 **Cultural Sensitivity** with native Arabic support and Middle Eastern sensibilities
- 💎 **Gamified Growth System** with crystals, levels, and achievements
- 👥 **Community Features** including compatibility challenges for couples/friends
- 🎨 **Liquid Glassmorphic Design** throughout the entire platform
- 📱 **Mobile-First Design** with responsive navigation and PWA support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Supabase account
- OpenAI API key
- PayPal developer account (for subscriptions)

### Installation

1. **Clone and install dependencies**:
```bash
npm install --legacy-peer-deps
```

2. **Set up environment variables**:
```bash
cp .env.example .env
```

3. **Set up Supabase database**:
Run the SQL commands in `database/schema.sql` in your Supabase SQL editor

4. **Start development server**:
```bash
npm run dev
```

5. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## 💳 Subscription Tiers

- **Discovery Tier**: 10 free minutes for new users
- **Growth Tier**: $22 for 100 minutes  
- **Transformation Tier**: $222 for 1000 minutes

## 🏗️ Architecture

### Core Components

#### 🤖 AI Agent System
- **NewMe Agent**: Primary conversational AI with cultural adaptation
- **Real-time Speech-to-Speech**: WebRTC integration for natural conversations

#### 📊 Assessment Engine  
- **Free Assessments**: 5-6 assessments for visitors
- **Premium Assessments**: 20+ assessments for subscribers
- **Narrative Identity Exploration**: 8-question guided journey

#### 🎮 Gamification System
- **Crystal Economy**: Earn crystals for engagement and insights
- **Level Progression**: Unlock features and perks
- **Achievement System**: Meaningful milestones and badges

#### 👥 Community Features
- **Compatibility AI**: Couple's challenge with AI-guided questions
- **Community Connections**: Find and connect with other users

#### 🔧 Admin Panel
- **AI Provider Management**: Configure OpenAI, ElevenLabs, Deepgram, etc.
- **Environment Variables**: Secure .env editor with Vercel integration
- **Content Management**: Create assessments, challenges, and resources

## 📱 Mobile Support

#### Progressive Web App (PWA)
- Installable on iOS and Android
- Offline capabilities  
- Push notifications

#### Capacitor Integration
```bash
npm run mobile:build
```

## 🔐 Security Features

- **Row Level Security**: Database-level access control
- **Encrypted Storage**: Sensitive data encrypted at rest
- **API Key Management**: Secure storage and rotation

## 🌍 Cultural Sensitivity

### Arabic Support
- RTL text support
- Cultural adaptation in AI responses
- Islamic mindfulness practices
- Family-centered growth approaches

## 📈 Business Model

### Revenue Streams
- Subscription tiers (Discovery/Growth/Transformation)
- Premium assessments and content
- Advanced AI features

---

**Built with ❤️ for women's empowerment and transformation worldwide.**