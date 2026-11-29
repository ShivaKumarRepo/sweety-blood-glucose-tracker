# Sweety – Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking web application that allows users to securely record, manage, and review their glucose readings.

Users can register and log in, record up to four glucose readings per day, view daily and monthly reports, visualize glucose trends, and export their reading history as a CSV file.

---

## Features

### Authentication

- User registration
- User login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API routes
- User-specific glucose data
- Secure logout

### Glucose Readings

Users can record up to four glucose readings per day:

1. Morning (fasting)
2. After breakfast
3. After lunch
4. After dinner

Each reading contains:

- Date
- Time slot
- Glucose value in mg/dl

Users can:

- Add readings
- View reading history
- Edit readings
- Delete readings
- Paginate through reading history
- Export readings as CSV

### Validation

The application validates glucose readings before saving them.

Rules include:

- Glucose value is required
- Glucose value must be a whole number
- Glucose value must be between 40 and 600 mg/dl
- Future dates are not allowed
- Only one reading is allowed for each time slot per day
- Maximum of four readings per day

Validation is performed on both the frontend and backend.

### Reports

The Reports page provides:

#### Daily Report

Displays statistics for the selected date:

- Highest glucose value
- Lowest glucose value
- Average glucose value
- Number of readings
- Individual readings by time slot

#### Month-to-Date Report

Displays statistics from the first day of the selected month through the selected date.

#### Previous Month Report

Displays statistics for the complete previous calendar month.

### Glucose Trend Chart

Daily glucose readings are displayed using a line chart to make it easier to visualize glucose changes across the four daily time slots.

The chart is implemented using Recharts.

### CSV Export

Users can download their glucose reading history as a CSV file.

The exported file contains:

- Date
- Time Slot
- Glucose Value (mg/dl)

### Dashboard

The dashboard provides a quick overview of:

- Today's number of readings
- Today's average glucose value
- Logged-in user information
- Quick access to add a new reading

---

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Tailwind CSS
- Recharts

### Backend

- Node.js
- Express.js
- Prisma ORM
- JWT
- bcrypt

### Database

- PostgreSQL

### Testing

- Jest
- Supertest

---

## Project Structure

```text
sweety-blood-glucose-tracker/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── README.md
└── .gitignore
```

---

# Getting Started

## Prerequisites

Make sure the following are installed:

- Node.js 20 or later
- npm
- PostgreSQL
- Git

---

## 1. Clone the Repository

```bash
git clone https://github.com/ShivaKumarRepo/sweety-blood-glucose-tracker.git
```

Move into the project:

```bash
cd sweety-blood-glucose-tracker
```

---

# Backend Setup

## 2. Install Backend Dependencies

Move into the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

---

## 3. Create PostgreSQL Database

Create a PostgreSQL database named:

```text
sweety_db
```

You can create the database using pgAdmin or PostgreSQL command-line tools.

---

## 4. Configure Backend Environment Variables

Create:

```text
server/.env
```

You can copy the values from:

```text
server/.env.example
```

