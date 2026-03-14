# ⚡ TaskAPI — Full Stack App (Node.js + React + Vite)

A full-stack application featuring a **Node.js/Express** REST API with **JWT authentication**, **role-based access control**, and a **React** frontend dashboard.

---

## 📁 Project Structure

```
taskapi/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Register, Login, GetMe
│   │   └── taskController.js  # CRUD + Admin Stats
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + role authorize
│   │   └── errorHandler.js    # Central error handling
│   ├── models/
│   │   ├── User.js            # User schema (with password hashing)
│   │   └── Task.js            # Task schema
│   ├── routes/
│   │   ├── auth.js            # /api/v1/auth/*
│   │   └── tasks.js           # /api/v1/tasks/*
│   ├── .env.example           # Copy to .env and fill values
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js              # Entry point
│   └── swagger.yaml           # API docs
├── frontend/vite-project/
    │
    ├── index.html                    ← HTML shell + Google Fonts (Syne + DM Sans)
    ├── vite.config.js                ← Vite config + API proxy to backend
    ├── package.json                  ← Dependencies (React, Axios, react-hot-toast)
    ├── README.md
    │
    └── src/
        ├── main.jsx                  ← Entry point — mounts React + Toaster
        ├── App.jsx                   ← Root — shows AuthPage or Dashboard
        ├── index.css                 ← CSS variables, resets, keyframe animations
        │
        ├── utils/
        │   ├── api.js                ← Axios instance + all API calls
        │   └── AuthContext.jsx       ← Global auth state (Context API)
        |
        ├── components/
        │   ├── ui.module.css         ← Reusable styles: btn, input, badge, spinner, skeleton
        │   ├── TaskCard.jsx          ← Single task card (status/priority badges, edit/delete)
        │   ├── TaskCard.module.css
        │   ├── TaskModal.jsx         ← Create / Edit task modal (backdrop + form)
        │   └── TaskModal.module.css
        │
        └── pages/
            ├── AuthPage.jsx          ← Login & Register (split-screen layout)
            ├── AuthPage.module.css
            ├── Dashboard.jsx         ← Main page: task grid, filters, admin stats
            └── Dashboard.module.css
```

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- [Node.js](https://nodejs.org/) v16 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **OR** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

### Step 1 — Clone & Setup Backend

```bash
# 1. Go into backend folder
cd taskapi/backend

# 2. Install dependencies
npm install

# 3. Create your .env file
cp .env.example .env

# 4. Open .env and set your values:
#    MONGO_URI=mongodb://localhost:27017/taskapi
#    JWT_SECRET=any_long_random_string_here

# 5. Start the backend
npm run dev
```

✅ Backend runs at: `http://localhost:5000`  
📚 API Docs (Swagger): `http://localhost:5000/api-docs`

---

### Step 2 — Setup Frontend

```bash
# In a NEW terminal window
cd taskapi/frontend

# Install dependencies
npm install

# Start the React app
npm start
```

✅ Frontend runs at: `http://localhost:3000`

---

## 🐳 Docker Setup (Optional — Runs Everything Together)

```bash
# From the root taskapi/ folder
docker-compose up --build
```

This starts MongoDB + Backend automatically. Then start the frontend separately with `npm start`.

---

## 🔑 API Endpoints

### Authentication (`/api/v1/auth`)

| Method | Endpoint         | Access  | Description            |
|--------|-----------------|---------|------------------------|
| POST   | `/auth/register` | Public  | Register new user      |
| POST   | `/auth/login`    | Public  | Login & get JWT token  |
| GET    | `/auth/me`       | Private | Get current user info  |

### Tasks (`/api/v1/tasks`)

| Method | Endpoint              | Access       | Description                  |
|--------|-----------------------|--------------|------------------------------|
| GET    | `/tasks`              | Private      | Get tasks (own or all)       |
| POST   | `/tasks`              | Private      | Create new task              |
| GET    | `/tasks/:id`          | Private      | Get single task              |
| PUT    | `/tasks/:id`          | Private      | Update task                  |
| DELETE | `/tasks/:id`          | Private      | Delete task                  |
| GET    | `/tasks/admin/stats`  | Admin Only   | Get task statistics          |

---

## 🔐 Security Features

| Feature | Implementation |
|---------|---------------|
| Password Hashing | bcryptjs with 12 salt rounds |
| JWT Authentication | Signed tokens, 7-day expiry |
| Role-Based Access | `user` vs `admin` roles |
| Input Validation | express-validator on all inputs |
| Rate Limiting | 100 requests/15 min per IP |
| Error Handling | Centralized error middleware |
| Body Size Limit | 10kb max request body |

---

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose ODM
- JWT (jsonwebtoken)
- bcryptjs (password hashing)
- express-validator (input validation)
- Swagger UI (API docs)

**Frontend:**
- React.js (Create React App)
- Axios (HTTP client)
- React Context API (global state)

---

## 📊 Database Schema

### User
```js
{
  name:      String  (required, min 2 chars)
  email:     String  (required, unique)
  password:  String  (hashed, never returned in queries)
  role:      "user" | "admin"  (default: "user")
  createdAt: Date
  updatedAt: Date
}
```

### Task
```js
{
  title:       String  (required, 3–100 chars)
  description: String  (optional, max 500 chars)
  status:      "pending" | "in-progress" | "completed"
  priority:    "low" | "medium" | "high"
  user:        ObjectId → User  (owner reference)
  createdAt:   Date
  updatedAt:   Date
}
```

---

## 📈 Scalability Notes

### Current Architecture
This is a **monolithic** application — one backend handles everything. This is perfect for early-stage development.

### Scaling Path

1. **Horizontal Scaling** — Run multiple backend instances behind a load balancer (e.g., Nginx, AWS ALB). JWT is stateless, so this works without session sharing.

2. **Caching with Redis** — Cache frequently read data (e.g., admin stats) in Redis. Cuts DB queries dramatically.
   ```js
   // Example: Cache stats for 60 seconds
   const cached = await redis.get("admin:stats");
   if (cached) return JSON.parse(cached);
   ```

3. **Microservices** — Split into separate services as traffic grows:
   - `auth-service` — handles user registration/login
   - `task-service` — handles task CRUD
   - `notification-service` — sends emails/alerts

4. **Database Scaling** — MongoDB supports sharding (splitting data across servers) and replica sets (automatic failover + read scaling).

5. **Message Queues** — Use RabbitMQ or AWS SQS for async tasks (e.g., sending welcome emails) so the API response stays fast.

6. **Docker + Kubernetes** — Containerize each service (Dockerfile included) and use Kubernetes to auto-scale based on traffic.

---

## 📬 API Documentation

Swagger UI is available at **`http://localhost:5000/api-docs`** when the server is running.

To test protected routes:
1. Register or Login via the API
2. Copy the `token` from the response
3. Click **Authorize** in Swagger UI
4. Enter: `Bearer <your_token>`

---

## 👤 Creating an Admin User

By default, all registrations create `user` role accounts. To create an admin:

**Option 1 — MongoDB Compass / Shell:**
```js
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "admin" } }
)
```

**Option 2 — Directly in .env for seeding:**
You can write a seed script to create an admin on startup.

---

## 🧪 Testing with curl

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"pass123"}'

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"pass123"}'

# Create Task (replace TOKEN with your JWT)
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My first task","priority":"high"}'
```