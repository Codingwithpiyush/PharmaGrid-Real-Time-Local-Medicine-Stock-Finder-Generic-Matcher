# 💊 PharmaGrid — Real-Time Local Medicine Stock Finder & Generic Matcher

<div align="center">

![PharmaGrid Banner](https://img.shields.io/badge/PharmaGrid-Healthcare%20Platform-0ea5e9?style=for-the-badge&logo=medscape&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

<p align="center">
  <b>Bridging patients, pharmacies, and affordable healthcare with real-time inventory visibility and intelligent generic substitution matching.</b>
</p>

[Key Features](#-key-features) •
[System Architecture](#-system-architecture) •
[Tech Stack](#-tech-stack) •
[Quick Start](#-quick-start) •
[API Reference](#-api-endpoints) •
[Screenshots & Flow](#-core-user-journey) •
[Contributing](#-contributing)

---

</div>

## 📖 Overview

**PharmaGrid** is a full-stack digital health platform designed to solve one of healthcare's most frequent challenges: locating essential prescription and OTC medicines in local pharmacies without tedious physical visits or phone calls.

In addition to real-time local stock discovery, PharmaGrid features an intelligent **Generic Medicine Matcher** that detects bio-equivalent salt compositions and suggests lower-cost generic alternatives, empowering patients to save up to 70-80% on medical expenses.

---

## 🚀 Key Features

### 🔍 1. Real-Time Medicine Search & Discovery
- Fast search by brand name, salt/chemical composition, or manufacturer.
- Filter by dosage forms (tablets, syrups, injections, ointments) and prescription requirements.
- View detailed usage guides, potential side effects, and storage guidelines.

### 🔄 2. Generic Medicine Matcher (Cost Saver)
- Identifies active salts and matches branded drugs with certified generic bio-equivalents.
- Dynamic cost comparison display highlighting potential cost savings per unit or strip.
- Clear indications of active composition matching for safe consumer decisions.

### 📍 3. Local Pharmacy Stock & Proximity Finder
- Geolocation-based discovery of nearby licensed pharmacies carrying requested inventory.
- Real-time stock status (In Stock, Low Stock, Out of Stock) with live quantity counts.
- Pharmacy details: operational hours, address, phone contact, and turn-by-turn directions.

### 🔔 4. Stock Alerts & Notifications
- Subscribe to out-of-stock items with one click.
- Automatic alerts when a pharmacy nearby restocks subscribed items.

### 📄 5. Digital Prescription Upload & Verification
- Upload prescriptions in image or PDF formats directly via the portal.
- Pharmacist verification workflow with real-time status updates (Pending, Approved, Rejected).

### 🛒 6. Reservation & Seamless Checkout Flow
- **Store Pickup:** Reserve medicines at a specific pharmacy for instant counter pickup.
- **Home Delivery:** Add delivery address with address validation and estimated delivery windows.
- Real-time cart calculation and order tracking.

### 🔐 7. Security & User Management
- Stateless authentication powered by **JWT (JSON Web Tokens)** and **Spring Security**.
- Two-Factor / Email OTP verification for account confirmation and password resets.
- Role-based access control (Customers, Pharmacy Owners, System Administrators).
- Search history tracking and personalized favorite medicines/pharmacies list.

---

## 🏗️ System Architecture

```text
PharmaGrid-Project/
├── backend/                             # Spring Boot 3.4 RESTful API
│   ├── src/main/java/com/pharmagrid/pharmagrid/
│   │   ├── config/                      # Security & CORS configuration
│   │   ├── controller/                  # REST Controllers (Auth, Medicine, Pharmacy, etc.)
│   │   ├── dto/                         # Request & Response Data Transfer Objects
│   │   ├── entity/                      # JPA Database Entities
│   │   ├── repository/                  # Spring Data JPA Repositories
│   │   ├── security/                    # JWT Filters & Token Validation
│   │   └── service/                     # Business Logic Services
│   ├── src/main/resources/
│   │   └── application.properties       # DB & Server configuration
│   ├── pom.xml                          # Maven dependencies
│   └── mvnw / mvnw.cmd                  # Maven wrappers
│
├── frontend/                            # React 19 + TypeScript + Vite SPA
│   ├── src/
│   │   ├── assets/                      # Medicine imagery, icons & branding
│   │   ├── components/                  # UI Components (Navbar, Hero, Cards, Modals)
│   │   ├── context/                     # React Context (AuthContext)
│   │   ├── pages/                       # Application Views (Search, Details, Checkout, etc.)
│   │   ├── services/                    # Axios/Fetch API client integrations
│   │   ├── styles/                      # CSS design system & custom stylesheets
│   │   └── types/                       # TypeScript interfaces and models
│   ├── package.json                     # Dependencies & scripts
│   └── vite.config.ts                   # Vite configuration
│
├── .gitignore                           # Git ignore rules
└── README.md                            # Project documentation
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 (TypeScript)
- **Build Tool:** Vite 6
- **Icons:** Lucide React
- **Styles:** Custom Modular CSS with smooth glassmorphism, responsive grids, and micro-animations
- **State Management:** React Context API & Hooks

### Backend
- **Framework:** Spring Boot 3.4.5 (Java 17+)
- **Security:** Spring Security 6 with JWT Token Authentication
- **Data Persistence:** Spring Data JPA / Hibernate
- **Database:** PostgreSQL (with H2 / MySQL compatibility)
- **Validation:** Hibernate Validator / Jakarta Validation

---

## 🏁 Quick Start

### Prerequisites
- **Java Development Kit (JDK):** Version 17 or higher
- **Node.js:** Version 18.x or higher & `npm`
- **PostgreSQL:** Running instance with database `pharmagrid_db`
- **Git**

---

### 1. Database Setup
Create the PostgreSQL database:
```sql
CREATE DATABASE pharmagrid_db;
```

---

### 2. Backend Setup & Run

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Configure database credentials in `src/main/resources/application.properties` (or export environment variables):
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/pharmagrid_db
   spring.datasource.username=postgres
   spring.datasource.password=your_password
   server.port=8081
   app.jwt.secret=PharmaGridSuperSecretKeyForJwtTokenSigningMustBe32BytesLong!
   ```

3. Run the Spring Boot application using Maven:
   ```bash
   # Linux / macOS
   ./mvnw spring-boot:run

   # Windows
   .\mvnw.cmd spring-boot:run
   ```

Backend will start at: `http://localhost:8081`

---

### 3. Frontend Setup & Run

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables (optional, defaults to `http://localhost:8081`):
   ```bash
   # Copy example environment file
   cp .env.example .env
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```

Frontend will start at: `http://localhost:5173` (or port indicated by Vite).

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | Authenticate and obtain JWT token | Public |
| `POST` | `/api/auth/verify-otp` | Verify 6-digit OTP code | Public |
| `POST` | `/api/auth/resend-otp` | Resend verification OTP | Public |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Authenticated |

### 💊 Medicines & Generic Matching (`/api/medicines`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/medicines/search` | Search medicines by query string | Public |
| `GET` | `/api/medicines/{id}` | Get medicine detailed specification | Public |
| `GET` | `/api/medicines/generics/{salt}` | Find generic substitutes by chemical salt | Public |
| `GET` | `/api/medicines/popular` | Get trending / popular medicines | Public |

### 📍 Pharmacies & Inventory (`/api/pharmacies`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/pharmacies/nearby` | Find pharmacies within radius of lat/lng | Public |
| `GET` | `/api/pharmacies/{id}/inventory` | Check live stock levels for a pharmacy | Public |
| `POST` | `/api/inventory/update` | Update medicine stock (Pharmacist) | Pharmacist/Admin |

### 📋 Prescriptions & Orders (`/api/prescriptions`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/prescriptions/upload` | Upload new prescription file | Authenticated |
| `GET` | `/api/prescriptions/my-list` | View user uploaded prescriptions | Authenticated |
| `POST` | `/api/reservations/create` | Create medicine pickup reservation | Authenticated |

---

## 🗺️ Core User Journey

```text
[ Patient Searches Medicine / Scans Salt ]
                   │
                   ▼
     ┌─────────────────────────────┐
     │  View Medicine Information  │
     └─────────────┬───────────────┘
                   │
         ──────────┴──────────
        │                     │
        ▼                     ▼
[ Generic Substitute ]   [ Nearby Pharmacies ]
  Compare & Save $$$       Check Live Inventory
        │                     │
         ──────────┬──────────
                   │
                   ▼
     ┌─────────────────────────────┐
     │  Reserve or Order Delivery  │
     └─────────────┬───────────────┘
                   │
                   ▼
     [ Track Order / Pickup at Counter ]
```

---

## 🛡️ Security Best Practices
- Passwords hashed using standard cryptographic algorithms (`BCryptPasswordEncoder`).
- JWT tokens signed with SHA-256 HMAC secrets with 1-hour expiration.
- CORS policies configured for authorized frontend origin access.
- Input validation on all DTO payloads via `@Valid` and Jakarta constraints.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <sub>Developed with ❤️ by <a href="https://github.com/Codingwithpiyush">Piyush Munde</a> & Team</sub>
</div>
