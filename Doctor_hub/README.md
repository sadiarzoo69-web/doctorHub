# 🏥 Doctor Hub - Healthcare Consultation System

> A production-ready healthcare consultation and patient history management system built with Node.js, Express, and MySQL

![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [System Architecture](#-system-architecture)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [User Roles & Permissions](#-user-roles--permissions)
- [Key Features](#-key-features-deep-dive)
- [Security Features](#-security-features)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## ⚡ Features

### Core Features
- 🔐 **Advanced Authentication** - JWT + bcryptjs password hashing
- 👥 **Multi-Role System** - Patient, Doctor, Admin, Assistant, Super Admin
- 🩺 **Doctor Management** - Search, filter by disease/treatment type
- 📅 **Appointment System** - Booking with conflict detection
- 💳 **Payment Integration** - Screenshot upload & verification
- 📝 **Medical Records** - Immutable medical history (HIPAA compliant)
- 💊 **Prescription System** - Doctor-managed, patient read-only
- 🔍 **Advanced Search** - Search doctors by name, disease, specialization
- 📊 **Dashboard** - Role-based dashboards for different users
- 🎯 **Clinic Management** - Multiple clinics per doctor
- ⏰ **Schedule Management** - Doctor availability & schedules

### Additional Features
- ✅ Input validation & sanitization
- ✅ Error handling & logging
- ✅ Pagination for large datasets
- ✅ Audit logging for compliance
- ✅ CORS support for frontend integration
- ✅ Environment-based configuration
- ✅ Database connection pooling
- ✅ Transaction support for data consistency

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js (v14+)
- **Framework**: Express.js 5.x
- **Database**: MySQL 5.7+
- **Authentication**: JWT + bcryptjs
- **Validation**: express-validator
- **Logging**: Morgan
- **Security**: Helmet, CORS

### Database
- **Primary DB**: MySQL with connection pooling
- **Tables**: 12 main tables + audit logging
- **Constraints**: UNIQUE, FOREIGN KEY, TRIGGERS
- **Features**: Transactions, views, triggers

### Development Tools
- **Package Manager**: npm
- **Process Manager**: nodemon (dev), PM2 (production)
- **API Testing**: Postman
- **Version Control**: Git

---

## 🚀 Quick Start

### Prerequisites
- Node.js v14+ ([Download](https://nodejs.org/))
- MySQL 5.7+ ([XAMPP](https://www.apachefriends.org/))
- npm (comes with Node.js)

### Step 1: Setup Database
```bash
# Start MySQL (XAMPP)
# Windows: Open XAMPP Control Panel → Start MySQL
# Then import database schema

mysql -u root < database_schema.sql
```

### Step 2: Install Dependencies
```bash
cd backend
npm install
```

### Step 3: Configure Environment
```bash
# .env file is already set up with defaults
# Update if using different database credentials
cat .env
```

### Step 4: Start Server
```bash
npm run dev
```

### Step 5: Test API
```bash
curl http://localhost:5000/api/docs
```

✅ **Done!** Server running on http://localhost:5000

For detailed setup, see [SETUP_GUIDE.md](SETUP_GUIDE.md) or [QUICK_START.md](QUICK_START.md)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────┐
│          Frontend (React.js)                │
│  (Will be added - Optional)                 │
└────────────┬────────────────────────────────┘
             │ HTTPS/REST API
┌────────────▼────────────────────────────────┐
│      API Server (Express.js)                │
│  - Routes & Controllers                     │
│  - Authentication & Authorization           │
│  - Validation & Error Handling              │
└────────────┬────────────────────────────────┘
             │ SQL Queries
┌────────────▼────────────────────────────────┐
│   Database Layer (MySQL)                    │
│  - Users, Doctors, Patients                 │
│  - Appointments, Prescriptions              │
│  - Medical History, Payments                │
│  - Audit Logs                               │
└─────────────────────────────────────────────┘
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected endpoints require JWT token:
```
Authorization: Bearer <token>
```

### Response Format
```json
{
  "success": true/false,
  "message": "Description",
  "data": {...},
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalRecords": 50,
    "limit": 10
  }
}
```

### Full Endpoint List

#### Authentication (6 endpoints)
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login & get JWT
- `GET /auth/me` - Get current profile
- `PUT /auth/profile` - Update profile
- `POST /auth/change-password` - Change password
- `POST /auth/logout` - Logout

#### Doctors (7 endpoints)
- `GET /doctors` - Get all doctors (paginated)
- `GET /doctors/:id` - Get single doctor
- `GET /doctors/search?q=name` - Search doctors
- `GET /doctors/disease/:disease` - Filter by disease
- `GET /doctors/treatment/:type` - Filter by treatment type
- `PUT /doctors/profile` - Update doctor profile
- `PUT /doctors/availability` - Toggle availability

#### Appointments (5 endpoints)
- `POST /appointments` - Book appointment
- `GET /appointments/my-appointments` - Get my appointments
- `GET /appointments/doctor-appointments` - Get doctor's appointments
- `GET /appointments/:id` - Get single appointment
- `DELETE /appointments/:id` - Cancel appointment

#### Payments (5 endpoints)
- `POST /payments/upload/:appointment_id` - Upload payment screenshot
- `PUT /payments/verify/:payment_id` - Verify payment (Admin)
- `GET /payments/status/:appointment_id` - Get payment status
- `GET /payments/pending` - Get pending payments (Admin)
- `GET /payments/history` - Get payment history (Patient)

#### Medical History (6 endpoints)
- `POST /history` - Add medical history (Doctor)
- `GET /history/my-history` - Get my history (Patient)
- `GET /history/:id` - Get single record
- `GET /history/patient/:id` - Get patient history
- `GET /history/doctor/:id` - Get doctor's patient history
- `GET /history/admin/all` - Get all history (Admin)

#### Prescriptions (5 endpoints)
- `POST /prescriptions` - Add prescription (Doctor)
- `GET /prescriptions/my-prescriptions` - Get my prescriptions
- `GET /prescriptions/:id` - Get single prescription
- `GET /prescriptions/appointment/:id` - Get appointment prescriptions

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed API documentation with examples.

---

## 🗄️ Database Schema

### Core Tables (12)

1. **users** - User accounts with roles
2. **patients** - Patient profile data
3. **doctors** - Doctor information & ratings
4. **appointments** - Appointment bookings
5. **prescriptions** - Medicine prescriptions (IMMUTABLE)
6. **medical_history** - Patient medical records (IMMUTABLE)
7. **payments** - Payment tracking & verification
8. **assistants** - Doctor assistants
9. **clinics** - Clinic information
10. **doctor_schedules** - Doctor availability
11. **patient_reports** - Medical reports (IMMUTABLE)
12. **audit_logs** - Compliance tracking

### Key Constraints

- **Medical History**: Cannot be deleted (Database trigger)
- **Prescriptions**: Cannot be deleted (Database trigger)
- **Reports**: Cannot be deleted (Database trigger)
- **Appointments**: UNIQUE constraint on (doctor_id, date, time)

---

## 👥 User Roles & Permissions

### Patient
- ✅ Register/Login
- ✅ Search doctors
- ✅ Book appointments
- ✅ Upload payment screenshot
- ✅ View own medical history (READ-ONLY)
- ✅ View own prescriptions (READ-ONLY)
- ✅ View appointment history

### Doctor
- ✅ Register/Login
- ✅ Manage own profile
- ✅ View patient appointments
- ✅ Add medical history records
- ✅ Add prescriptions
- ✅ Toggle availability
- ✅ View own clinics & schedules

### Assistant
- ✅ Verify payments
- ✅ View pending payments
- ✅ View doctor appointments
- ✅ Access doctor's patient records

### Admin
- ✅ All assistant permissions
- ✅ Manage doctors
- ✅ View system audit logs
- ✅ Verify/reject payments

### Super Admin
- ✅ All permissions
- ✅ Manage admins
- ✅ System configuration
- ✅ Full audit access

---

## 🔑 Key Features Deep Dive

### 1. Medical History (IMMUTABLE)
- ✅ Cannot be deleted (Database trigger prevents deletion)
- ✅ Cannot be modified after creation
- ✅ HIPAA compliant
- ✅ Audit trail maintained
- ✅ Doctor-only write access

### 2. Appointment Workflow
```
Patient Books → Payment Pending
                    ↓
           Upload Screenshot
                    ↓
           Payment Uploaded
                    ↓
        Admin Verifies → Verified/Rejected
                    ↓
              Confirmed
                    ↓
              Completed
```

### 3. Payment Verification
- Patient uploads screenshot after booking
- Status: pending → verified/rejected → completed
- Admin/Assistant verifies manually
- Appointment confirmed only after verification

### 4. Doctor Search
- Search by doctor name
- Filter by disease type
- Filter by treatment type (Allopathic/Homeopathic/Herbal)
- Sort by rating & patients

### 5. Advanced Validation
- Email uniqueness check
- Password strength validation
- Appointment conflict detection
- Time slot validation (no past bookings)
- Permission-based access control

---

## 🔐 Security Features

### Authentication & Authorization
- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs (10 rounds)
- ✅ Role-based access control (RBAC)
- ✅ 7-day token expiration
- ✅ Bearer token in Authorization header

### Data Protection
- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation & sanitization
- ✅ CORS configuration for frontend
- ✅ Helmet security headers
- ✅ Error message sanitization

### Compliance
- ✅ HIPAA-like medical record immutability
- ✅ Audit logging for all sensitive operations
- ✅ Transaction support for data consistency
- ✅ Database triggers for constraint enforcement
- ✅ Write-once medical records

### API Security
- ✅ Rate limiting ready (use reverse proxy)
- ✅ Input length validation
- ✅ Parameter type checking
- ✅ Permission verification before operations

---

## 🧪 Testing

### Using Postman
1. Import `Doctor-Hub-Postman-Collection.json`
2. Set base URL: `http://localhost:5000`
3. Login to get JWT token
4. Test all endpoints

### Using cURL
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient1@doctorhub.com","password":"123456"}'

# Get doctors
curl -X GET http://localhost:5000/api/doctors

# Book appointment (with token)
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{...}'
```

### Test Data
- **User Password**: `123456` (all users)
- **Patient Email**: `patient1@doctorhub.com`
- **Doctor Email**: `dr.rajesh@doctorhub.com`
- **Admin Email**: `admin@doctorhub.com`

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed testing guide.

---

## 🚀 Deployment

### Heroku
```bash
heroku create doctor-hub
heroku addons:create cleardb:mysql:free
git push heroku main
```

### AWS/DigitalOcean
```bash
# Install dependencies
npm install -g pm2
npm install

# Start with PM2
pm2 start server.js --name doctor-hub
pm2 save
pm2 startup
```

### Docker (Coming Soon)
```bash
docker build -t doctor-hub .
docker run -p 5000:5000 doctor-hub
```

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed deployment instructions.

---

## ❓ Troubleshooting

### Database Connection Failed
```bash
# Check if MySQL is running
# Windows: Start XAMPP MySQL
# macOS: brew services start mysql
# Verify .env database credentials
```

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

### Module Not Found
```bash
rm -rf node_modules package-lock.json
npm install
```

### Token Invalid/Expired
```bash
# Re-login to get new token
# Tokens expire every 7 days
```

For more troubleshooting, see [SETUP_GUIDE.md](SETUP_GUIDE.md#troubleshooting)

---

## 📦 Project Structure

```
Doctor-Hub/
├── backend/
│   ├── config/
│   │   └── db.js              # MySQL connection
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   ├── appointmentController.js
│   │   ├── paymentController.js
│   │   ├── historyController.js
│   │   └── prescriptionController.js
│   ├── middleware/            # Custom middleware
│   │   ├── authMiddleware.js
│   │   └── validationMiddleware.js
│   ├── routes/                # API routes
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── historyRoutes.js
│   │   └── prescriptionRoutes.js
│   ├── utils/
│   │   └── helpers.js         # Utility functions
│   ├── .env                   # Environment variables
│   ├── server.js              # Express app entry point
│   ├── package.json           # Dependencies
│   └── node_modules/          # Installed packages
├── database_schema.sql        # Database schema
├── Doctor-Hub-Postman-Collection.json
├── SETUP_GUIDE.md            # Detailed setup
├── QUICK_START.md            # 5-minute setup
└── README.md                 # This file
```

---

## 📝 Sample .env Configuration

```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=doctor_hub_pro
JWT_SECRET=doctor_hub_super_secret_key_2024
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
```

---

## 🔄 Workflow Example

### 1. Patient Registration & Login
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "role": "patient"
}

POST /api/auth/login
{
  "email": "john@example.com",
  "password": "123456"
}
```

### 2. Search Doctors
```json
GET /api/doctors/disease/Asthma
GET /api/doctors/treatment/Allopathic
GET /api/doctors/search?q=Rajesh
```

### 3. Book Appointment
```json
POST /api/appointments
{
  "doctor_id": 1,
  "clinic_id": 1,
  "appointment_date": "2024-12-25",
  "appointment_time": "10:30",
  "symptoms": "Chest pain"
}
```

### 4. Upload Payment
```json
POST /api/payments/upload/1
{
  "amount": 500,
  "transaction_id": "TXN123",
  "screenshot_path": "/path/to/screenshot.jpg"
}
```

### 5. Payment Verification (Admin)
```json
PUT /api/payments/verify/1
{
  "status": "verified",
  "remarks": "Payment verified"
}
```

### 6. Add Medical History (Doctor)
```json
POST /api/history
{
  "patient_id": 1,
  "appointment_id": 1,
  "history_type": "visit",
  "title": "Checkup",
  "description": "Patient has chest pain"
}
```

### 7. Add Prescription (Doctor)
```json
POST /api/prescriptions
{
  "appointment_id": 1,
  "patient_id": 1,
  "medicine_name": "Aspirin",
  "dosage": "500mg",
  "frequency": "Twice daily",
  "duration": "7 days"
}
```

---

## 🎯 Future Enhancements

- [ ] React.js Frontend
- [ ] Mobile App (React Native)
- [ ] Real-time Chat
- [ ] Video Consultation
- [ ] Payment Gateway Integration (Razorpay/Stripe)
- [ ] Email Notifications
- [ ] SMS Reminders
- [ ] Analytics Dashboard
- [ ] AI Doctor Recommendations
- [ ] Telemedicine Integration

---

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 💬 Support & Contact

- 📧 Email: support@doctorhub.com
- 💬 Discord: [Join Community](https://discord.gg/doctorhub)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/doctor-hub/issues)
- 📖 Docs: [Full Documentation](SETUP_GUIDE.md)

---

## ⭐ Show Your Support

If this project helped you, please give it a ⭐ on GitHub!

---

## 👨‍💻 Author

**Doctor Hub Team**

- Lead Developer: [@YourName]
- Contribution Guide: See [CONTRIBUTING.md]

---

## 📋 Changelog

### v1.0.0 (2024-12-20)
- ✅ Initial release
- ✅ All core features implemented
- ✅ Production-ready backend
- ✅ Complete API documentation
- ✅ Database schema with 12 tables

### v0.9.0 (Beta)
- 🔄 Beta testing phase

---

**Last Updated**: December 20, 2024  
**Status**: ✅ Production Ready  
**Maintained**: Yes
