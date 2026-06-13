# Doctor Hub - Frontend (React.js)

> Professional healthcare consultation platform frontend built with React, Tailwind CSS, and Vite

## 🚀 Quick Start

### Prerequisites
- Node.js v16+ ([Download](https://nodejs.org/))
- npm (comes with Node.js)
- Backend API running on `http://localhost:5000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

**Frontend will run on:** http://localhost:3000

## 📁 Project Structure

```
src/
├── components/
│   ├── Navbar.jsx           # Navigation bar with role-based menu
│   ├── ProtectedRoute.jsx   # Route guard for authenticated users
│   ├── DoctorCard.jsx       # Doctor profile card component
│   ├── AppointmentCard.jsx  # Appointment display component
│   └── LoadingSpinner.jsx   # Loading indicator
├── context/
│   └── AuthContext.jsx      # Global authentication state
├── pages/
│   ├── Home.jsx             # Landing page
│   ├── Login.jsx            # User login
│   ├── Register.jsx         # User registration
│   ├── Doctors.jsx          # Doctor listing with search/filter
│   ├── DoctorDetail.jsx     # Doctor profile & appointment booking
│   ├── Appointments.jsx     # My appointments & payment upload
│   ├── MedicalHistory.jsx   # Patient medical records (read-only)
│   ├── Profile.jsx          # User profile management
│   ├── DoctorDashboard.jsx  # Doctor's appointment dashboard
│   └── AdminDashboard.jsx   # Admin payment verification
├── services/
│   └── axios.js             # API client with interceptors
├── App.jsx                  # Main app with routing
├── index.css                # Tailwind CSS & custom styles
└── main.jsx                 # React entry point
```

## 🎨 Features

### User Roles

#### 👤 Patient
- Browse doctors by name, disease, treatment type
- Book appointments with date/time selection
- Upload payment screenshots
- View appointment history and status
- Access medical history (read-only)
- View prescriptions (read-only)

#### 👨‍⚕️ Doctor
- View my appointments
- Check patient details
- View appointment status
- Manage clinic information

#### 🛡️ Assistant/Admin
- Verify or reject payment screenshots
- View all pending payments
- Manage user accounts
- System administration

### Pages

1. **Home** - Landing page with features and CTA
2. **Login** - User authentication
3. **Register** - New user signup
4. **Doctors** - Search & filter doctors
5. **Doctor Detail** - Book appointment
6. **My Appointments** - View & manage appointments
7. **Medical History** - Read-only medical records
8. **Profile** - Edit user information
9. **Dashboards** - Role-based dashboards

## 🔐 Authentication

- JWT token-based authentication
- Token stored in localStorage
- Automatic token refresh on 401 errors
- Role-based access control

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool & dev server
- **React Router v6** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Tailwind CSS** - Utility-first CSS framework
- **React Hot Toast** - Notifications
- **Lucide React** - Icon library
- **date-fns** - Date formatting

## 📋 Environment Setup

Backend API should be running on:
```
http://localhost:5000
```

The frontend will proxy API requests to the backend automatically.

## 🧪 Testing

### Test Credentials

```
Email: patient1@doctorhub.com
Password: 123456
Role: Patient
```

Other test users available in backend documentation.

### Test Workflow

1. Login with test credentials
2. Browse doctors list
3. Click on a doctor to view details
4. Book an appointment
5. Upload payment screenshot
6. Check appointment status

## 📦 Dependencies

### Core
- `react` - UI framework
- `react-router-dom` - Routing
- `axios` - HTTP client

### UI & Styling
- `tailwindcss` - CSS framework
- `lucide-react` - Icons
- `react-hot-toast` - Notifications

### Date/Time
- `date-fns` - Date formatting

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Netlify

```bash
npm run build
# Upload 'dist' folder to Netlify
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 🔧 Configuration

### API Base URL

Edit `src/services/axios.js`:

```javascript
const API_BASE_URL = 'http://your-backend-url:5000/api';
```

### Tailwind Customization

Edit `tailwind.config.js` to customize colors, fonts, etc.

## 📊 API Integration

### Key Endpoints Used

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User signup
- `GET /api/doctors` - List all doctors
- `GET /api/doctors/:id` - Get doctor details
- `GET /api/doctors/search?q=query` - Search doctors
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/my-appointments` - Get my appointments
- `POST /api/payments/upload/:id` - Upload payment
- `GET /api/history/my-history` - Get medical history

## 🐛 Troubleshooting

### Port 3000 Already in Use

```bash
# macOS/Linux
lsof -i :3000
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Backend Not Connecting

1. Ensure backend is running on `http://localhost:5000`
2. Check CORS is enabled on backend
3. Verify `.env` file configuration

### Build Errors

```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

## 📚 Documentation

- [React Docs](https://react.dev)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Router](https://reactrouter.com/)

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Built with ❤️ for Doctor Hub**
