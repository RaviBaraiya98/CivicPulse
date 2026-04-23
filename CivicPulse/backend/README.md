# CivicPulse Backend API

Complete backend implementation for the CivicPulse municipal issue reporting and management system.

## Features

- ✅ RESTful API with Express.js
- ✅ MongoDB database with Mongoose ODM
- ✅ JWT authentication for admin users
- ✅ Image upload to Cloudinary
- ✅ Role-based access control (Admin, Supervisor, Operator)
- ✅ Input validation and sanitization
- ✅ Rate limiting and security middleware
- ✅ Comprehensive error handling

## Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer + Cloudinary
- **Security**: Helmet, CORS, bcrypt, rate-limiting

## Installation

1. **Install dependencies**:
```bash
cd backend
npm install
```

2. **Configure environment variables**:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
- MongoDB connection URI
- JWT secret key
- Cloudinary credentials (cloud_name, api_key, api_secret)

3. **Seed the database** (optional - creates sample data):
```bash
npm run seed
```

This creates 3 admin accounts and 6 sample issues.

## Running the Server

**Development mode** (with auto-reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

Server runs on `http://localhost:5000` by default.

## API Endpoints

### Public Endpoints

#### Report Issue (Citizen)
```
POST /api/issues/report
Content-Type: multipart/form-data

Body (form-data):
- category: string (required) - pothole, garbage-overflow, streetlight-failure, water-leakage, drainage-issue, road-damage
- description: string (required) - 10-500 characters
- latitude: number (required)
- longitude: number (required)
- zone: string (required) - Zone A, Zone B, Zone C, Zone D, Zone E
- reported_by: string (optional)
- contact: string (optional)
- image: file (optional) - JPG/PNG, max 5MB

Response:
{
  "success": true,
  "message": "Issue reported successfully",
  "data": {
    "issue_id": "ISSUE-2025-00001",
    "category": "pothole",
    "zone": "Zone A",
    "status": "open",
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

#### Admin Login
```
POST /api/admin/login
Content-Type: application/json

Body:
{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": {
      "admin_id": "ADMIN-00001",
      "name": "System Administrator",
      "username": "admin",
      "role": "admin",
      "department": "Administration",
      "email": "admin@civicpulse.gov"
    }
  }
}
```

### Protected Endpoints (Require JWT Token)

Add token in headers: `Authorization: Bearer YOUR_JWT_TOKEN`

#### Get All Issues (with filters)
```
GET /api/issues?status=open&zone=Zone A&page=1&limit=20

Query Parameters:
- status: string (comma-separated) - open, pending, inProgress, resolved, verified, rejected
- category: string (comma-separated)
- severity: string (comma-separated) - low, medium, high, critical
- zone: string (comma-separated)
- search: string (searches issue_id and description)
- startDate: date
- endDate: date
- page: number (default: 1)
- limit: number (default: 20)
- sortBy: string (default: createdAt)
- sortOrder: string (default: desc)

Response:
{
  "success": true,
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalIssues": 95,
    "issuesPerPage": 20
  }
}
```

#### Get Single Issue
```
GET /api/issues/ISSUE-2025-00001

Response:
{
  "success": true,
  "data": {
    "issue_id": "ISSUE-2025-00001",
    "category": "pothole",
    "description": "Large pothole on main road...",
    "latitude": 23.0225,
    "longitude": 72.5714,
    "zone": "Zone A",
    "severity": "high",
    "status": "open",
    "image_url": "https://res.cloudinary.com/...",
    "reported_by": "Rajesh Kumar",
    "upvotes": 12,
    "status_history": [...]
  }
}
```

#### Update Issue Status
```
PUT /api/issues/ISSUE-2025-00001/status
Content-Type: application/json

Body:
{
  "status": "inProgress",
  "comment": "Work crew dispatched to location",
  "assigned_department": "Public Works"
}

Response:
{
  "success": true,
  "message": "Issue status updated successfully",
  "data": {
    "issue_id": "ISSUE-2025-00001",
    "status": "inProgress",
    "assigned_department": "Public Works"
  }
}
```

#### Get Issue Statistics
```
GET /api/issues/stats/overview

