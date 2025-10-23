# 🐬 MySQL Setup Guide for Vibe Workspace

## Quick Setup Options

### Option 1: XAMPP (Easiest for Development) ⭐ **RECOMMENDED**

1. **Download XAMPP**: https://www.apachefriends.org/
2. **Install** with default settings
3. **Start XAMPP Control Panel**
4. **Start MySQL** service (click "Start" button next to MySQL)
5. **Create Database**:
   - Click "Admin" next to MySQL (opens phpMyAdmin)
   - Click "New" to create database
   - Name it: `VibeWorkspaceDB`
   - Click "Create"

**Connection String for XAMPP:**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=VibeWorkspaceDB;User=root;Password=;"
  }
}
```

### Option 2: MySQL Community Server

1. **Download**: https://dev.mysql.com/downloads/mysql/
2. **Install** and set a root password (remember it!)
3. **Start MySQL Service**:
   ```bash
   # Windows (Run as Administrator)
   net start mysql80
   ```
4. **Create Database**:
   ```sql
   mysql -u root -p
   CREATE DATABASE VibeWorkspaceDB;
   exit
   ```

**Connection String for MySQL Community:**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=VibeWorkspaceDB;User=root;Password=YOUR_PASSWORD;"
  }
}
```

## 🚀 Running the Application

### Step 1: Update Connection String
Edit `backend/VibeWorkspace.API/appsettings.json` with your MySQL connection details.

### Step 2: Start Backend
```bash
cd "backend/VibeWorkspace.API"
dotnet run
```
**Expected Output:**
```
Now listening on: http://localhost:5000
Application started. Press Ctrl+C to shut down.
```

### Step 3: Start Frontend (New Terminal)
```bash
cd frontend
npm start
```
**Expected Output:**
```
Local:            http://localhost:3000
```

## 🔐 Login Credentials
- **Admin**: `admin` / `admin123`
- **Staff**: `staff` / `staff123`

## ✅ Verification Checklist

1. ✅ MySQL service is running
2. ✅ Database `VibeWorkspaceDB` exists
3. ✅ Backend starts without errors (http://localhost:5000)
4. ✅ Frontend loads (http://localhost:3000)
5. ✅ Can login with admin credentials
6. ✅ Sample data is loaded (check Students page)

## 🆘 Troubleshooting

### "Unable to connect to MySQL hosts"
- **Check**: MySQL service is running
- **XAMPP**: Start MySQL from XAMPP Control Panel
- **MySQL Server**: Run `net start mysql80` as Administrator
- **Test**: Try connecting with MySQL Workbench or phpMyAdmin

### "Database does not exist"
- **Create**: `CREATE DATABASE VibeWorkspaceDB;`
- **XAMPP**: Use phpMyAdmin interface
- **MySQL**: Use command line or MySQL Workbench

### "Access denied for user 'root'"
- **Check**: Password in connection string matches MySQL root password
- **XAMPP**: Default password is empty (no password)
- **MySQL Server**: Use the password you set during installation

### Port 5000 or 3000 already in use
- **Backend**: The app will auto-increment to 5001, 5002, etc.
- **Frontend**: React will ask to use a different port (usually 3001)

## 🎯 Quick Commands Reference

```bash
# Check MySQL service status (Windows)
sc query mysql80

# Start MySQL service (Windows - as Administrator)
net start mysql80

# Stop MySQL service (Windows - as Administrator)  
net stop mysql80

# Connect to MySQL command line
mysql -u root -p

# Show databases
SHOW DATABASES;

# Use specific database
USE VibeWorkspaceDB;

# Show tables
SHOW TABLES;
```

## 🔄 Alternative: Docker MySQL (Advanced)

If you prefer Docker:
```bash
docker run --name mysql-vibe -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=VibeWorkspaceDB -p 3306:3306 -d mysql:8.0

# Connection string:
# "Server=localhost;Database=VibeWorkspaceDB;User=root;Password=password;"
```

---

**Need Help?** The application will automatically create all tables and seed sample data on first run! 🎉
