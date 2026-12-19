# BlogSphere — Full Stack MERN Blog Application

A modern, responsive Blog Application built with the **MERN Stack** (**M**ongoDB, **E**xpress.js, **R**eact.js, **N**ode.js) and **Bootstrap 5**. Users can create, publish, view, search, like, edit, and delete blog posts stored in MongoDB.

---

## Features

- **Create & Publish Blog Posts** — Validated form with Title, Author Name, and Post Content fields (frontend + backend validation prevents empty or invalid posts).
- **Responsive Post Dashboard** — Displays MongoDB posts as modern cards with newest posts first, reading-time estimate, author initials avatar, creation/update dates, and like counts.
- **Read More / Single Post View** — Dedicated shareable URL (`/posts/:id`) displaying the full article, timestamps, and copy-link button.
- **Like Functionality** — Atomic MongoDB `$inc` counter via `PATCH /api/posts/:id/like`.
- **Update Functionality** — Clean Edit modal pre-filled with existing post data, updating MongoDB and `updatedAt` timestamp automatically.
- **Delete Functionality** — Confirmation modal before permanently removing a post from MongoDB.
- **Live Title Search** — Debounced search bar at the top of the app querying MongoDB with safe case-insensitive regex matching.
- **Notifications & Error Handling** — Toast alerts for success/error feedback, loading spinners, and friendly empty/error states.

---

## Project Structure

```text
FSD_Project/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection using Mongoose
│   ├── controllers/
│   │   └── postController.js   # CRUD + search + like controllers
│   ├── middleware/
│   │   └── errorHandler.js     # 404 & centralized error handler
│   ├── models/
│   │   └── Post.js             # Mongoose Post schema with timestamps
│   ├── routes/
│   │   └── postRoutes.js       # Express API routes
│   ├── .env.example            # Sample environment variables
│   ├── .gitignore
│   ├── package.json
│   └── server.js               # Express entry point
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── EditPostModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PostCard.jsx
│   │   │   ├── PostForm.jsx
│   │   │   └── ToastNotification.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   └── PostDetailPage.jsx
│   │   ├── services/
│   │   │   └── api.js          # Axios REST API client
│   │   ├── utils/
│   │   │   └── formatters.js   # Dates, reading time, avatars
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas connection string

---

## Step-by-Step Setup & Installation

### 1. Configure & Install Backend

Open a terminal in the `backend` folder:

```bash
cd backend
npm install
```

> **Windows PowerShell Note:** If you see an execution policy error running `npm`, use `npm.cmd install` and `npm.cmd run dev`.

Create/verify `backend/.env` (copy from `backend/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_blog_app
CLIENT_URL=http://localhost:5173
```

*(For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.)*

### 2. Configure & Install Frontend

Open a second terminal in the `frontend` folder:

```bash
cd frontend
npm install
```

Create/verify `frontend/.env` (copy from `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

1. **Ensure MongoDB is running** (e.g., Windows `MongoDB` service, `mongod`, or MongoDB Atlas).
2. **Start the Backend API** (from `backend/`):
   ```bash
   npm run dev
   ```
   You should see:
   ```text
   MongoDB connected: 127.0.0.1/mern_blog_app
   Server running on http://localhost:5000
   ```
3. **Start the Frontend** (from `frontend/`):
   ```bash
   npm run dev
   ```
   Open the URL shown in your terminal: **http://localhost:5173**

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server & MongoDB connection health check |
| `POST` | `/api/posts` | Create a new blog post |
| `GET` | `/api/posts` | Retrieve all posts (newest first). Supports `?search=keyword` |
| `GET` | `/api/posts/:id` | Retrieve a single post by MongoDB ID |
| `PUT` | `/api/posts/:id` | Update title, author, and content of a post |
| `DELETE` | `/api/posts/:id` | Delete a post by ID |
| `PATCH` | `/api/posts/:id/like` | Increment a post's like count by 1 |

---

## Production Build

To build the frontend for production:

```bash
cd frontend
npm run build
npm run preview
```

To run the backend without nodemon:

```bash
cd backend
npm start
```
