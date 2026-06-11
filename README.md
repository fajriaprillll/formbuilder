# ⚡ FormCraft Engine v2.0

FormCraft is an ultra-premium, modern, dynamic, and full-stack drag-and-drop form building application. It empowers users to build high-converting, interactive forms in minutes, collect responses, and analyze metrics with ease. 

Built with a high-performance **Go/Fiber** backend, a sleek **Next.js 14** (App Router) frontend, and a robust **PostgreSQL** database.

---

## 🎨 Design & Key Features

- **Premium Glassmorphism UI**: Beautiful dark mode styled with Tailwind CSS, custom mesh gradients, and smooth Framer Motion micro-animations.
- **Visual Form Builder**: Visual canvas enabling real-time additions of input elements (text, text area, number, select, radio buttons, checkboxes, etc.) with dynamic property controls (labels, placeholders, required fields, etc.).
- **Live Previews**: Dynamic live form rendering route (`/f/[id]`) featuring client-side form validation and instant responses.
- **Analytics & Submissions Panel**: Tracks total forms, conversion rate, total views, and visualizes submitted data.
- **Auto-Provisioning DB Schema**: Automated database checks; automatically checks if PostgreSQL has the database, creates it if missing, and initializes schemas on startup.

---

## 🏛️ System Architecture

```mermaid
graph TD
    User([User Client]) <--> |Next.js Frontend | FE[React Components / Framer Motion]
    FE <--> |JSON API | BE[Go Fiber REST API]
    BE <--> |SQL / JSONB | DB[(PostgreSQL Database)]
```

### Key Technologies:
- **Frontend**: Next.js 14, React, Tailwind CSS, Lucide Icons, Framer Motion, TypeScript
- **Backend**: Go (Golang), Fiber v2 framework, sqlx
- **Database**: PostgreSQL (handling schemas and responses inside robust `JSONB` fields)

---

## 📂 Project Structure

```
formbuilder/
├── backend/                  # Go REST API
│   ├── db/                   # Database connections & schema migrator
│   ├── handlers/             # HTTP endpoint request handlers
│   ├── .env.example          # Environment configuration template
│   ├── go.mod / go.sum       # Go dependencies configuration
│   └── main.go               # Backend entrypoint
├── frontend/                 # Next.js frontend
│   ├── app/                  # App Router pages (f/[id], builder, responses)
│   ├── components/           # UI Components (Builder, FormRenderer, Canvas)
│   ├── types/                # TypeScript interfaces
│   ├── package.json          # Node dependencies configuration
│   └── tsconfig.json         # TypeScript configuration
├── start.bat                 # One-click startup script (Windows)
└── README.md                 # Project documentation
```

---

## 🚀 Getting Started

### 📋 Prerequisites

Before running the application, make sure you have:
1. **Node.js** (v18.x or later)
2. **Go** (v1.20 or later)
3. **PostgreSQL** (v15 or later) running on port `5432`

---

### 🛠️ Configuration

#### 1. Backend Environment Settings
Create a `.env` file inside the `backend` directory:
```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and verify your credentials:
```env
DATABASE_URL=postgres://postgres:YOUR_DB_PASSWORD@127.0.0.1:5432/formbuilder?sslmode=disable
PORT=8081
```

#### 2. Frontend Configuration
The frontend automatically proxies api requests to `http://localhost:8081` using the Next.js router configurations or directly requests local backend ports. Ensure you've run the installation inside the frontend:
```bash
cd frontend
npm install
```

---

### 🏃 Running the Application

#### Option A: One-Click Startup (Windows)
If you are running on Windows, simply double-click the **`start.bat`** script or execute it via terminal:
```cmd
.\start.bat
```
*This script automatically checks if PostgreSQL is running (and starts it if not), spins up the Fiber backend on port `8081`, and launches the Next.js development server on port `3000`.*

#### Option B: Manual Startup (Cross-Platform)

**Step 1: Start PostgreSQL**
Make sure PostgreSQL is running and a database user is available matching your backend `.env` variables.

**Step 2: Start the Go Backend**
```bash
cd backend
go run main.go
```
*The backend server will run on `http://localhost:8081`.*

**Step 3: Start the Next.js Frontend**
```bash
cd frontend
npm install
npm run dev
```
*The frontend development server will start on `http://localhost:3000`.*

---

## 📝 How to Use FormCraft

1. **Access the Dashboard**: Open your browser and navigate to [http://localhost:3000](http://localhost:3000).
2. **Create a New Form**: Click the **"New Form"** button, input a name (e.g. *"Newsletter Signup"*), and click **"Continue"**.
3. **Build your Schema**:
   - Select fields from the left palette (Text, Email, Textarea, Checkbox, etc.) to place them on the Canvas.
   - Click on any field on the Canvas to open the **Settings Panel** on the right.
   - Customize labels, set fields to required, configure placeholders, or add options (for dropdowns, radios, or checkbox groups).
   - Once satisfied, click **"Save Schema"** to synchronize it with the Go/PostgreSQL server.
4. **Publish & Share**:
   - Go back to the dashboard or click the link icon to visit `/f/[form-id]`.
   - Submit test inputs on the public route.
5. **View Submissions**:
   - Click the chart icon for your form on the dashboard to access the **Analytics & Responses** route.
   - Explore data breakdowns, view response counts, and inspect submitted payloads in real-time.
