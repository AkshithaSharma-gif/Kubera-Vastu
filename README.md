# KUBERA — VASTU CALCULATOR & TARABALAM RECOMMENDATION ENGINE (JavaScript / Node.js)

**Kubera** is a precision, calculation-sensitive full-stack Vastu calculator and dimension recommendation application migrated from Python/FastAPI/TypeScript to pure JavaScript (React, Vite, Tailwind CSS, Node.js, Express.js, and `decimal.js`).

> [!IMPORTANT]
> **Phase 1 Stateless Architecture**: Preserves KUBERA V1's exact stateless behavior (no database storage, accounts, or calculation history). No Python or FastAPI dependencies are required.

---

## CRITICAL: Fixed-Unit Calculation (No Unit Conversion)

- **No unit conversion** is performed; Length, Breadth, and Height use the calculator's single fixed dimension unit.
- All calculations evaluate directly from entered numerical values: `Area = Length × Breadth`.
- **Height** is collected and validated (`> 0`), and recorded in `inputs`, but is **not used** in any V1 formula or recommendation search.

---

## Technology Stack (Phase 1)

- **Frontend**: React 18, JavaScript (ES6+/JSX), Vite, Tailwind CSS, Lucide React
- **Backend**: Node.js, Express.js, JavaScript (ES6+), `decimal.js` (`precision: 28`, `ROUND_HALF_EVEN` with IBM Decimal exponent/scale preservation)
- **Testing**: Node.js built-in test runner (`node:test`), `supertest`

---

## Project Structure

```text
Kubera Vastu_MERN/
├── client/                      # React + Vite + Tailwind CSS frontend (JSX)
│   ├── src/
│   │   ├── components/
│   │   │   ├── CalculationDetails.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── InfoBanner.jsx
│   │   │   ├── InputForm.jsx
│   │   │   ├── ResultsDisplay.jsx
│   │   │   └── TarabalamRecommendations.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/                      # Node.js + Express.js stateless backend
│   ├── src/
│   │   ├── calculations/
│   │   │   ├── kubera.js
│   │   │   ├── mappings.js
│   │   │   ├── pyDecimal.js
│   │   │   ├── rounding.js
│   │   │   └── tarabalam.js
│   │   ├── controllers/calculatorController.js
│   │   ├── middleware/validateCalculation.js
│   │   ├── routes/calculatorRoutes.js
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── scripts/
│   └── dev.js                   # Single-command concurrent launcher
├── tests/
│   ├── unit/
│   └── integration/
├── documentation/
│   └── MIGRATION_REPORT.md
├── .env.example
├── .gitignore
└── package.json
```

---

## Installation & Setup

### Prerequisites
- Node.js 18+ (verified on Node.js v24.13.0) and npm

### Install Dependencies
```powershell
npm run install:all
```

---

## Running Kubera Locally (Single Command)

From the project root:

```powershell
npm run dev
```

*(or `npm start`, or `node scripts/dev.js`)*

This starts both servers concurrently:
- **Frontend UI**: `http://127.0.0.1:5173`
- **Backend API**: `http://127.0.0.1:8000`
- **Health Check**: `http://127.0.0.1:8000/api/health`

Press `Ctrl+C` in the terminal to stop both servers cleanly.

---

## Running Servers Individually

### 1. Backend Server
```powershell
npm --prefix server start
```

### 2. Frontend Development Server
```powershell
npm --prefix client run dev
```

### 3. Production Frontend Build
```powershell
npm run build
```

---

## API Endpoints

- `GET /` → `{ app, docs, api }`
- `GET /api/health` → `{ status: "ok", service: "Kubera V1 Vastu Calculator" }`
- `POST /api/calculate` → Accepts `{ length, breadth, height, nakshatra? }` (`length/breadth/height > 0`, `nakshatra` integer `1..27`, default `1`) and returns `{ inputs, calculations, details, nakshatra_name, vaaram_note, tarabalam, recommendations }`. Validation failures return HTTP `422`.

---

## Running Automated Tests

```powershell
npm test
```
