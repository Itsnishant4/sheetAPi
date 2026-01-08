# SheetBridge API - Setup Guide

## Overview
SheetBridge API is a SaaS platform that allows users to create and manage Google Sheets via a unified REST API with GET/POST/PUT/DELETE operations.

## Tech Stack
- **Backend:** FastAPI + MongoDB
- **Frontend:** React + Tailwind CSS + Shadcn UI
- **Authentication:** Emergent OAuth (Google Sign-In)
- **Integration:** Google Sheets API + Google Drive API

## Prerequisites
1. Google Cloud Console Project
2. MongoDB instance (already configured)
3. Emergent Auth account (already integrated)

## Google OAuth Setup

### 1. Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable APIs:
   - Google Sheets API
   - Google Drive API

### 2. Configure OAuth Consent Screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** user type
3. Fill in required fields:
   - App name: SheetBridge
   - User support email: your email
   - Developer contact: your email
4. Add scopes:
   - `https://www.googleapis.com/auth/spreadsheets`
   - `https://www.googleapis.com/auth/drive.file`

### 3. Create OAuth Credentials
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Application type: **Web application**
4. Add Authorized redirect URIs:
   - `http://localhost:3000/google-callback` (development)
   - `https://your-production-domain.com/google-callback` (production)
5. Copy **Client ID** and **Client Secret**

### 4. Update Backend Environment
Add to `/app/backend/.env`:
```
GOOGLE_CLIENT_ID=your_actual_client_id_here
GOOGLE_CLIENT_SECRET=your_actual_client_secret_here
```

### 5. Update Frontend Google Auth URL
In `/app/frontend/src/pages/Dashboard.js`, update line 65:
```javascript
const clientId = 'YOUR_GOOGLE_CLIENT_ID';
```
Replace with your actual Google Client ID.

### 6. Restart Services
```bash
sudo supervisorctl restart backend frontend
```

## Environment Variables

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Frontend (.env)
```
REACT_APP_BACKEND_URL=https://your-app-url.com
WDS_SOCKET_PORT=443
ENABLE_HEALTH_CHECK=false
```

## API Documentation

### Authentication
All API requests require `X-API-Key` header with your sheet's API key.

### Base URL
```
{BACKEND_URL}/api/v1/sheets/{sheet_id}
```

### Endpoints
- **GET** - Fetch data with optional `?limit=100&offset=0`
- **POST** - Add new row (ID auto-generated)
- **PUT** - Update row by ID
- **DELETE** - Delete row by ID

## User Flow

1. User signs in with Emergent OAuth (Google account)
2. User connects their Google account for Sheets access
3. User creates a new sheet with custom columns
4. System creates Google Sheet in user's Drive
5. User gets unique API key for the sheet
6. User can perform CRUD operations via API
7. All changes sync to Google Sheets in real-time

## Features

- ✅ Emergent OAuth authentication
- ✅ Google Sheets creation and management
- ✅ Schema editing (add/remove/rename columns)
- ✅ Unified REST API (GET/POST/PUT/DELETE)
- ✅ API key generation per sheet
- ✅ Real-time sync with Google Sheets
- ✅ Data viewer/editor UI
- ✅ Comprehensive API documentation
- ✅ Responsive design

## Testing

Run the testing suite:
```bash
# Follow authentication testing instructions
cat /app/auth_testing.md

# Test backend endpoints
curl -X GET "{BACKEND_URL}/api/auth/me" --cookie "session_token=YOUR_TOKEN"

# Test sheet CRUD
curl -X GET "{BACKEND_URL}/api/sheets" --cookie "session_token=YOUR_TOKEN"
```

## Notes

- The ID column is automatically added and cannot be deleted
- IDs are auto-generated as 8-character UUIDs
- Google Sheets updates happen in real-time via API
- Each sheet gets a unique API key for external access
- API keys are displayed in the dashboard and sheet detail pages

## Support

For issues or questions:
1. Check `/app/auth_testing.md` for authentication testing
2. Review backend logs: `tail -f /var/log/supervisor/backend.*.log`
3. Review frontend logs: `tail -f /var/log/supervisor/frontend.*.log`
