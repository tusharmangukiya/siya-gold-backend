# JWL E-commerce Application

A Node.js REST API built with Express, Sequelize ORM, and MySQL database.

## Features

- User authentication (Registration & Login)
- **Email OTP Verification** - SendGrid integration for email verification
- Role-based access control (Admin & User)
- JWT token-based authentication
- Password encryption using bcrypt
- RESTful API design with MVC pattern
- **Swagger/OpenAPI documentation** - Interactive API documentation

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize** - ORM for MySQL
- **MySQL** - Database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Swagger/OpenAPI** - API documentation
- **SendGrid** - Email service for OTP verification

## Project Structure

```
JWL_APP/
├── config/
│   ├── database.js          # Database configuration
│   └── swagger.js           # Swagger/OpenAPI configuration
├── controllers/
│   ├── authController.js     # Authentication controllers
│   ├── adminController.js    # Admin-specific controllers
│   └── userController.js     # User-specific controllers
├── middleware/
│   └── auth.js               # Authentication & authorization middleware
├── models/
│   └── User.js               # User model
├── routes/
│   ├── authRoutes.js         # Authentication routes
│   ├── adminRoutes.js        # Admin routes
│   └── userRoutes.js         # User routes
├── .env                      # Environment variables (create from .env.example)
├── .gitignore
├── package.json
├── server.js                 # Main server file
└── README.md
```

## Installation

1. **Clone the repository** (or navigate to the project directory)

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create a `.env` file in the root directory
   - Copy the following and update with your database credentials:
   ```env
   PORT=3000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=jwal_ecom_app
   DB_USER=root
   DB_PASSWORD=your_password
   JWT_SECRET=your-secret-key-change-this-in-production
   JWT_EXPIRE=7d
   
   # SendGrid Configuration (for email OTP verification)
   SENDGRID_API_KEY=your_sendgrid_api_key_here
   SENDGRID_FROM_EMAIL=noreply@yourdomain.com
   
   # Razorpay Configuration (for payment processing)
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ```

4. **Create MySQL database**
   ```sql
   CREATE DATABASE jwal_ecom_app;
   ```

5. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access Swagger Documentation**
   - Once the server is running, open your browser and navigate to:
   - `http://localhost:3000/api-docs`
   - This provides an interactive API documentation where you can test all endpoints

## API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user (OTP sent to email) | Public |
| POST | `/api/auth/verify-otp` | Verify OTP and activate account | Public |
| POST | `/api/auth/resend-otp` | Resend OTP to email | Public |
| POST | `/api/auth/login` | Login user (only verified users) | Public |
| POST | `/api/auth/forgot-password` | Request password reset (sends OTP) | Public |
| POST | `/api/auth/reset-password` | Reset password with OTP verification | Public |
| GET | `/api/auth/profile` | Get current user profile | Protected |

### Admin Routes (`/api/admin`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin/users` | Get all users | Admin only |
| GET | `/api/admin/users/:id` | Get user by ID | Admin only |
| PATCH | `/api/admin/users/:id/status` | Update user status | Admin only |

### User Routes (`/api/user`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/user/profile` | Get own profile | User only |
| PUT | `/api/user/profile` | Update own profile | User only |
| PUT | `/api/user/change-password` | Change password | User only |

### Cart Routes (`/api/user/cart`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/user/cart` | Add product to cart | User only |
| GET | `/api/user/cart` | Get all cart items | User only |
| GET | `/api/user/cart/count` | Get cart item count | User only |
| PUT | `/api/user/cart/:id` | Update cart item quantity | User only |
| DELETE | `/api/user/cart/:id` | Remove item from cart | User only |
| DELETE | `/api/user/cart/clear` | Clear entire cart | User only |

### Order Routes (`/api/user/orders`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/user/orders/checkout` | Create order and initiate payment | User only |
| POST | `/api/user/orders/verify-payment` | Verify payment and confirm order | User only |
| GET | `/api/user/orders` | Get all orders | User only |
| GET | `/api/user/orders/:id` | Get order by ID | User only |
| PUT | `/api/user/orders/:id/cancel` | Cancel order | User only |

