# Phone Authentication Setup Guide

## Problem: `auth/invalid-app-credential` Error

This error occurs when Firebase can't authenticate your app for phone number sign-in. Phone authentication requires special configuration.

---

## Step 1: Enable Phone Authentication in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Sign-in method**
4. Find **Phone** provider
5. Click to enable it (toggle should be green)
6. Click **Save**

---

## Step 2: Add OAuth Redirect Domains (Critical for Production)

**⚠️ IMPORTANT:** Localhost is NOT allowed for phone auth in production mode.

### For Development (localhost):
1. In Firebase Console, go to **Authentication** → **Sign-in method** → **Phone**
2. Under "OAuth redirect domains", add:
   - `localhost`
   - `127.0.0.1`
   - Your local IP address (if testing on mobile)

### For Production:
1. Add your actual domain:
   - `example.com`
   - `www.example.com`
   - Any subdomains that will use phone auth

---

## Step 3: Add Test Phone Numbers (Recommended for Development)

To test without sending real SMS messages:

1. In Firebase Console → **Authentication** → **Sign-in method**
2. Find **Phone** → Expand "Phone numbers for testing"
3. Add test numbers with their verification codes:
   - Phone: `+1 650-555-3434` (US test number)
   - Code: `654321` (or any 6 digits)

**Testing these numbers will NOT send real SMS messages.**

---

## Step 4: Verify API Key Configuration

Check that your API key has the correct permissions:

1. Go to **Google Cloud Console** for your Firebase project
2. Navigate to **APIs & Services** → **Credentials**
3. Find your API key (in your `.env` as `VITE_FIREBASE_API_KEY`)
4. Click it and verify:
   - **API restrictions**: Should allow access to:
     - Google Identity Toolkit API
     - Or set to "Unlimited" (not recommended for production)
   - **Application restrictions**: 
     - For localhost: None or "Unrestricted"
     - For production: Add your domain

---

## Step 5: Environment Variables

Ensure your `.env` file has ALL Firebase credentials:

```env
VITE_FIREBASE_API_KEY=AIzaSyDAUqLPNNcr1Pz6bFCwIfA8wqfgZu2fqRM
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX (optional)
```

---

## Testing Locally (Recommended Approach)

### Using Test Phone Numbers (No Real SMS)

Our code automatically enables test mode in development. You can:

1. Use a test phone number: `+1 650-555-3434`
2. Use the test code: `654321` (or whatever you configured)
3. No SMS will be sent - authentication works instantly

### Steps to Test:

1. Start your dev server: `npm run dev`
2. Open the app → Auth modal → Register tab
3. Enter country code: `+1`
4. Enter phone: `6505553434`
5. Click "Send OTP"
6. reCAPTCHA will auto-solve in test mode
7. Enter test code: `654321`
8. Click "Verify OTP"

---

## Common Errors & Solutions

### ❌ `auth/invalid-app-credential`
- **Cause**: Domain not whitelisted OR phone auth not enabled
- **Fix**: 
  1. Enable Phone in Sign-in method
  2. Add `localhost` to OAuth redirect domains
  3. Use test phone numbers for development

### ❌ `Error: reCAPTCHA has already been rendered in this element`
- **Cause**: Stale reCAPTCHA verifier instance
- **Fix**: Fixed in updated `Auth.jsx` - verifier properly cleans up

### ❌ `auth/network-request-failed`
- **Cause**: Network issue or domain mismatch
- **Fix**: 
  1. Check internet connection
  2. Verify domain in Firebase Console
  3. Clear browser cache and try again

### ❌ `POST https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode 400 (Bad Request)`
- **Cause**: API key restrictions or invalid credentials
- **Fix**:
  1. Check API key restrictions in Google Cloud Console
  2. Ensure it has access to Google Identity Toolkit
  3. Verify all environment variables are correct

---

## Deployment Checklist

Before deploying to production:

- [ ] Phone authentication enabled in Firebase Console
- [ ] Your domain added to OAuth redirect domains
- [ ] Remove test mode from production (it's only active in `dev` mode)
- [ ] Test with real phone numbers
- [ ] Verify reCAPTCHA Enterprise is properly configured (optional but recommended for production)
- [ ] All environment variables set in production environment
- [ ] API key restrictions configured for production domain only

---

## File Changes Made

- **Auth.jsx**: Added test mode support, improved error messages, proper reCAPTCHA cleanup
- **ValidateOtp.jsx**: Unchanged, works correctly with phone credentials
- **Firebase.jsx**: Already properly configured

Test mode is automatically enabled in development via:
```javascript
if (import.meta.env.MODE === 'development') {
  auth.settings.appVerificationDisabledForTesting = true;
}
```

This disables reCAPTCHA requirement and allows test phone numbers to work without SMS.

---

## Need Help?

- Firebase Docs: https://firebase.google.com/docs/auth/web/phone-auth
- Stack Overflow: [firebase phone-authentication tag](https://stackoverflow.com/questions/tagged/firebase+phone-authentication)
- Firebase Support: https://firebase.google.com/support/
