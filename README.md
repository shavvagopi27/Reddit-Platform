# 🚀 Reddit Clone — Full-Stack Social Media App

A production-ready Reddit-style social media application built with **React**, **Node.js/Express**, **PostgreSQL**, and **Prisma ORM**.

---

## 📁 Project Structure

```
reddit-clone/
├── client/                     # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── posts/
│   │   │   │   ├── PostCard.jsx
│   │   │   │   ├── PostFeed.jsx
│   │   │   │   ├── PostSkeleton.jsx
│   │   │   │   └── SortBar.jsx
│   │   │   └── comments/
│   │   │       ├── CommentCard.jsx
│   │   │       └── CommentSection.jsx
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── PostPage.jsx
│   │   │   ├── CommunityPage.jsx
│   │   │   ├── CreatePostPage.jsx
│   │   │   ├── CreateCommunityPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── EditProfilePage.jsx
│   │   │   ├── SearchPage.jsx
│   │   │   ├── NotificationsPage.jsx
│   │   │   ├── SavedPostsPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── features/
│   │   │   ├── auth/authSlice.js
│   │   │   └── theme/themeSlice.js
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── store.js
│   │   └── index.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── package.json
│
└── server/                     # Node.js Backend
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── user.controller.js
    │   ├── post.controller.js
    │   ├── comment.controller.js
    │   ├── community.controller.js
    │   ├── vote.controller.js
    │   ├── notification.controller.js
    │   ├── search.controller.js
    │   └── upload.controller.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── user.routes.js
    │   ├── post.routes.js
    │   ├── comment.routes.js
    │   ├── community.routes.js
    │   ├── vote.routes.js
    │   ├── notification.routes.js
    │   ├── search.routes.js
    │   └── upload.routes.js
    ├── middleware/
    │   ├── auth.middleware.js
    │   ├── errorHandler.js
    │   └── validate.middleware.js
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.js
    ├── services/
    │   └── socket.service.js
    ├── utils/
    │   ├── prisma.js
    │   └── cloudinary.js
    ├── server.js
    ├── render.yaml
    └── package.json
```

---

## ✨ Features

### Core
- 🔐 JWT Authentication (signup, login, logout, protected routes)
- 👤 User profiles with avatars, bio, karma points
- 🏘️ Communities (subreddits) — create, join, leave, moderate
- 📝 Posts — text, image, link types with edit/delete
- ⬆️ Voting system — upvote/downvote posts and comments (no duplicates)
- 💬 Nested comments with threaded replies
- 🔍 Search across posts, communities, and users
- 🔔 Real-time notifications via Socket.IO
- 🌙 Dark mode with system preference detection
- 📜 Infinite scroll feed
- 🔖 Save/bookmark posts
- 👥 Follow users

### Admin / Moderation
- Community moderators
- Ban users from communities
- Delete any post/comment (mod privileges)

---

## ⚙️ Tech Stack

| Layer        | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18, Redux Toolkit, React Router v6 |
| Styling     | Tailwind CSS, dark mode             |
| HTTP Client | Axios                               |
| Backend     | Node.js, Express.js                 |
| Database    | PostgreSQL                          |
| ORM         | Prisma                              |
| Auth        | JWT + bcrypt                        |
| Realtime    | Socket.IO                           |
| File Upload | Cloudinary                          |
| Deployment  | Vercel (frontend), Render (backend) |

---

## 🛠️ Local Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (running locally or via cloud)
- Cloudinary account (free tier works)

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd reddit-clone

# Install root dev dependencies
npm install

# Install all dependencies
npm run install:all
```

### 2. Configure Backend Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
NODE_ENV=development
PORT=5000

# Your PostgreSQL connection string
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/reddit_clone"

# Generate a strong secret: openssl rand -base64 64
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# From cloudinary.com dashboard
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

CLIENT_URL=http://localhost:3000
```

### 3. Configure Frontend Environment

```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 4. Set Up Database

```bash
# From the server directory
cd server

# Create database tables
npm run db:push

# Seed with sample data
npm run db:seed
```

### 5. Run the Application

```bash
# From the project root — starts both frontend and backend
npm run dev
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Prisma Studio**: `npm run db:studio` → http://localhost:5555

### 6. Log In with Sample Accounts

| Email | Password | Role |
|-------|----------|------|
| alice@example.com | password123 | Moderator of r/technology |
| bob@example.com | password123 | Moderator of r/programming |
| carol@example.com | password123 | Regular user |

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | — |
| POST | `/api/auth/login` | Login | — |
| GET | `/api/auth/me` | Get current user | ✅ |

### Posts
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/posts?sort=hot&page=1` | Get feed | Optional |
| GET | `/api/posts/:id` | Get single post + comments | Optional |
| POST | `/api/posts` | Create post | ✅ |
| PUT | `/api/posts/:id` | Update post | ✅ |
| DELETE | `/api/posts/:id` | Delete post | ✅ |
| POST | `/api/posts/:id/save` | Toggle save | ✅ |

### Comments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/comments` | Add comment or reply | ✅ |
| PUT | `/api/comments/:id` | Edit comment | ✅ |
| DELETE | `/api/comments/:id` | Delete comment | ✅ |

