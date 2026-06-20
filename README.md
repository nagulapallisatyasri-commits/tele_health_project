# Telehealth Consultation Platform

A full-stack telehealth platform built with React, Express, MongoDB, and Socket.io.

## Features

- **User Authentication**: JWT-based authentication with role-based access control (Admin, Doctor, Patient)
- **Public Pages**: Home, Doctors list, About, Services, Contact, FAQ
- **Admin Dashboard**: Manage doctors, patients, appointments, prescriptions, and reports
- **Doctor Dashboard**: Manage appointments, patients, video consultations, prescriptions, and schedule
- **Patient Dashboard**: Find doctors, book appointments, access medical records, prescriptions, and video consultations
- **Real-time Features**: Video consultation with WebRTC, Socket.io for real-time chat
- **File Upload**: Secure profile and document uploads
- **PDF Generation**: Prescription PDF generation

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Socket.io
- Multer (file upload)
- PDFKit (PDF generation)

### Frontend
- React.js
- Vite
- React Router
- Redux Toolkit
- Tailwind CSS
- Framer Motion
- Axios
- Ant Design
- Lucide React (icons)

## Getting Started

### Prerequisites
- Node.js (v16 or later)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

4. Set up environment variables in `backend/.env` (already provided):
   ```
   NODE_ENV=development
   PORT=5001
   MONGODB_URI=mongodb://localhost:27017/telehealth
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   FRONTEND_URL=http://localhost:3000
   ```

### Seed the Database

To seed the database with sample data:
```bash
cd backend
node seeds/seed.js
```

This will create:
- 1 Admin account: `admin@telehealth.com` / `admin123`
- 22 Doctor accounts (emails from seed data, password: `doctor123`)
- 5 Patient accounts (emails from seed data, password: `patient123`)

### Run the Application

1. Start MongoDB locally or use MongoDB Atlas
2. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```
   Backend will run on http://localhost:5001

3. Start the frontend development server:
   ```bash
   cd ../frontend
   npm run dev
   ```
   Frontend will be available at http://localhost:3000 (or the next available port)

### Build for Production

- Backend: `cd backend && npm start`
- Frontend: `cd frontend && npm run build`

## Project Structure

```
hospital/
├── backend/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── seeds/
│   ├── uploads/
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   │   ├── admin/
    │   │   ├── doctor/
    │   │   └── patient/
    │   ├── redux/
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```
