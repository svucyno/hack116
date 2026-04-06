# MedConnect - AI-Powered Healthcare Platform

A production-ready healthcare data integration platform with FHIR compliance, AI-powered insights, and role-based access control.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account (free tier)
- OpenAI API key

### 1. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Go to SQL Editor and run the contents of `medconnect-backend/supabase-schema.sql`
3. Go to Settings → API to get:
   - Project URL
   - anon key (public)
   - service_role key (keep secret!)

### 2. Backend Setup

```bash
cd medconnect-backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Fill in your credentials:
# SUPABASE_URL=your_supabase_url
# SUPABASE_ANON_KEY=your_anon_key
# OPENAI_API_KEY=your_openai_key

# Start development server
npm run dev
```

Backend runs at: http://localhost:5000

### 3. Frontend Setup

```bash
cd medconnect-frontend

# Install dependencies
npm install

# Create .env.local file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm start
```

Frontend runs at: http://localhost:3000

## 🔐 Default Roles

After registration, users can select:
- **Patient**: View own records
- **Doctor**: Manage patients and reports
- **Lab Technician**: Upload and process reports

Admin role must be manually assigned in Supabase users table.

## 📁 Project Structure

```
medconnect-backend/
├── config/          # Configuration (Supabase, OpenAI)
├── controllers/     # Request handlers
├── middleware/     # Auth & RBAC middleware
├── routes/         # API routes
├── services/       # AI & OCR services
├── server.js       # Express app entry
└── supabase-schema.sql

medconnect-frontend/
├── src/
│   ├── components/  # Reusable UI components
│   ├── context/     # Auth context
│   ├── pages/       # Page components
│   ├── services/    # API service layer
│   ├── App.js       # Router configuration
│   └── index.js     # Entry point
└── public/
```

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | Login user |
| `/api/patients` | GET | List patients |
| `/api/patients` | POST | Create patient |
| `/api/patients/:id` | GET | Get patient details |
| `/api/reports/upload` | POST | Upload report |
| `/api/reports/patient/:id` | GET | Get patient reports |
| `/api/ai/process-report` | POST | Process with OCR+AI |
| `/api/ai/summary/:id` | GET | Get patient summary |
| `/api/dashboard` | GET | Dashboard stats |

## 🎨 Tech Stack

- **Frontend**: React, Tailwind CSS, Axios, React Router
- **Backend**: Node.js, Express, Supabase
- **AI/OCR**: Tesseract.js, OpenAI GPT-4
- **Database**: PostgreSQL (Supabase)
- **Storage**: Supabase Storage
- **Auth**: Supabase Auth (JWT)

## 📦 Deployment

### Backend (Render)
1. Connect GitHub repository
2. Set environment variables
3. Build command: `npm install`
4. Start command: `node server.js`

### Frontend (Vercel)
1. Import GitHub repository
2. Set environment variable: `REACT_APP_API_URL`
3. Deploy automatically

## ⚠️ Security Notes

- Never commit `.env` files
- RLS policies are enabled on all tables
- JWT tokens are validated on protected routes
- Service role key should only be used server-side

## 📄 License

MIT