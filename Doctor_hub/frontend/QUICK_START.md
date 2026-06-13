# Doctor Hub Frontend - Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Prerequisites
- ✅ Node.js v16+ installed
- ✅ Backend API running on `http://localhost:5000`
- ✅ MySQL database with sample data loaded

### Step 2: Install Dependencies
```bash
cd frontend
npm install
```

### Step 3: Start Development Server
```bash
npm run dev
```

✅ Frontend running on `http://localhost:3000`

---

## 🧪 Quick Test

### Login as Patient
1. Open http://localhost:3000/login
2. Email: `patient1@doctorhub.com`
3. Password: `123456`
4. Click "Login"

### Browse Doctors
1. Click "Doctors" in navbar
2. Search by name: "Rajesh"
3. Filter by disease: "Fever"
4. Click "Book Now" on any doctor

### Book Appointment
1. Select clinic, date, time
2. Add symptoms (optional)
3. Click "Book Appointment"
4. Payment page will appear

### Upload Payment
1. Go to "My Appointments"
2. Click "Upload Payment" on pending appointment
3. Fill payment details:
   - Amount: 500
   - Transaction ID: TXN123456
   - Screenshot: /uploads/payment.jpg
4. Click "Upload Payment"

---

## 🎯 Test Different Roles

### Patient Role
- Email: `patient1@doctorhub.com` or `patient2@doctorhub.com`
- Password: `123456`
- Access: Browse doctors, book appointments, view medical history

### Doctor Role
- Email: `dr.rajesh@doctorhub.com` or `dr.priya@doctorhub.com`
- Password: `123456`
- Access: Doctor dashboard, view patient appointments

### Admin Role
- Email: `admin@doctorhub.com`
- Password: `123456`
- Access: Verify payments, manage users, admin dashboard

---

## 📋 Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable components
│   ├── context/          # Auth state management
│   ├── pages/            # All pages
│   ├── services/         # API client
│   ├── App.jsx           # Main app
│   ├── index.css         # Styles
│   └── main.jsx          # Entry point
├── public/
├── package.json
├── vite.config.js
├── tailwind.config.js
└── index.html
```

---

## 🔗 Key Pages

| Page | URL | Access |
|------|-----|--------|
| Home | / | Public |
| Login | /login | Public |
| Register | /register | Public |
| Doctors | /doctors | Public |
| Doctor Detail | /doctor/:id | Public |
| My Appointments | /appointments | Patient |
| Medical History | /medical-history | Patient |
| Profile | /profile | Authenticated |
| Doctor Dashboard | /doctor-dashboard | Doctor |
| Admin Dashboard | /admin-dashboard | Admin/Assistant |

---

## 💻 Available Commands

```bash
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run linter
```

---

## 🚨 Troubleshooting

### Port 3000 in use?
```bash
# macOS/Linux
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Backend not connecting?
1. Check backend running: `http://localhost:5000`
2. Check CORS enabled on backend
3. Restart both frontend and backend

### Styles not loading?
```bash
npm install -D tailwindcss
npm run dev
```

### Module not found?
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

---

## 🌐 Production Deployment

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
# Upload dist/ to Netlify
```

### Docker Deployment
```bash
docker build -t doctor-hub-frontend .
docker run -p 3000:3000 doctor-hub-frontend
```

---

## 📞 Support

- Backend Issues: Check `../backend/` folder
- Database Issues: Check `database_schema.sql`
- API Issues: See `backend/README.md` or `SETUP_GUIDE.md`

---

**Happy Coding! 🎉**
