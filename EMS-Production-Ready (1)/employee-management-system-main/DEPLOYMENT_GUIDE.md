# EMS - Employee Management System
## Production Deployment Guide

---

## Quick Links

| Resource | Link |
|----------|------|
| **Local Server** | `node server.js` (included for testing without Java) |
| **Backend Repo** | Push `backend/` folder to Render/Railway |
| **Frontend Repo** | Push `frontend/` folder to Vercel/Netlify |

---

## Option 1: Deploy Full Stack on Render (Recommended)

Render can host both the Spring Boot backend and serve the frontend static files from the same service.

### Step 1: Create a GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **+** icon → **New repository**
3. Name it: `employee-management-system`
4. Choose **Public** or **Private**
5. Click **Create repository**

### Step 2: Push Code to GitHub

Open terminal in the project folder and run:

```bash
cd employee-management-system-main

git init
git add .
git commit -m "Initial production-ready EMS commit"

git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/employee-management-system.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3: Deploy Backend on Render

1. Go to [render.com](https://render.com) and sign up/log in
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure the service:

| Setting | Value |
|---------|-------|
| **Name** | `ems-backend` |
| **Runtime** | `Java` |
| **Build Command** | `cd backend && mvn clean package -DskipTests` |
| **Start Command** | `cd backend && java -jar target/employee-management-system-1.0.0.jar` |
| **Plan** | Free |

5. Click **Advanced** and add Environment Variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `DB_URL` | `jdbc:mysql://your-db-host:3306/ems_db` | MySQL connection URL |
| `DB_USERNAME` | `your_db_user` | Database username |
| `DB_PASSWORD` | `your_db_password` | Database password |
| `JWT_SECRET` | `your-base64-encoded-256-bit-secret` | Use command below to generate |
| `PORT` | `10000` | Render assigns this automatically |

**Generate JWT Secret:**
```bash
openssl rand -base64 32
```

6. Click **Create Web Service**

Render will build and deploy your backend. The URL will be something like:
`https://ems-backend.onrender.com`

### Step 4: Update Frontend API URL

In `frontend/js/api.js`, update the production URL:

```javascript
const BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8080'
    : 'https://ems-backend.onrender.com';  // <-- Replace with your Render URL
```

### Step 5: Deploy Frontend on Vercel (Free Static Hosting)

