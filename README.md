# Honda Motors – Dealership Web App 🚗

A full-stack car dealership website built as a 5th-semester Software Engineering / DBMS project.
Users can browse Honda models, build and price a car, book test drives, find dealerships and see their bookings.

**Live demo:** https://honda-motors-web-2fz8.vercel.app  <!-- change to your real link -->

![Screenshot](./public/screenshot.png) <!-- add a screenshot with this name -->

## ✨ Features

- **Models & details** – all cars come from the MySQL database (`/models`, `/vehicle/:id`)
- **Build & Price** – choose a model and paint color, see the price in PKR, send a quote to a dealer
- **Test drive booking** – saved in the database, linked to the user and the car
- **Dealership locator** – filter by city, see the location on Google Maps
- **Accounts** – signup and login with bcrypt-hashed passwords and JWT tokens
- **My Account** – a protected page listing the user's test drives and quotes (SQL JOINs)
- **Dark / light mode** – React Context, saved in localStorage
- **Responsive** – hamburger menu and one-column layout on phones
- **Input validation** – on both the browser and the server, with clear error messages

## 🛠️ Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router 7, Framer Motion, React Icons |
| Backend | Node.js, Express 5, mysql2, bcrypt, jsonwebtoken, dotenv |
| Database | MySQL |
| Hosting | Vercel (frontend), Railway (backend + MySQL) |

## 🗄️ Database

Tables: `users`, `vehicles`, `test_drives`, `quote_requests`, `dealerships`.
`test_drives` and `quote_requests` link to `users` and `vehicles` with foreign keys.
The full script is in [`server/schema.sql`](server/schema.sql).

## 🔌 API

| Method | Route | Login needed |
| --- | --- | --- |
| POST | `/api/signup` | no |
| POST | `/api/login` | no |
| GET | `/api/me` | yes |
| GET | `/api/vehicles` | no |
| GET | `/api/vehicles/:id` | no |
| POST | `/api/test-drives` | yes |
| GET | `/api/test-drives/mine` | yes |
| POST | `/api/quotes` | yes |
| GET | `/api/quotes/mine` | yes |
| GET | `/api/dealerships?city=` | no |
| GET | `/api/dealerships/cities` | no |

## 💻 Run it on your computer

You need **Node.js 20+** and **MySQL 8**.

```bash
# 1. Get the code
git clone https://github.com/<your-username>/honda-motors-web.git
cd honda-motors-web

# 2. Create the database (asks for your MySQL password)
mysql -u root -p < server/schema.sql

# 3. Start the backend
cd server
npm install
cp .env.example .env      # then open .env and fill in your MySQL password and a JWT_SECRET
npm start                 # runs on http://localhost:5000

# 4. Start the frontend (in a second terminal, from the project folder)
npm install
cp .env.example .env.local
npm run dev               # opens on http://localhost:5173
```

## 📁 Folder structure

```
honda-motors-web/
├── public/images/        car photos
├── server/               Express backend
│   ├── routes/           one file per group of API routes
│   ├── middleware/       requireAuth (checks the JWT token)
│   ├── db.js             MySQL connection pool
│   ├── validate.js       input checks
│   └── schema.sql        all tables + sample data
└── src/                  React frontend
    ├── components/       Navbar, Footer, cards, popups...
    ├── context/          Theme and Auth providers
    ├── hooks/            useVehicles
    ├── pages/            one folder per page
    └── styles/           light theme + phone rules
```
