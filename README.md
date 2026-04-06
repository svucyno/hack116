# 🏥 Unified Healthcare Data Integration Platform (AI-Powered)

A scalable, AI-powered healthcare platform that integrates fragmented hospital systems into a unified, secure, and intelligent ecosystem using FHIR standards, OCR, and advanced AI insights.

---

## 🚀 Project Overview

This platform enables seamless management and sharing of patient medical records across different roles such as Admins, Doctors, Patients, and Lab Technicians.

It leverages:

* 📊 Structured healthcare data (FHIR)
* 🧠 AI-powered insights and summarization
* 📄 OCR-based report digitization
* 🔐 Secure role-based access control

---

## 🎯 Key Features

### 🔐 Authentication & Security

* Supabase Authentication (JWT-based)
* Role-Based Access Control (RBAC)
* Row-Level Security (RLS)
* Secure API endpoints

---

### 👥 Role-Based Dashboards

| Role               | Features                                |
| ------------------ | --------------------------------------- |
| **Admin**          | Manage users, assign roles, full access |
| **Doctor**         | View patients, reports, AI insights     |
| **Patient**        | View/download personal records          |
| **Lab Technician** | Upload reports, OCR scan                |

---

### 🧾 Patient Management

* Create & manage patient profiles
* Store data in **FHIR-compliant JSON**
* Assign patients to doctors

---

### 📄 Report Management

* Upload reports (PDF/Image)
* Store files in Supabase Storage
* Maintain metadata in PostgreSQL

---

### 🔍 OCR Integration

* Extract text using Tesseract OCR
* Clean and structure medical data
* Convert into FHIR Observation format

---

### 🧠 AI-Powered Features

* ✅ Report summarization (Doctor view)
* ✅ Patient-friendly explanations
* ✅ Risk detection (Diabetes, Cardiac, etc.)
* ✅ Trend analysis (time-series data)
* ✅ Report classification
* ✅ Smart alerts for abnormal values
* ✅ Natural language search → SQL

---

### 🔎 Smart Search & Filtering

* Search patients by name, condition, date
* AI-powered natural language queries

---

## 🧠 Tech Stack

### Frontend

* React (Hooks + Functional Components)
* Tailwind CSS
* Context API
* Axios
* Deployment: Vercel

### Backend

* Node.js
* Express.js

### Database & Services

* Supabase (PostgreSQL + Auth + Storage)
* Row-Level Security (RLS)

### AI & OCR

* OpenAI API (AI insights)
* Tesseract OCR

---

## 🏗️ System Architecture

Frontend (React - Vercel)
⬇
Backend API (Node.js - Render)
⬇
Supabase (DB + Auth + Storage)
⬇
FHIR Data Layer
⬇
OCR + AI Processing

---

## 🗄️ Database Schema

### users

* id
* email
* role

### patients

* id
* name
* age
* gender
* user_id
* fhir_json

### reports

* id
* patient_id
* uploaded_by
* file_url
* report_type
* extracted_text
* ai_summary
* created_at

---

## 📡 API Endpoints

### Auth

* POST `/auth/register`
* POST `/auth/login`

### Patients

* GET `/patients`
* GET `/patients/:id`
* POST `/patients`

### Reports

* POST `/reports/upload`
* GET `/reports/:patientId`

### AI

* POST `/ai/process-report`
* POST `/ai/summary`
* POST `/ai/risk-analysis`

---

## 📁 Project Structure

### Backend

```
backend/
  ├── routes/
  ├── controllers/
  ├── middleware/
  ├── services/
  ├── config/
  └── utils/
```

### Frontend

```
frontend/
  ├── components/
  ├── pages/
  ├── context/
  ├── services/
  └── hooks/
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/healthcare-platform.git
cd healthcare-platform
```

---

### 2️⃣ Backend Setup

```bash
cd backend
npm install
npm run dev
```

Create `.env`:

```
SUPABASE_URL=your_url
SUPABASE_KEY=your_key
OPENAI_API_KEY=your_key
PORT=5000
```

---

### 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

### 4️⃣ Supabase Setup

* Create project
* Add tables (users, patients, reports)
* Enable RLS policies
* Configure storage bucket

---

## 🔐 Security Features

* JWT Authentication
* Role-based middleware
* Supabase RLS enforcement
* Input validation
* Secure file handling

---

## 🤖 AI Workflow

Upload Report
⬇
OCR (Tesseract)
⬇
AI Processing (OpenAI)
⬇
FHIR Structuring
⬇
Store in DB
⬇
Display Insights

---

## 🚀 Deployment

| Service  | Platform |
| -------- | -------- |
| Frontend | Vercel   |
| Backend  | Render   |
| Database | Supabase |

---

## 🌟 Future Enhancements

* Voice-based report input 🎤
* AI chatbot assistant 🤖
* Real-time alerts 🔔
* Multi-language support 🌍
* Wearable device integration ⌚

---

## ⚠️ Disclaimer

This platform provides AI-assisted insights and is **not a substitute for professional medical advice**.

---

## 👨‍💻 Author

**Vamshi**
Full Stack Developer | AI Enthusiast

---

## ⭐ Support

If you like this project:

* ⭐ Star the repo
* 🍴 Fork it
* 🛠️ Contribute

---