1. Go to [vercel.com](https://vercel.com) and sign up/log in
2. Click **Add New...** → **Project**
3. Import your GitHub repository
4. Configure:

| Setting | Value |
|---------|-------|
| **Framework Preset** | `Other` (static HTML) |
| **Root Directory** | `frontend` |
| **Build Command** | Leave empty (static files) |
| **Output Directory** | `./` |

5. Click **Deploy**

Your frontend will be live at: `https://your-project.vercel.app`

### Step 6: Update CORS on Backend

In `backend/src/main/java/com/ems/config/CorsConfig.java`, add your Vercel URL:

```java
config.setAllowedOrigins(List.of(
    "http://localhost:3000",
    "http://localhost:8080",
    "https://ems-frontend-ddp0.onrender.com",
    "https://your-project.vercel.app"  // <-- Add your Vercel URL
));
```

Commit and push this change. Render will auto-redeploy.

---

## Option 2: Deploy Frontend on Vercel + Backend on Render (Separation)

This is the same as Option 1 but with clear separation:

### Backend (Render)
- Follow Steps 1-3 from Option 1
- Note your Render URL: `https://ems-backend.onrender.com`

### Frontend (Vercel)
- Follow Step 5 from Option 1
- In `frontend/js/api.js`, set production URL to your Render backend URL

---

## Option 3: Deploy Everything on Railway (Alternative)

Railway is another great free option.

### Step 1: Deploy Backend

1. Go to [railway.app](https://railway.app)
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your repository
4. Add a **MySQL database** from Railway's dashboard
5. Set environment variables (same as Render)
6. Railway auto-detects the Java build

### Step 2: Deploy Frontend
- Use Vercel or Netlify for the frontend
- Same steps as above

---

## Database Setup (MySQL)

Before deploying, you need a MySQL database. Options:

### Option A: Railway MySQL (Free)
1. In Railway dashboard, click **New** → **Database** → **MySQL**
2. Railway provides the connection URL automatically

### Option B: PlanetScale (Free Tier)
1. Go to [planetscale.com](https://planetscale.com)
2. Create a database named `ems_db`
3. Get connection string and use as `DB_URL`

### Option C: Local MySQL (for testing)
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p ems_db < database/employee_data.sql
mysql -u root -p ems_db < database/department_data.sql
mysql -u root -p ems_db < database/leave_data.sql
```

---

## Environment Variables Summary

### Required for Production

```env
# Database
DB_URL=jdbc:mysql://your-host:3306/ems_db
DB_USERNAME=your_username
DB_PASSWORD=your_password

# JWT (generate with: openssl rand -base64 32)
JWT_SECRET=your-base64-encoded-secret-here

# Server (Render auto-sets this)
PORT=10000
```

---

## Local Testing (Without Java/Maven)

The project includes `server.js` - a Node.js mock server for frontend testing:

```bash
cd employee-management-system-main
node server.js
```

Then open: [http://localhost:8080](http://localhost:8080)

Login with:
- **Admin:** `admin@ems.com` / `Admin@123`
- **HR:** `hr@ems.com` / `Hr@123`

---

## Production Checklist

Before going live, verify:

- [ ] `JWT_SECRET` is a strong, random 256-bit base64 string
- [ ] `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` are set
- [ ] CORS origins include your frontend domain only
- [ ] `application.properties` has `spring.jpa.hibernate.ddl-auto=update` (not `create`)
- [ ] Debug logging (`System.out.println`) removed from all code
- [ ] Backend runs on HTTPS in production
- [ ] Frontend API URL points to production backend
- [ ] Database indexes are created (check `schema.sql`)
- [ ] Health check endpoint (`/actuator/health`) returns 200

---

## Troubleshooting

### Build Fails on Render
- Check Java version: Render uses Java 17+ (included in Dockerfile)
- If using `pom.xml`, ensure `spring-boot-starter-parent` is 3.2.5

### CORS Errors in Browser
- Add your frontend URL to `CorsConfig.java` allowed origins
- Ensure `allowCredentials=true` and origins are explicit (not `*`)

### Database Connection Fails
- Verify `DB_URL` format: `jdbc:mysql://host:port/database`
- Check if database exists and user has permissions
- For cloud DBs, ensure IP whitelist includes Render/Railway IPs

### JWT Token Invalid
- Ensure `JWT_SECRET` is the same on backend and matches token generation
- Secret must be base64-encoded and at least 256 bits

### Frontend Shows 401 on API Calls
- Check that token is saved in localStorage after login
- Verify `BASE_URL` in `api.js` matches your backend URL
- Check browser DevTools Network tab for CORS errors

---

## File Structure for Reference

```
employee-management-system-main/
├── backend/                          # Spring Boot API
│   ├── src/main/java/com/ems/...     # Java source code
│   ├── src/main/resources/
│   │   └── application.properties    # DB & JWT config
│   ├── Dockerfile                     # Docker build config
│   └── pom.xml                        # Maven dependencies
├── frontend/                          # HTML/CSS/JS SPA
│   ├── *.html                         # Page templates
│   ├── css/                           # Stylesheets
│   └── js/                            # JavaScript modules
├── database/                          # SQL scripts
│   ├── schema.sql                     # Database schema
│   ├── department_data.sql             # Seed data
│   ├── employee_data.sql               # Seed data
│   └── leave_data.sql                 # Seed data
├── documentation/                     # API docs
│   ├── API_Documentation.md
│   └── Database_Design.md
├── server.js                          # Local Node.js mock server
├── DEPLOYMENT_GUIDE.md               # This file
└── README.md                          # Project overview
```

---

## Support

For issues:
1. Check Render/Railway logs for backend errors
2. Check browser DevTools Console/Network for frontend errors
3. Verify all environment variables are set correctly
4. Test locally with `server.js` before deploying

---

**Deploy date:** 2025
**Version:** 1.0.0 (Production Ready)
