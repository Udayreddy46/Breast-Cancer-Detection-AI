# MammoAI - Breast Cancer Detection System

A comprehensive AI-powered breast cancer detection system built with React, TypeScript, and Firebase.

## 🚀 Features

- **AI-Powered Analysis**: Advanced mammogram analysis using TensorFlow.js
- **User Authentication**: Secure login/register with Firebase Auth
- **Role-Based Access**: Different interfaces for doctors and patients
- **Real-time Database**: Firebase Firestore integration
- **Comprehensive Reports**: Detailed medical reports with PDF export
- **Profile Management**: Complete user profile system
- **Settings & Preferences**: Customizable user settings

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Storage)
- **AI/ML**: TensorFlow.js
- **Charts**: Chart.js, React-Chartjs-2
- **PDF Generation**: jsPDF, html2canvas
- **Icons**: Lucide React

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (version 16 or higher)
- **npm** or **yarn** package manager
- **Git** for version control
- **VS Code** (recommended IDE)

## 🔧 VS Code Setup Instructions

### Step 1: Install Required Software

1. **Download and Install Node.js**
   - Go to [nodejs.org](https://nodejs.org/)
   - Download the LTS version
   - Run the installer and follow instructions
   - Verify installation: Open terminal and run `node --version`

2. **Download and Install VS Code**
   - Go to [code.visualstudio.com](https://code.visualstudio.com/)
   - Download for your operating system
   - Install and launch VS Code

3. **Install Git**
   - Go to [git-scm.com](https://git-scm.com/)
   - Download and install Git
   - Verify installation: Run `git --version` in terminal

### Step 2: VS Code Extensions (Recommended)

Install these extensions in VS Code:

1. **ES7+ React/Redux/React-Native snippets**
2. **TypeScript Importer**
3. **Tailwind CSS IntelliSense**
4. **Auto Rename Tag**
5. **Bracket Pair Colorizer**
6. **GitLens**
7. **Prettier - Code formatter**
8. **ESLint**

### Step 3: Clone and Setup Project

1. **Clone the Repository**
   ```bash
   git clone <your-repository-url>
   cd mammoai-system
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Setup Firebase Configuration**
   - Create a new Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Create Firestore Database
   - Get your Firebase config
   - Update `src/firebase/config.ts` with your config

### Step 4: Run the Project

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Open in Browser**
   - The app will open at `http://localhost:5173`
   - You should see the MammoAI login page

## 🔥 Firebase Setup Guide

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: "mammoai-system"
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication
1. In Firebase Console, click "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Click "Email/Password"
5. Enable "Email/Password" provider
6. Click "Save"

### 3. Create Firestore Database
1. Click "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode"
4. Select your preferred location
5. Click "Done"

### 4. Get Firebase Configuration
1. Go to Project Settings (gear icon)
2. Scroll to "Your apps" section
3. Click web icon (</>) to add web app
4. Register app with name "MammoAI"
5. Copy the configuration object

### 5. Update Configuration
Replace the config in `src/firebase/config.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key-here",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

## 🎯 Demo Accounts

For quick testing, use these demo accounts:

- **Doctor Account**
  - Email: `demo.doctor@mammoai.com`
  - Password: `demo123`

- **Patient Account**
  - Email: `demo.patient@mammoai.com`
  - Password: `demo123`

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── LoginPage.tsx
│   ├── Navigation.tsx
│   ├── ScanInterface.tsx
│   ├── PatientDashboard.tsx
│   ├── ReportsPage.tsx
│   ├── ProfilePage.tsx
│   └── SettingsPage.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── firebase/           # Firebase configuration
│   └── config.ts
├── tensorflow/         # AI/ML models
│   └── mammogramAnalysis.ts
├── App.tsx            # Main app component
└── main.tsx          # App entry point
```

## 🚨 Troubleshooting

### Common Issues:

1. **"Module not found" errors**
   - Run `npm install` to install dependencies
   - Clear node_modules: `rm -rf node_modules && npm install`

2. **Firebase connection errors**
   - Check your Firebase configuration
   - Ensure Firebase project is properly set up
   - Verify API keys are correct

3. **Logout not working**
   - Check browser console for errors
   - Ensure Firebase Auth is properly configured
   - Clear browser cache and cookies

4. **Port already in use**
   - Kill the process: `npx kill-port 5173`
   - Or use different port: `npm run dev -- --port 3000`

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔒 Security Notes

- This is a demo application for educational purposes
- Not intended for actual medical diagnosis
- Implement proper security measures for production use
- Follow HIPAA compliance for medical applications

## 📞 Support

If you encounter any issues:

1. Check the browser console for error messages
2. Verify Firebase configuration
3. Ensure all dependencies are installed
4. Check that Node.js version is 16+

## 🎉 Success!

Once everything is set up correctly, you should be able to:

✅ Login with demo accounts or create new accounts  
✅ Navigate between different pages  
✅ Upload and analyze mammogram images  
✅ View reports and patient dashboard  
✅ Edit profile and settings  
✅ Logout successfully  

Happy coding! 🚀