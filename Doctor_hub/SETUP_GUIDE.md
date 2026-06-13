# Doctor Hub - Complete Setup Guide

## 🏥 Project Overview
Doctor Hub is a comprehensive healthcare consultation and patient history management system built with Node.js/Express and MySQL. It supports appointment booking, payment verification, medical history management, and prescription tracking.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Backend Setup](#backend-setup)
4. [Environment Configuration](#environment-configuration)
5. [API Documentation](#api-documentation)
6. [Testing](#testing)
7. [Deployment](#deployment)
8. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

### Required Software
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v5.7 or higher) - Use [XAMPP](https://www.apachefriends.org/)
- **npm** (comes with Node.js)
- **Postman** (for API testing) - [Download](https://www.postman.com/)

### System Requirements
- 2GB RAM minimum
- 500MB free disk space
- Windows/macOS/Linux

---

## 🗄️ Database Setup

### Step 1: Start XAMPP MySQL Server
1. Open **XAMPP Control Panel**
2. Click **Start** next to **MySQL**
3. Wait for "Running" status to appear (port 3306)

### Step 2: Create Database from Schema

#### Option A: Using Command Line
```bash
# Open MySQL command line (XAMPP bin folder)
mysql -u root -p < database_schema.sql
```

#### Option B: Using phpMyAdmin
1. Go to `http://localhost/phpmyadmin`
2. Click **Import** tab
3. Choose the `database_schema.sql` file
4. Click **Go**

#### Option C: Copy-Paste SQL
1. Open phpMyAdmin
2. Click **New** database
3. Name it: `doctor_hub_pro`
4. Click **Create**
5. Go to **SQL** tab
6. Copy-paste entire `database_schema.sql` content
7. Click **Go**

### Step 3: Verify Database Creation
```bash
mysql -u root
USE doctor_hub_pro;
SHOW TABLES;
```

You should see 12 tables created with sample data.

---

## ⚙️ Backend Setup

### Step 1: Install Dependencies
```bash
cd Doctor-Hub/backend
npm install
```

This will install all required packages:
- **express** - Web framework
- **mysql2** - MySQL driver
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **dotenv** - Environment variables
- **cors** - Cross-origin requests
- **helmet** - Security headers
- **morgan** - HTTP logging
- **express-validator** - Input validation

### Step 2: Verify Installation
```bash
npm list
```

### Step 3: Start Development Server
```bash
npm run dev
```

Expected Output:
```
🚀 Server running on http://localhost:5000
📚 API Documentation: http://localhost:5000/api/docs
🌍 Environment: development
✅ MySQL Database connected successfully!
```

---

## 🔧 Environment Configuration

### .env File Setup
The `.env` file is already created with default values. Here's what each variable means:

```
PORT=5000                              # Server port
NODE_ENV=development                   # Environment mode
DB_HOST=localhost                      # MySQL host
DB_USER=root                           # MySQL username
DB_PASSWORD=                           # MySQL password (empty for XAMPP default)
DB_NAME=doctor_hub_pro                 # Database name
JWT_SECRET=doctor_hub_super_secret_key_2024_healthcare_system
JWT_EXPIRE=7d                          # Token expiration
FRONTEND_URL=http://localhost:3000     # Frontend URL
BACKEND_URL=http://localhost:5000      # Backend URL
```

### For Production (Example)
```
PORT=5000
NODE_ENV=production
DB_HOST=your_db_host
DB_USER=db_user
DB_PASSWORD=strong_password_here
DB_NAME=doctor_hub_pro
JWT_SECRET=generate_random_secret_key
JWT_EXPIRE=7d
FRONTEND_URL=https://yourdomain.com
```

---

## 🔐 Sample User Credentials

All users have password: `123456`

### Admin Users
- **Email**: `superadmin@doctorhub.com` (Super Admin)
- **Email**: `admin@doctorhub.com` (Admin)

### Doctors
- **Email**: `dr.rajesh@doctorhub.com` (Cardiology - Allopathic)
- **Email**: `dr.priya@doctorhub.com` (Ayurveda - Herbal)
- **Email**: `dr.amit@doctorhub.com` (Homeopathy - Homeopathic)

### Patients
- **Email**: `patient1@doctorhub.com`
- **Email**: `patient2@doctorhub.com`

### Assistant
- **Email**: `priya.assistant@doctorhub.com`

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Response Format
All responses follow a standard format:
```json
{
  "success": true/false,
  "message": "Description",
  "data": {...},
  "errors": [...],
  "pagination": {...}
}
```

### Full API Documentation
Visit: `http://localhost:5000/api/docs`

---

## 🧪 Testing

### Option 1: Using Postman

1. **Create new Postman Workspace**
2. **Import Collection**: `Doctor-Hub-Postman-Collection.json`
3. **Configure Environment**:
   - URL: `http://localhost:5000`
   - Token: (will be filled after login)

### Option 2: Using cURL

#### Register as Patient
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "123456",
    "phone": "9876543210",
    "role": "patient"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient1@doctorhub.com",
    "password": "123456"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 7,
    "name": "Patient User 1",
    "email": "patient1@doctorhub.com",
    "phone": "9123456789",
    "role": "patient"
  }
}
```

#### Get All Doctors
```bash
curl -X GET http://localhost:5000/api/doctors
```

#### Search Doctors by Disease
```bash
curl -X GET "http://localhost:5000/api/doctors/disease/Asthma"
```

#### Book Appointment
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_id": 1,
    "clinic_id": 1,
    "appointment_date": "2024-12-25",
    "appointment_time": "10:30",
    "symptoms": "Chest pain and shortness of breath"
  }'
```

#### Upload Payment Screenshot
```bash
curl -X POST http://localhost:5000/api/payments/upload/1 \
  -H "Authorization: Bearer PATIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500,
    "transaction_id": "TXN123456789",
    "screenshot_path": "/uploads/payment_screenshot.jpg",
    "payment_method": "UPI"
  }'
```

#### Verify Payment (Admin)
```bash
curl -X PUT http://localhost:5000/api/payments/verify/1 \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "verified",
    "remarks": "Payment verified successfully"
  }'
```

---

## 📋 API Endpoints Summary

### Authentication Routes
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### Doctor Routes
- `GET /api/doctors` - Get all doctors (paginated)
- `GET /api/doctors/:id` - Get single doctor details
- `GET /api/doctors/search?q=query` - Search doctors
- `GET /api/doctors/disease/:disease` - Filter by disease
- `GET /api/doctors/treatment/:type` - Filter by treatment type
- `PUT /api/doctors/profile` - Update doctor profile
- `PUT /api/doctors/availability` - Toggle availability

### Appointment Routes
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/my-appointments` - Patient's appointments
- `GET /api/appointments/doctor-appointments` - Doctor's appointments
- `GET /api/appointments/:id` - Get single appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Payment Routes
- `POST /api/payments/upload/:appointment_id` - Upload payment screenshot
- `PUT /api/payments/verify/:payment_id` - Verify payment (Admin/Assistant)
- `GET /api/payments/status/:appointment_id` - Get payment status
- `GET /api/payments/pending` - Get pending payments (Admin)
- `GET /api/payments/history` - Get payment history

### Medical History Routes
- `POST /api/history` - Add medical history (Doctor)
- `GET /api/history/my-history` - Patient's medical history
- `GET /api/history/:id` - Get single history record
- `GET /api/history/patient/:patient_id` - Get patient's history
- `GET /api/history/doctor/:doctor_id` - Get doctor's patient history

### Prescription Routes
- `POST /api/prescriptions` - Add prescription (Doctor)
- `GET /api/prescriptions/my-prescriptions` - Patient's prescriptions
- `GET /api/prescriptions/:id` - Get single prescription
- `GET /api/prescriptions/appointment/:appointment_id` - Get appointment prescriptions

---

## 🔐 Authentication

All protected endpoints require JWT token in the header:

```
Authorization: Bearer <token>
```

Token is valid for 7 days. After expiration, user must login again.

---

## 🚀 Deployment

### For Heroku
```bash
# Create Procfile
echo "web: node server.js" > backend/Procfile

# Deploy
heroku create doctor-hub-app
git push heroku main
```

### For AWS/DigitalOcean
1. Upload code to server
2. Install Node.js and MySQL
3. Run: `npm install && npm run dev`
4. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "doctor-hub"
   pm2 save
   ```

---

## ❓ Troubleshooting

### Error: "Database connection failed"
**Solution**:
- Ensure XAMPP MySQL is running
- Check .env file has correct DB_HOST, DB_USER, DB_PASSWORD
- Verify database name is `doctor_hub_pro`

### Error: "Port 5000 already in use"
**Solution**:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

### Error: "Cannot find module"
**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

### MySQL Connection Timeout
**Solution**:
- Increase connection pool timeout in `config/db.js`
- Check firewall settings
- Restart MySQL service

### JWT Token Invalid
**Solution**:
- Token has 7-day expiration
- Ensure correct JWT_SECRET in .env
- Re-login to get new token

---

## 📞 Support

For issues or questions:
1. Check this documentation
2. Review error logs
3. Check MySQL connection
4. Verify .env file configuration

---

## ✨ Features Implemented

✅ User Authentication (Register/Login/Logout)
✅ Role-Based Access Control
✅ Doctor Search & Filtering
✅ Appointment Booking System
✅ Payment Verification System
✅ Medical History Management (IMMUTABLE)
✅ Prescription Management (IMMUTABLE)
✅ Assistant Management
✅ Clinic Management
✅ Schedule Management
✅ Audit Logging
✅ Input Validation
✅ Error Handling
✅ JWT Authentication
✅ Password Hashing
✅ Pagination
✅ Search Functionality

---

## 🎯 Next Steps

1. **Setup React Frontend** (Coming Soon)
2. **Deploy to Production**
3. **Setup Payment Gateway Integration**
4. **Add Email Notifications**
5. **Setup Analytics Dashboard**

---

Last Updated: December 2024
