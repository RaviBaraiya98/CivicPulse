# Environment Configuration Guide

## About .env and .env.example

### What are these files?

- **`.env.example`** - Template file showing what environment variables are needed. This file is safe to commit to Git and doesn't contain actual secrets.
  
- **`.env`** - Your actual configuration file with real credentials and secrets. This file should NEVER be committed to Git (it's in .gitignore).

### Setup Instructions

1. **The `.env` file already exists** with your actual credentials
2. **The `.env.example` file** is a template for others who clone this project
3. **Do NOT delete either file** - they serve different purposes:
   - `.env` = Your working configuration
   - `.env.example` = Template for documentation

### Current Admin Accounts

After running `npm run seed`, these admin accounts are available:

| Username | Password | Role | Department |
|----------|----------|------|------------|
| admin | admin123 | admin | Administration |
| supervisor1 | super123 | supervisor | Public Works |
| operator1 | oper123 | operator | Maintenance |

### Important Notes

- Admin accounts CANNOT be created through the login page
- Admins must be seeded via database or created by existing admins through the backend API
- Passwords are hashed using bcrypt for security
- JWT tokens expire after 7 days

### Troubleshooting

**"Invalid credentials" error?**
1. Make sure you've run `npm run seed` to create admin accounts
2. Use the exact credentials: `admin` / `admin123`
3. Check backend logs for detailed error messages

**Need to verify admin accounts exist?**
```bash
node checkAdmins.js
```

**Need to re-seed the database?**
```bash
npm run seed
```
This will clear existing data and create fresh admin accounts.