Example:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_db?schema=public"
JWT_SECRET=YOUR_SECURE_JWT_SECRET
JWT_EXPIRES_IN=1d
```

Replace:

```text
YOUR_PASSWORD
```

with your PostgreSQL password.

Replace:

```text
YOUR_SECURE_JWT_SECRET
```

with a secure JWT secret.

A random JWT secret can be generated using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

> Do not commit the `.env` file or real credentials to GitHub.

---

## 5. Run Prisma Migration

Run:

```bash
npx prisma migrate dev
```

This creates the required database tables.

If you want to generate the Prisma client separately:

```bash
npx prisma generate
```

---

## 6. Seed Demo Data

The project includes a seed script that creates a demo user and sample glucose readings.

Run:

```bash
npm run seed
```

Demo credentials:

```text
Email: demo@example.com
Password: Demo@12345
```

The seed data contains glucose readings across multiple dates so that daily, month-to-date, previous-month reports, charts, and pagination can be tested.

---

## 7. Start Backend Server

Run:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

API base URL:

```text
http://localhost:5000/api
```

---

# Frontend Setup

Open another terminal.

Move into the client directory from the project root:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

---

## 8. Configure Frontend Environment Variables

Create:

```text
client/.env
```

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

A sample configuration is available in:

```text
client/.env.example
```

---

## 9. Start Frontend

Run:

```bash
npm run dev
```

Vite will display the local frontend URL, typically:

```text
http://localhost:5173
```

Open it in your browser.

---

# Demo Login

After running the seed script, use:

```text
Email: demo@example.com
Password: Demo@12345
```

You can also create a new account from the registration page.

---

# API Endpoints

## Authentication

| Method | Endpoint             | Description            |
| ------ | -------------------- | ---------------------- |
| POST   | `/api/auth/register` | Register new user      |
| POST   | `/api/auth/login`    | Login user             |
| GET    | `/api/auth/me`       | Get authenticated user |

Protected endpoints require:

```text
Authorization: Bearer <JWT_TOKEN>
```

---

## Glucose Readings

| Method | Endpoint                   | Description            |
| ------ | -------------------------- | ---------------------- |
| POST   | `/api/readings`            | Create reading         |
| GET    | `/api/readings`            | Get user's readings    |
| GET    | `/api/readings/:id`        | Get a reading          |
| PUT    | `/api/readings/:id`        | Update a reading       |
| DELETE | `/api/readings/:id`        | Delete a reading       |
| GET    | `/api/readings/export/csv` | Export readings as CSV |

Pagination is supported using query parameters:

```text
GET /api/readings?page=1&limit=10
```

Example pagination response:

```json
{
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 32,
    "totalPages": 4,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

## Reports

```text
GET /api/reports?date=2026-11-29
```

The Reports API returns:

- Daily statistics
- Daily readings
- Month-to-date statistics
- Previous-month statistics

Example:

```json
{
  "success": true,
  "selectedDate": "2026-11-29",
  "daily": {
    "highest": 145,
    "lowest": 95,
    "average": 122.5,
    "count": 4
  }
}
```

---

# Reading Validation

A glucose reading must follow these rules:

### Missing Value

```text
Please enter a glucose value.
```

### Invalid Range

Values must be whole numbers between:

```text
40 – 600 mg/dl
```

### Duplicate Time Slot

Only one reading can exist for the same user, date, and time slot.

For example:

```text
You already have an After lunch reading for this date.
```

### Maximum Daily Readings

A user can record a maximum of:

```text
4 readings per day
```

### Future Date

Future dates are not allowed.

---

# Time Slots

The following time slots are supported:

| Value             | Display           |
| ----------------- | ----------------- |
| `MORNING_FASTING` | Morning (fasting) |
| `AFTER_BREAKFAST` | After breakfast   |
| `AFTER_LUNCH`     | After lunch       |
| `AFTER_DINNER`    | After dinner      |

---

# Reports Calculation

### Daily

Statistics are calculated using readings from the selected date.

### Month-to-Date

Statistics are calculated from:

```text
First day of selected month → Selected date
```

### Previous Month

Statistics are calculated for the entire previous calendar month.

### Average

Average glucose values are rounded to one decimal place.

Example:

```text
95 + 145 + 130 + 120 = 490

490 / 4 = 122.5 mg/dl
```

---

# CSV Export

The CSV export contains:

```csv
Date,Time Slot,Glucose Value (mg/dl)
2026-11-29,MORNING_FASTING,95
2026-11-29,AFTER_BREAKFAST,145
2026-11-29,AFTER_LUNCH,130
2026-11-29,AFTER_DINNER,120
```

The exported data belongs only to the currently authenticated user.

---

# Security

The application implements the following security measures:

- Passwords are hashed using bcrypt
- JWT authentication is required for protected APIs
- Users can access only their own glucose readings
- Reading ownership is checked during read, update, and delete operations
- Database constraints prevent duplicate time-slot readings
- Environment secrets are stored outside source control
- Protected frontend routes require authentication

---

# Testing

Backend tests use:

- Jest
- Supertest

Run tests from the server directory:

```bash
npm test
```

Tests should cover important functionality such as:

- User registration
- User login
- Authentication protection
- Reading creation
- Reading validation
- Duplicate time-slot prevention
- Daily reading limits
- User data isolation
- Reading updates
- Reading deletion
- Report calculations

---

# Screenshots

Screenshots can be added to a `screenshots` directory in the project root.

Recommended screenshots:

```text
screenshots/
├── login.png
├── dashboard.png
├── readings.png
└── reports.png
```

Then they can be included here:

### Login

```text
Add login screenshot here
```

### Dashboard

```text
Add dashboard screenshot here
```

### Readings

```text
Add readings screenshot here
```

### Reports

```text
Add reports screenshot here
```

---

# Assumptions

The following assumptions were made while implementing the application:

1. Each user can record a maximum of four glucose readings per calendar day.
2. Each daily time slot can contain only one reading.
3. Glucose values must be whole numbers between 40 and 600 mg/dl.
4. Users cannot create readings for future dates.
5. Month-to-date reports start from the first day of the selected month and end on the selected date.
6. Monthly reports represent the complete calendar month immediately before the selected month.
7. Users can access only their own readings.
8. The application is designed as a glucose tracking application and does not provide medical diagnosis or treatment recommendations.

---

# Future Improvements

Possible future improvements include:

- Doctor or healthcare professional role
- Patient-doctor data sharing
- Advanced glucose trend analytics
- Custom date-range reports
- PDF report generation
- Email report sharing
- Reminder notifications
- Redis caching
- Background jobs using BullMQ
- Docker-based deployment
- Additional frontend and integration tests
- Accessibility improvements
- Mobile application support

---

# Bonus Features Implemented

The project includes additional features beyond the core requirements:

- Glucose trend visualization using Recharts
- Server-side pagination
- Dashboard statistics
- Demo database seed data
- Responsive user interface

---

# Author

**Shiva Kumar**

Full Stack Developer

Technologies used in this project include React, Node.js, Express, PostgreSQL, Prisma, Tailwind CSS, JWT, and Recharts.

---

## Disclaimer

Sweety is a software demonstration project for tracking blood glucose readings. It is not intended to provide medical advice, diagnosis, or treatment.