Response:
{
  "success": true,
  "data": {
    "total": 95,
    "open": 25,
    "inProgress": 30,
    "resolved": 40,
    "byCategory": [...],
    "byZone": [...],
    "bySeverity": [...]
  }
}
```

#### Delete Issue (Admin only)
```
DELETE /api/issues/ISSUE-2025-00001
```

#### Get Admin Profile
```
GET /api/admin/profile
```

#### Update Admin Profile
```
PUT /api/admin/profile
Content-Type: application/json

Body:
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "+91-9876543210"
}
```

#### Change Password
```
PUT /api/admin/change-password
Content-Type: application/json

Body:
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

#### Create New Admin (Admin role only)
```
POST /api/admin/signup
Content-Type: application/json

Body:
{
  "name": "New Admin",
  "username": "newadmin",
  "password": "pass123",
  "role": "operator",
  "department": "Maintenance",
  "email": "newadmin@example.com",
  "phone": "+91-9876543210"
}
```

## Database Schemas

### Issue Collection
```javascript
{
  issue_id: String (unique, indexed),
  category: String (enum),
  description: String (10-500 chars),
  latitude: Number,
  longitude: Number,
  zone: String (enum),
  severity: String (enum),
  status: String (enum),
  image_url: String,
  reported_by: String,
  contact: String,
  upvotes: Number,
  assigned_department: String,
  status_history: [{
    status: String,
    updated_by: String,
    comment: String,
    timestamp: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Admin Collection
```javascript
{
  admin_id: String (unique, indexed),
  name: String,
  username: String (unique, indexed),
  password: String (hashed),
  role: String (enum: admin, supervisor, operator),
  department: String,
  email: String,
  phone: String,
  is_active: Boolean,
  last_login: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Security Features

- Password hashing with bcrypt (10 salt rounds)
- JWT token authentication (7-day expiration)
- Role-based access control
- Rate limiting (100 requests per 15 minutes)
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- File upload restrictions (type, size)

## Default Admin Accounts (After Seeding)

| Username    | Password   | Role       | Department      |
|-------------|------------|------------|-----------------|
| admin       | admin123   | admin      | Administration  |
| supervisor1 | super123   | supervisor | Public Works    |
| operator1   | oper123    | operator   | Maintenance     |

**⚠️ IMPORTANT**: Change these passwords in production!

## Error Handling

All API responses follow this format:

**Success**:
```json
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

**Error**:
```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error (only in development)"
}
```

## Frontend Integration

Update your frontend API calls to use:
- Base URL: `http://localhost:5000/api`
- Include JWT token in Authorization header for protected routes
- Use FormData for image uploads

Example fetch:
```javascript
const response = await fetch('http://localhost:5000/api/issues', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use strong JWT secret (minimum 32 characters)
3. Configure MongoDB Atlas connection string
4. Set up Cloudinary account for image storage
5. Enable SSL/TLS
6. Configure proper CORS origins
7. Set up MongoDB backups
8. Monitor logs and errors

## Testing

Test endpoints using:
- **Postman** - Import collection
- **Thunder Client** (VS Code extension)
- **cURL** commands

Example:
```bash
# Login
curl -X POST http://localhost:5000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get issues
curl -X GET http://localhost:5000/api/issues \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Project Structure

```
backend/
├── models/
│   ├── Admin.js          # Admin user schema
│   └── Issue.js          # Issue schema
├── controllers/
│   ├── adminController.js    # Admin logic
│   └── issueController.js    # Issue logic
├── routes/
│   ├── adminRoutes.js    # Admin endpoints
│   └── issueRoutes.js    # Issue endpoints
├── middleware/
│   └── authMiddleware.js # JWT verification
├── utils/
│   └── uploadConfig.js   # Cloudinary + Multer
├── .env.example         # Environment template
├── server.js            # App entry point
├── seed.js              # Database seeder
├── package.json         # Dependencies
└── README.md            # This file
```

## Support

For issues or questions:
1. Check API response error messages
2. Review server logs
3. Verify environment variables
4. Test with seed data
5. Check MongoDB connection

## License

MIT License - See LICENSE file for details
