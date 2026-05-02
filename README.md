# Team Task Manager

A full-stack project and task management web application with role-based access control (Admin/Member).

![Dashboard](screenshots/dashboard.png)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcrypt |
| Deployment | Railway |

---

## Features

- **Authentication** — Signup, login, JWT sessions
- **RBAC** — Admin can manage everything; Members can view and update assigned tasks
- **Projects** — Create, update, delete; assign team members; color-coded
- **Tasks** — Full CRUD, status board (todo/in-progress/done), priority levels, deadlines
- **Dashboard** — Stats overview, completion progress, recent activity
- **Overdue detection** — Tasks past deadline are visually flagged

---

## Folder Structure

```
team-task-manager/
├── backend/
│   ├── controllers/         # Business logic
│   │   ├── auth.controller.js
│   │   ├── project.controller.js
│   │   ├── task.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js     # JWT protect + role guard
│   │   └── validate.middleware.js # express-validator
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── project.routes.js
│   │   ├── task.routes.js
│   │   └── user.routes.js
│   ├── .env.example
│   ├── railway.toml
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js           # Axios instance + interceptors
    │   ├── components/
    │   │   ├── Layout.jsx          # Sidebar + navigation
    │   │   ├── Modal.jsx
    │   │   └── TaskForm.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Projects.jsx
    │   │   ├── ProjectDetail.jsx   # Kanban board per project
    │   │   └── Tasks.jsx           # All tasks with filters
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── railway.toml
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/team-task-manager.git
cd team-task-manager

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# backend/.env
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/teamtaskmanager
JWT_SECRET=your_super_secret_key_change_this
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

```bash
# frontend/.env
echo "VITE_API_URL=http://localhost:5000/api" > frontend/.env
```

### 3. Run dev servers

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

App runs at: `http://localhost:5173`

> **First signup** automatically becomes Admin.

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Projects
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/projects` | All users |
| GET | `/api/projects/:id` | Member+ |
| POST | `/api/projects` | All users |
| PUT | `/api/projects/:id` | Owner/Admin |
| DELETE | `/api/projects/:id` | Owner/Admin |
| POST | `/api/projects/:id/members` | Owner/Admin |
| DELETE | `/api/projects/:id/members/:userId` | Owner/Admin |

### Tasks
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List (filterable by status, priority, projectId) |
| GET | `/api/tasks/dashboard` | Dashboard stats |
| GET | `/api/tasks/:id` | Single task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Users
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/users` | All users |
| PUT | `/api/users/profile` | Update own profile |
| PUT | `/api/users/:id/role` | Admin only |

---

## Deployment on Railway

### Deploy Backend

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub Repo
2. Select the `backend/` folder as root (or use monorepo config)
3. Add these environment variables in Railway dashboard:
   ```
   PORT=5000
   MONGO_URI=<your_mongodb_atlas_uri>
   JWT_SECRET=<strong_random_string>
   NODE_ENV=production
   CLIENT_URL=<your_frontend_railway_url>
   ```
4. Railway auto-detects Node and runs `node server.js`

### Deploy Frontend

1. New Railway service → Deploy from GitHub → select `frontend/` folder
2. Add environment variable:
   ```
   VITE_API_URL=https://<your-backend>.railway.app/api
   ```
3. Railway builds with `npm run build` and serves with `npx serve dist`

### One-Click Deploy (Monorepo)

You can also create two Railway services from the same repo using the root directory setting in Railway's service configuration.

---

## Role Permissions Summary

| Action | Admin | Member |
|---|---|---|
| Create projects | ✅ | ✅ |
| Delete any project | ✅ | Owner only |
| Add/remove members | ✅ | Owner only |
| Create tasks | ✅ | If project member |
| Update any task | ✅ | Assigned tasks (status only) |
| Delete tasks | ✅ | Creator/Project owner |
| Manage user roles | ✅ | ❌ |

---

## Screenshots

| Page | Preview |
|---|---|
| Login | `screenshots/login.png` |
| Dashboard | `screenshots/dashboard.png` |
| Projects | `screenshots/projects.png` |
| Task Board | `screenshots/taskboard.png` |

---

## Author

**Rishabh Dubey**  
B.Tech IT — ABES Engineering College  
[LinkedIn](https://linkedin.com/in/therishabhdubey) | [GitHub](https://github.com/therishabhdubey)
