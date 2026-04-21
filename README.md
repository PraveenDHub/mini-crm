# Mini CRM — MERN Stack

A full-stack CRM application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- **Authentication**: JWT access token + bcrypt password hashing
- **Leads Module**: Create, update, list, search, filter, paginate, soft-delete
- **Companies Module**: Create, list, view details with associated leads
- **Tasks Module**: Create tasks for leads, assign users, update status (only assigned user or admin)
- **Dashboard**: Live aggregation stats (total leads, qualified leads, tasks due today, completed tasks)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, React Router, MUI, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JWT + bcrypt |

## Authorization Logic

- All routes are protected with JWT via `authMiddleware.js`
- The token is sent as `Authorization: Bearer <token>` header
- **Task updates**: Only the assigned user OR an admin can change task status — enforced in `taskController.js`:
  ```js
  const isAssigned = task.assignedTo.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isAssigned && !isAdmin) return res.status(403).json({ message: '...' });
  ```
- **Soft delete**: Leads have `isDeleted: true` flag; a Mongoose pre-find middleware automatically excludes them:
  ```js
  leadSchema.pre(/^find/, function(next) {
    if (!this._conditions.isDeleted) this.where({ isDeleted: false });
    next();
  });
  ```

## Project Structure

```
MiniCRM/
├── backend/
│   ├── controllers/      # Business logic
│   ├── middleware/        # JWT auth middleware
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routers
│   ├── seed.js            # Database seeder
│   ├── server.js          # Entry point
│   └── .env               # Environment variables
└── frontend/
    ├── src/
    │   ├── api/           # Axios instance
    │   ├── components/    # Layout, Sidebar
    │   ├── context/       # Auth context
    │   └── pages/         # All page components
    └── .env               # Frontend env vars
```

## Setup & Run

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`)

### Backend
```bash
cd backend
npm install
# Edit .env and set MONGO_URI, JWT_SECRET
node seed.js    # Seed test data (optional)
npm run dev     # Starts on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev     # Starts on http://localhost:5173
```

### Default Credentials (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@minicrm.com | Admin@123 |
| Sales | john@minicrm.com | John@123 |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| GET | /api/leads | List leads (search, filter, paginate) |
| POST | /api/leads | Create lead |
| PUT | /api/leads/:id | Update lead |
| DELETE | /api/leads/:id | Soft delete lead |
| GET | /api/companies | List companies |
| GET | /api/companies/:id | Company detail + leads |
| POST | /api/companies | Create company |
| GET | /api/tasks | List tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task (assigned user/admin only) |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/dashboard/stats | Aggregated dashboard stats |