### Admin Order Routes (`/api/admin/orders`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin/orders` | Get all orders with filters | Admin only |
| GET | `/api/admin/orders/:id` | Get order by ID | Admin only |
| PUT | `/api/admin/orders/:id/status` | Update order status | Admin only |
| PUT | `/api/admin/orders/:id/payment-status` | Update payment status | Admin only |
| GET | `/api/admin/orders/statistics` | Get order statistics | Admin only |

## API Usage Examples

### 1. Register User
```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```
**Response:** OTP will be sent to the email address. User must verify OTP before login.

### 2. Verify OTP
```bash
POST http://localhost:3000/api/auth/verify-otp
Content-Type: application/json

{
  "email": "john@example.com",
  "otp": "123456"
}
```
**Response:** Returns JWT token upon successful verification.

### 3. Resend OTP
```bash
POST http://localhost:3000/api/auth/resend-otp
Content-Type: application/json

{
  "email": "john@example.com"
}
```

### 4. Login (Only after OTP verification)
```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```
**Note:** Login will fail if email is not verified.

### 5. Forgot Password
```bash
POST http://localhost:3000/api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```
**Response:** OTP will be sent to the email address for password reset.

### 6. Reset Password
```bash
POST http://localhost:3000/api/auth/reset-password
Content-Type: application/json

{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "newpassword123"
}
```
**Response:** Password will be reset if OTP is valid.

### 7. Admin API - Get All Users
```bash
GET http://localhost:3000/api/admin/users
Authorization: Bearer <admin_token>
```

### 8. User API - Get Profile
```bash
GET http://localhost:3000/api/user/profile
Authorization: Bearer <user_token>
```

## API Documentation

### Swagger UI

The API includes comprehensive Swagger/OpenAPI documentation. Once the server is running:

- **Swagger UI**: `http://localhost:3000/api-docs`
- Interactive documentation with "Try it out" feature
- Test all endpoints directly from the browser
- View request/response schemas
- Authenticate using the "Authorize" button with your JWT token

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

**Note**: In Swagger UI, you can click the "Authorize" button at the top and enter your JWT token to test protected endpoints.

## User Roles

- **admin**: Full access to admin APIs and user management
- **user**: Access to user-specific APIs only

## SendGrid Setup

1. **Create SendGrid Account**
   - Sign up at [SendGrid](https://sendgrid.com/)
   - Verify your email address

2. **Create API Key**
   - Go to Settings > API Keys
   - Click "Create API Key"
   - Give it a name and select "Full Access" or "Restricted Access" with Mail Send permissions
   - Copy the API key (you won't see it again!)

3. **Verify Sender Identity**
   - Go to Settings > Sender Authentication
   - Verify a Single Sender or Domain
   - Use the verified email as `SENDGRID_FROM_EMAIL` in your `.env` file

4. **Add to .env file**
   ```env
   SENDGRID_API_KEY=SG.your_api_key_here
   SENDGRID_FROM_EMAIL=verified-email@yourdomain.com
   ```

## Razorpay Setup

1. **Create Razorpay Account**
   - Sign up at [Razorpay](https://razorpay.com/)
   - Complete KYC verification
   - Activate your account

2. **Get API Keys**
   - Go to Settings > API Keys
   - Generate Test/Live API keys
   - Copy Key ID and Key Secret

3. **Add to .env file**
   ```env
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your_key_secret_here
   ```

4. **Payment Flow**
   - User adds items to cart
   - User proceeds to checkout with shipping address
   - System creates order and Razorpay order
   - User completes payment on Razorpay
   - System verifies payment signature
   - Order is confirmed and stock is updated

## Notes

- Passwords are automatically hashed using bcrypt before saving
- JWT tokens expire after 7 days (configurable via JWT_EXPIRE)
- Database tables are automatically created on first run
- Make sure MySQL server is running before starting the application
- **OTP expires in 10 minutes** - Users must verify within this time
- **Email verification is required** - Users cannot login until email is verified
- OTP is automatically cleared after successful verification
- **Payment is processed in INR** - All amounts are in Indian Rupees
- **Stock is automatically updated** when payment is verified
- **Cart is automatically cleared** after successful order confirmation

## License

ISC