### Communities
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/communities` | List communities | Optional |
| GET | `/api/communities/mine` | My communities | ✅ |
| GET | `/api/communities/:name` | Get community | Optional |
| POST | `/api/communities` | Create community | ✅ |
| PUT | `/api/communities/:name` | Update community | ✅ (mod) |
| POST | `/api/communities/:name/join` | Join/leave | ✅ |
| POST | `/api/communities/:name/ban` | Ban user | ✅ (mod) |

### Voting
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/votes` | Vote on post or comment | ✅ |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/:username` | Get profile | Optional |
| GET | `/api/users/:username/posts` | User's posts | Optional |
| GET | `/api/users/:username/comments` | User's comments | Optional |
| PUT | `/api/users/me/profile` | Update profile | ✅ |
| PUT | `/api/users/me/password` | Change password | ✅ |
| POST | `/api/users/:username/follow` | Follow/unfollow | ✅ |
| GET | `/api/users/saved` | Saved posts | ✅ |

### Notifications
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/notifications` | Get notifications | ✅ |
| GET | `/api/notifications/unread-count` | Unread count | ✅ |
| POST | `/api/notifications/read` | Mark as read | ✅ |

### Search
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/search?q=query&type=all` | Search everything | — |

### Upload
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/upload/image` | Upload post image | ✅ |
| POST | `/api/upload/avatar` | Upload avatar | ✅ |

---

## 🗄️ Database Schema

```
Users ──────────────────────────────────────────────────┐
  id, username, email, passwordHash, bio, avatarUrl,    │
  karma, isAdmin, createdAt                             │
                                                        │
Communities ─────────────────────────────────────────── │
  id, name, description, bannerUrl, iconUrl,           │
  isPrivate, memberCount, createdAt                    │
                                                        │
Posts ──────────────────────────────────────────────── │
  id, title, content, imageUrl, type (TEXT/IMAGE/LINK)│
  upvotes, downvotes, score, commentCount              │
  authorId → Users                                     │
  communityId → Communities                            │
                                                        │
Comments ───────────────────────────────────────────── │
  id, content, upvotes, downvotes, score               │
  authorId → Users                                     │
  postId → Posts                                       │
  parentId → Comments (self-relation for nesting)      │
                                                        │
Votes ──────────────────────────────────────────────── │
  id, value (1 or -1)                                  │
  userId → Users                                       │
  postId → Posts (optional)                            │
  commentId → Comments (optional)                      │
  unique(userId, postId) — prevents duplicate votes    │
                                                        │
CommunityMembership ─────────────────────────────────── │
  userId → Users                                       │
  communityId → Communities                            │
  unique(userId, communityId)                          │
                                                        │
CommunityModerator ──────────────────────────────────── │
  userId → Users, communityId → Communities            │
                                                        │
CommunityBan ────────────────────────────────────────── │
  userId → Users, communityId → Communities, reason    │
                                                        │
Notifications ───────────────────────────────────────── │
  type (POST_UPVOTE, COMMENT_UPVOTE, COMMENT_REPLY)   │
  receiverId, senderId → Users                         │
  postId, commentId (optional)                         │
                                                        │
SavedPost ───────────────────────────────────────────── │
  userId → Users, postId → Posts                       │
                                                        │
Follow ─────────────────────────────────────────────── │
  followerId, followingId → Users                      │
```

---

## 🚀 Deployment

### Deploy Backend to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo, select the `server` directory
4. Set these environment variables in Render dashboard:

```
NODE_ENV=production
DATABASE_URL=postgresql://...   ← From Render PostgreSQL or Supabase/Neon
JWT_SECRET=<generate strong key>
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLIENT_URL=https://your-frontend.vercel.app
```

5. Build command: `npm install && npx prisma generate && npx prisma db push`
6. Start command: `node server.js`

### Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo, set **Root Directory** to `client`
3. Add environment variable:

```
REACT_APP_API_URL=https://your-backend.onrender.com/api
REACT_APP_SOCKET_URL=https://your-backend.onrender.com
```

4. Deploy!

### Free Database Options

- **Neon** (neon.tech) — Serverless PostgreSQL, generous free tier
- **Supabase** (supabase.com) — PostgreSQL with extras
- **Render PostgreSQL** — Free 90-day trial

---

## 🔧 Development Tips

### Run Prisma Studio (visual DB browser)
```bash
npm run db:studio
```

### Reset database and re-seed
```bash
cd server
npx prisma db push --force-reset
npm run db:seed
```

### Generate Prisma client after schema changes
```bash
cd server
npm run db:generate
```

### Add Tailwind CSS IntelliSense
Install the **Tailwind CSS IntelliSense** VS Code extension for autocomplete.

---

## 🌐 Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `authenticate` | Client → Server | Send userId to join personal room |
| `notification` | Server → Client | New notification received |
| `join-post` | Client → Server | Join post room for live comments |
| `leave-post` | Client → Server | Leave post room |

---

## 🔒 Security Features

- JWT tokens with expiry
- bcrypt password hashing (cost factor 12)
- Rate limiting on all API routes (stricter on auth)
- Helmet.js security headers
- CORS configured to frontend origin only
- Input validation with express-validator
- Authorization checks on all mutations
- Cascade deletes via Prisma relations
- Duplicate vote prevention via unique DB constraints

---

## 🎨 Customization

### Change the brand color
Edit `client/tailwind.config.js`:
```js
colors: {
  reddit: {
    orange: '#FF4500',   // ← Change this
    blue: '#0079D3',     // ← And this
  }
}
```

### Add new post types
1. Add to the `PostType` enum in `server/prisma/schema.prisma`
2. Run `npx prisma db push`
3. Add the tab in `client/src/pages/CreatePostPage.jsx`

---

## 📄 License

MIT — feel free to use this for learning, portfolios, or as a starting point for your own projects.
