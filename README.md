# 🧠 SignOS AI

La plataforma de inteligencia artificial más avanzada de Latinoamérica para personas sordas.

## 🚀 Features

- ✅ Speech to Text (Voz a texto)
- ✅ Text to Speech (Texto a voz)
- ✅ Sign Language Detection (Señas a texto)
- ✅ Text to Sign Language (Texto a señas con avatar 3D)
- ✅ Video Translator (Traducción de videos)
- ✅ Document Translator (Traducción de documentos)
- ✅ Live Meeting Translator (Reuniones en vivo)
- ✅ AI Chat Assistant (Asistente IA especializado)
- ✅ Emergency Mode (Modo emergencia)
- ✅ Employment Platform (Bolsa de trabajo)

## 🛠️ Tech Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, Prisma
- **Database:** PostgreSQL, Redis
- **AI:** OpenAI, Anthropic, Deepgram, ElevenLabs
- **Infrastructure:** Docker, Kubernetes, GitHub Actions
- **Auth:** NextAuth.js
- **Payments:** Stripe

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/signos-ai/platform.git
cd platform

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Run database migrations
npm run db:migrate

# Start development server
npm run dev