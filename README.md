# Vibe Workspace Management System

A full-stack web application for managing co-studying spaces, built with ASP.NET Core backend and React frontend.

## 🏢 Project Overview

Vibe Workspace is a comprehensive management system for co-studying and relaxation spaces. It handles student registration, study session tracking, coffee corner inventory management, and provides detailed analytics and reporting.

## 🛠️ Tech Stack

### Backend
- **ASP.NET Core 8.0** - Web API framework
- **Entity Framework Core** - ORM for database operations
- **MySQL** - Database
- **JWT Authentication** - Secure user authentication
- **AutoMapper** - Object mapping
- **BCrypt.Net** - Password hashing

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** - Styling framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Hot Toast** - Notifications
- **Lucide React** - Icons

## 🎨 Design Theme

The application features a modern, cozy design with:
- **Brown tones** (`#8B5E3C`) for primary elements
- **Beige/Burlap** (`#D2B48C`) for backgrounds and secondary elements
- **Natural green** (`#4CAF50`) for accents and success states
- Rounded cards, soft shadows, and clean typography

## 📋 Features

### 1. Student Management
- Add, edit, and delete student records
- Search functionality by name, phone, or college
- Track total sessions and spending per student
- Start study sessions directly from student list

### 2. Study Sessions
- Real-time session tracking with start/end times
- Automatic duration calculation and cost computation
- Integration with coffee corner purchases during session end
- Active sessions monitoring

### 3. Coffee Corner Management
- Complete inventory management system
- Track buy price, sell price, and stock quantities
- Low stock alerts and notifications
- Profit margin calculations
- Stock replenishment with price updates

### 4. Analytics Dashboard
- Today's income, profit, and study hours
- Revenue trend charts
- Top-selling products
- Recent sessions overview
- Low stock item alerts

### 5. Reports & Analytics
- Date range filtering for custom reports
- Revenue breakdown (study vs coffee)
- Product performance analysis
- CSV export functionality
- Visual charts and graphs

### 6. Settings Management
- Configurable hourly rates
- Tax percentage settings
- Workspace name customization
- Password management
- System information

## ⚡ Run without installing anything (recommended)

The app now uses a local **SQLite** database file by default, so no MySQL server is needed.

1. Download the `VibeWorkspace-Windows` package (built by the *Build Windows app* GitHub Action, or locally with `./scripts/build-windows-app.sh`).
2. Unzip it anywhere and double-click `VibeWorkspace.API.exe`. The browser opens at `http://localhost:5000`. Keep the black window open while using the app; closing it stops the app.

### Where is the data?
- Database: `Documents\VibeWorkspace\vibeworkspace.db` (outside the app folder, so updating or deleting the app never touches it).
- Backups: `Documents\VibeWorkspace\Backups\` — one on every start and one every 24 hours; the newest 60 are kept.
- To change the folder (e.g. to a OneDrive/Google Drive folder for off-PC copies), set `Database:DataFolder` in `appsettings.json`.
- To restore a backup: close the app, replace `vibeworkspace.db` with the backup file (renamed to `vibeworkspace.db`), start the app.

### Moving existing data from MySQL (one time)
Put the old MySQL connection string in `appsettings.json` → `Database:ImportFromMySql`, with MySQL running, and start the app once. All records are copied with their IDs. The import only runs while the local database is empty; afterwards clear the setting.

### Keep using MySQL instead
Set `Database:Provider` to `MySql` and fill `ConnectionStrings:DefaultConnection`.

## 🚀 Getting Started (development)

### Prerequisites

- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/)
- [Git](https://git-scm.com/)

### Backend Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd "Vibe Workspace"
   ```

2. **Configure MySQL Database:**
   - Create a new MySQL database named `VibeWorkspaceDB`
   - Update the connection string in `backend/VibeWorkspace.API/appsettings.json`:
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=localhost;Database=VibeWorkspaceDB;User=root;Password=yourpassword;"
     }
   }
   ```

3. **Install backend dependencies and run:**
   ```bash
   cd backend/VibeWorkspace.API
   dotnet restore
   dotnet run
   ```

   The API will be available at `http://localhost:5000`

### Frontend Setup

1. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

### Database Initialization

The application automatically creates the database schema and seeds initial data on first run, including:
- Default admin user: `admin` / `admin123`
- Default staff user: `staff` / `staff123`
- Sample products for the coffee corner
- Default settings (hourly rate: $15.00)

## 🔐 Default Login Credentials

### Admin Account
- **Username:** `admin`
- **Password:** `admin123`

### Staff Account
- **Username:** `staff`
- **Password:** `staff123`

## 📊 Database Schema

### Core Tables
- **Students** - Student information and registration details
- **Sessions** - Study session records with timing and costs
- **Products** - Coffee corner inventory items
- **Sales** - Individual product sales linked to sessions
- **Users** - System users (admin/staff)
- **Settings** - Configurable system settings

## 🏗️ Project Structure

```
Vibe Workspace/
├── backend/
│   ├── VibeWorkspace.API/          # Web API controllers and startup
│   ├── VibeWorkspace.Core/         # Domain models and interfaces
│   └── VibeWorkspace.Infrastructure/ # Data access and repositories
├── frontend/
│   ├── src/
│   │   ├── components/             # Reusable React components
│   │   ├── contexts/               # React contexts (Auth)
│   │   ├── pages/                  # Main application pages
│   │   ├── services/               # API service layer
│   │   └── types/                  # TypeScript type definitions
│   └── public/                     # Static assets
└── README.md
```

## 🔧 Configuration

### Backend Configuration (`appsettings.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=VibeWorkspaceDB;User=root;Password=yourpassword;"
  },
  "JwtSettings": {
    "SecretKey": "YourSecretKeyHere"
  }
}
```

### Frontend Configuration
The frontend automatically connects to the backend API at `http://localhost:5000`. Update the `API_BASE_URL` in `src/services/api.ts` if needed.

## 🚀 Deployment

### Backend Deployment
1. Publish the application:
   ```bash
   cd backend/VibeWorkspace.API
   dotnet publish -c Release -o ./publish
   ```

2. Deploy to your preferred hosting service (IIS, Azure, AWS, etc.)

### Frontend Deployment
1. Build the production version:
   ```bash
   cd frontend
   npm run build
   ```

2. Deploy the `build` folder to your web server or CDN

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation in the code comments
- Review the API endpoints using Swagger UI at `http://localhost:5000/swagger`

## 🔮 Future Enhancements

- Mobile app support
- Email notifications
- Advanced reporting with PDF generation
- Multi-location support
- Integration with payment gateways
- Membership management
- Booking system for private study rooms

---

**Built with ❤️ for productive study spaces**
