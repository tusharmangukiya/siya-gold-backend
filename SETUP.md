# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

## Steps to Run

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Create MySQL Database**
   ```sql
   CREATE DATABASE jwal_ecom_app;
   ```

3. **Create .env file** in the root directory with:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=jwal_ecom_app
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   JWT_SECRET=your-secret-key-change-this-in-production
   JWT_EXPIRE=7d
   ```

4. **Start the Server**
   ```bash
   npm start
   ```
   Or for development:
   ```bash
   npm run dev
   ```

5. **Test the API**
   - Server will run on `http://localhost:3000`
   - Use Postman or curl to test endpoints
   - See README.md for API examples

## Quick Test

Register a user:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"user"}'
```

Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

