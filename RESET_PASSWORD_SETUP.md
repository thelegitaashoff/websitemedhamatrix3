# Password Reset Page Integration Guide

## ✅ Completed Steps

All steps have been successfully completed! Here's what was set up:

### 1. ✅ Files Copied to Your Website
- `src/ResetPassword.jsx` - Main password reset component
- `src/ResetPassword.css` - Styling for the reset page
- `src/reset-password-app.jsx` - Entry point for the reset page
- `vite.config.mjs` - Vite configuration file
- `reset-password.html` - HTML file for the reset page

### 2. ✅ Dependencies Already Installed
Your project already had React and all necessary dependencies. Dependencies installed successfully with `npm install --legacy-peer-deps`

### 3. ✅ Project Built
The project has been built for production. Files are now in:
- `dist/` folder - Production build
- `build/` folder - Copy of dist for deployment

---

## 📋 What You Need to Do

### Step 1: Add Your Logo
1. Place your MedhaMatrix logo in: `d:\New folder\medhamatrix_website-main\public\logo.png`
2. The reset page will automatically display it

### Step 2: Update API Endpoint
Edit `d:\New folder\medhamatrix_website-main\src\ResetPassword.jsx`

Find this line (around line 27):
```javascript
fetch('https://medhamatrix.com/api/reset-password', {
```

Replace with your actual API endpoint:
```javascript
fetch('YOUR_API_URL_HERE', {
```

### Step 3: Add Link in Your Main Page
In your main `index.html`, add a link to the reset password page:
```html
<a href="/reset-password.html?token=TOKEN_HERE&uid=UID_HERE">Forgot Password?</a>
```

Or if it's in a button:
```html
<button onclick="window.location.href='/reset-password.html'">Reset Password</button>
```

---

## 🌐 How Users Will Use It

1. User clicks "Forgot Password" link in your main app
2. User enters their email and receives a reset link
3. Email contains link like: `https://yourdomain.com/reset-password.html?token=TOKEN&uid=UID`
4. User clicks the link and sees the password reset form
5. User enters new password, form submits to your API
6. Password is reset successfully

---

## 📁 File Structure

```
medhamatrix_website-main/
├── src/
│   ├── ResetPassword.jsx          (Component)
│   ├── ResetPassword.css          (Styling)
│   ├── reset-password-app.jsx     (Entry point)
│   └── ... (other files)
├── public/
│   ├── logo.png                   (⚠️ ADD YOUR LOGO HERE)
│   └── ... (other assets)
├── reset-password.html            (Reset page HTML)
├── index.html                     (Main page)
├── package.json                   (Dependencies)
├── vite.config.mjs                (Vite config)
├── dist/                          (Production build)
└── build/                         (Build copy)
```

---

## 🚀 Deployment

To deploy the built files:
1. Upload contents of `build/` or `dist/` folder to your web server
2. Make sure your web server routes `/reset-password.html` correctly
3. Ensure CORS is configured if API is on different domain

---

## ⚙️ Commands You Can Use

**Start development server:**
```bash
npm start
```

**Build for production:**
```bash
npm run build
```

**Clean build files:**
```bash
npm run clean
```

---

## ✨ Features Included

✅ Professional gradient background
✅ Centered card design with shadow
✅ Password validation (minimum 6 characters)
✅ Confirm password matching
✅ Loading spinner animation
✅ Success/error messages
✅ Mobile responsive design
✅ Smooth animations and transitions
✅ MedhaMatrix logo with floating animation

---

## 🔧 Customization

You can customize the styling by editing `src/ResetPassword.css`:
- Change gradient colors
- Modify button colors
- Adjust spacing and padding
- Change fonts and sizes

---

## ❓ Troubleshooting

**Logo not showing?**
- Make sure you placed logo.png in the public folder
- Name must be exactly `logo.png`

**API calls failing?**
- Check that your API endpoint is correct in ResetPassword.jsx
- Check CORS settings on your backend
- Verify token and uid are being passed correctly in URL

**Page not loading?**
- Make sure build was successful: `npm run build`
- Check browser console for errors
- Verify vite.config.mjs is in root directory

---

Created on: December 1, 2025
Ready for deployment! 🎉
