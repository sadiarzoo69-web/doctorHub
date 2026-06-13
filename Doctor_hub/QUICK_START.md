# 🚀 Doctor Hub - Quick Start Guide

## 5-Minute Setup

### 1. **Start MySQL** (XAMPP)
```bash
# Windows: Open XAMPP Control Panel → Click Start for MySQL
# macOS/Linux: brew services start mysql
```

### 2. **Create Database**
```bash
# Option A: Command line
mysql -u root < database_schema.sql

# Option B: Go to http://localhost/phpmyadmin → Import database_schema.sql
```

### 3. **Install Backend Dependencies**
```bash
cd backend
npm install
```

### 4. **Start Server**
```bash
npm run dev
```

Expected Output:
```
✅ MySQL Database connected successfully!
🚀 Server running on http://localhost:5000
📚 API Documentation: http://localhost:5000/api/docs
```

---

## 🔐 Test Login Credentials

**Password for all users**: `123456`

### Patient
```
Email: patient1@doctorhub.com
Password: 123456
```

### Doctor
```
Email: dr.rajesh@doctorhub.com
Password: 123456
```

### Admin
```
Email: admin@doctorhub.com
Password: 123456
```

---

## 🧪 Quick API Test

### 1. Login & Get Token
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"patient1@doctorhub.com","password":"123456"}'
```

### 2. Copy the `token` from response

### 3. Get All Doctors
```bash
curl -X GET http://localhost:5000/api/doctors
```

### 4. Book Appointment
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "doctor_id": 1,
    "clinic_id": 1,
    "appointment_date": "2024-12-25",
    "appointment_time": "10:30",
    "symptoms": "Chest pain"
  }'
```

---

## 📊 Database Overview

### Tables Created (12 Total)
- ✅ users
- ✅ patients
- ✅ doctors
- ✅ appointments
- ✅ prescriptions
- ✅ medical_history (IMMUTABLE)
- ✅ payments
- ✅ assistants
- ✅ clinics
- ✅ doctor_schedules
- ✅ patient_reports
- ✅ audit_logs

---

## ✨ Key Features

✅ **User Management**: Register, Login, Profile Update
✅ **Doctor Search**: By disease, treatment type, or keywords
✅ **Appointment Booking**: With payment integration
✅ **Payment Verification**: Admin/Assistant verification system
✅ **Medical Records**: Immutable medical history (HIPAA compliant)
✅ **Prescriptions**: Doctor-added prescriptions (Read-only for patients)
✅ **Role-Based Access**: Patient, Doctor, Admin, Assistant, Super Admin

---

## 🔗 Important URLs

- **API Base URL**: `http://localhost:5000/api`
- **API Docs**: `http://localhost:5000/api/docs`
- **phpMyAdmin**: `http://localhost/phpmyadmin`
- **Postman Collection**: Import `Doctor-Hub-Postman-Collection.json`

---

## 📋 API Endpoints (Summary)

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get Profile
- `PUT /api/auth/profile` - Update Profile

### Doctors
- `GET /api/doctors` - All Doctors
- `GET /api/doctors/:id` - Single Doctor
- `GET /api/doctors/search?q=name` - Search
- `GET /api/doctors/disease/:disease` - By Disease
- `GET /api/doctors/treatment/:type` - By Type (Allopathic/Homeopathic/Herbal)

### Appointments
- `POST /api/appointments` - Book
- `GET /api/appointments/my-appointments` - My Appointments
- `DELETE /api/appointments/:id` - Cancel

### Payments
- `POST /api/payments/upload/:appointment_id` - Upload Screenshot
- `PUT /api/payments/verify/:payment_id` - Verify (Admin)
- `GET /api/payments/status/:appointment_id` - Status

### Medical History
- `POST /api/history` - Add (Doctor)
- `GET /api/history/my-history` - My History (Patient)
- `GET /api/history/patient/:id` - Patient History

### Prescriptions
- `POST /api/prescriptions` - Add (Doctor)
- `GET /api/prescriptions/my-prescriptions` - My Prescriptions (Patient)

---

## ❌ Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Port 5000 already in use | `netstat -ano \| findstr :5000` then kill process |
| Database connection failed | Check XAMPP MySQL is running |
| Cannot find module | `npm install` again |
| Token invalid | Re-login to get new token |
| CORS error | Check FRONTEND_URL in .env |

---

## 🎯 Workflow Example

1. **Register/Login** as Patient
   ```
   GET token from login
   ```

2. **Search Doctors**
   ```
   GET /api/doctors
   GET /api/doctors/disease/Asthma
   ```

3. **Book Appointment**
   ```
   POST /api/appointments with doctor_id, date, time
   ```

4. **Upload Payment**
   ```
   POST /api/payments/upload with screenshot
   ```

5. **Wait for Verification**
   ```
   Admin verifies payment
   PUT /api/payments/verify
   ```

6. **View Appointment**
   ```
   GET /api/appointments/my-appointments
   ```

7. **Check Medical History**
   ```
   GET /api/history/my-history
   ```

---

## 📝 Notes

- All passwords use bcryptjs hashing
- JWT tokens expire in 7 days
- Medical history cannot be deleted (HIPAA)
- Prescriptions are read-only for patients
- Appointments auto-check for slot conflicts
- Payment screenshot required for confirmation

---

## 🆘 Troubleshooting

### Check if server is running
```bash
curl http://localhost:5000
# Should return: {"success":true,"message":"Doctor Hub API is running!"}
```

### Check database connection
```bash
mysql -u root -e "USE doctor_hub_pro; SELECT COUNT(*) FROM users;"
```

### View logs
```bash
# Terminal will show error logs with details
```

### Reset database (if needed)
```bash
mysql -u root -e "DROP DATABASE doctor_hub_pro;"
mysql -u root < database_schema.sql
```

---

## 📞 Next Steps

1. ✅ Setup Complete!
2. 📱 Create React Frontend (Optional)
3. 🔗 Deploy to Production
4. 💳 Integrate Payment Gateway
5. 📧 Add Email Notifications

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Status**: Production Ready ✅
