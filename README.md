# Mini Messenger

**Mini Messenger** is a lightweight, full-stack messaging application built with React and Express. It allows users to create and customize their profiles, manage a personal friends list, and exchange text and image-based messages through a clean, RESTful architecture.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Architecture](#database-architecture)
- [Application Routes](#application-routes)
- [Roadmap](#roadmap)

---

## Features

### Authentication & Security
* **User Registration & Login.** Secure account creation and authentication powered by JWT (`passport-jwt`) and password hashing (`bcryptjs`).
* **Input Validation & Protection.** Server-side request sanitization via `express-validator` alongside rate-limiting (`express-rate-limit`) and CORS protection.

### User Profile Management
* **Profile Customization.** Users can view and update their personal details, including username and bio.
* **Avatar Uploads.** Support for uploading and updating profile pictures handled via `multer`.

### Social & Friends List
* **Friend Management.** Users can search for other registered users and add or remove them from a personal friends list for quick access.

### Messaging System
* **One-on-One Direct Messaging.** Send and receive private text messages between users via clean RESTful API endpoints.
* **Image Sharing.** Attach and send image files directly within chat conversations.
* **Conversation History.** View chronological chat logs per friend with manual refresh support.

---

## Tech Stack

### Back-end

| Layer       | Technology                 |
| ----------- | -------------------------- |
| Runtime     | Node.js (ESM)              |
| Framework   | Express 5                  |
| ORM         | Prisma 7                   |
| Database    | PostgreSQL                 |
| Auth        | JWT & Passport-jwt         |
| Hashing     | bcryptjs                   |
| Security    | cors, express-rate-limit   |
| Validation  | express-validator          |
| File Upload | multer                     |
|File Storage |	Cloudinary

### Front-end

| Layer       | Technology       |
| ----------- | ---------------- |
| Runtime     | Node.js (ESM)    |
| Framework   | React / Vite     |
| HTTP Client | axios            |
| Styling     | Tailwind CSS     |
| Routing     | React Router DOM |
| Validation  | validator.js     |

---
---

## Project Structure

```
Mini_messenger/
├── .gitignore
├── README.md
│
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── app.js
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── config/          # Passport JWT & Cloudinary configurations
│       ├── controllers/     # Request handlers & business logic
│       ├── lib/              # Prisma client instance
│       ├── middlewares/     # Auth guards, Multer memory upload, error handlers
│       ├── routes/          # Express API route definitions
│       ├── ulti/             # Helper utilities (e.g., Cloudinary upload/delete wrappers)
│       └── validators/      # express-validator schemas
│
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/             # Axios instance & API endpoint functions
        ├── components/      # Reusable UI components
        ├── context/         # AuthContext for global user & JWT state
        ├── pages/           # Route views (Login, Register, Chat, Profile)
        └── utils/           # Client-side validation (validator.js) & formatters
```

---

## Database Architecture

The system uses a 3-table relational schema designed to map out users, their messages and friends.

### 1. Database ER Diagram


```mermaid
erDiagram
    USER ||--o{ Message : "sends (senderId)"
    USER ||--o{ Message : "receives (recipientId)"
    USER ||--o{ Friendship : "initiates (userId)"
    USER ||--o{ Friendship : "is added as (friendId)"

    USER {
        String id PK
        String email UK
        String username UK
        String password
        String bio "Nullable"
        String avatarUrl "Nullable"
        String avatarPublicId "Nullable"
        DateTime createdAt
    }

    Message {
        String id PK
        String content "Nullable"
        String imageUrl "Nullable"
        String imagePublicId "Nullable"
        Boolean isRead "Default: false"
        String senderId FK
        String recipientId FK
        DateTime createdAt
    }

    Friendship {
        String id PK
        String userId FK
        String friendId FK
        DateTime createdAt
    }
```

### 2. Table Specifications

#### User

Stores user account credentials and profile details.

| Field            | Type     | Attributes      | Description                                                |
| :--------------- | :------- | :-------------- | :--------------------------------------------------------- |
| `id`             | String   | @id, UUID       | Unique user identifier                                     |
| `email`          | String   | @unique         | User login credential                                      |
| `username`       | String   | @unique         | Unique display handle and search identifier                |
| `password`       | String   | Encrypted       | Hashed password string (Bcrypt)                            |
| `bio`            | String   | Optional        | User profile biography                                     |
| `avatarUrl`      | String   | Optional        | Cloudinary secure URL for user profile picture             |
| `avatarPublicId` | String   | Optional        | Cloudinary asset ID used for deleting outdated avatars     |
| `createdAt`      | DateTime | @default(now()) | Account registration timestamp                             |

#### Message

Stores direct messages and attached media exchanged between users.

| Field           | Type     | Attributes                               | Description                                                       |
| :-------------- | :------- | :--------------------------------------- | :---------------------------------------------------------------- |
| `id`            | String   | @id, UUID                                | Unique message identifier                                         |
| `content`       | String   | Optional                                 | Text body (either `content` or `imageUrl` is required)            |
| `imageUrl`      | String   | Optional                                 | Cloudinary secure URL for attached image (if any)                 |
| `imagePublicId` | String   | Optional                                 | Cloudinary asset ID used for deleting outdated message images     |
| `isRead`        | Boolean  | @default(false)                          | Recipient read status (`false` for unread)                        |
| `senderId`      | String   | FK (User.id), @relation("SentMessages")  | Sender user identifier                                            |
| `recipientId`   | String   | FK (User.id), @relation("ReceivedMessages") | Recipient user identifier                                      |
| `createdAt`     | DateTime | @default(now())                          | Message creation timestamp                                        |

#### Friendship

Stores directed friend connections for quick contact lookup.

| Field       | Type     | Attributes                                  | Description                                       |
| :---------- | :------- | :------------------------------------------ | :------------------------------------------------ |
| `id`        | String   | @id, UUID                                   | Unique friendship record identifier               |
| `userId`    | String   | FK (User.id), @@unique([userId, friendId])  | Friend list owner identifier                      |
| `friendId`  | String   | FK (User.id), @@unique([userId, friendId])  | Added friend user identifier                      |
| `createdAt` | DateTime | @default(now())                             | Timestamp when the friend was added               |

## Application Routes

- **Token Issue & Lifecycle**: Upon successful authentication, the backend issues a single JWT with a 12-hour expiration window. This specific timeframe is chosen to ensure users are prompted to re-authenticate daily as this project is not able to implement Dual Token Mechanism.
- **Token Transmission**: For any protected routes, the frontend client must attach this token to the HTTP request's `Authorization` header as a `Bearer` token.
- **Request Hydration**: The `passport-jwt` middleware intercepts these protected requests, verifies the token's signature, and automatically hydrates the Express `req.user` object with the authenticated user's credentials.


### Back-end

#### Authentication

| Method | Endpoint           | Access | Description                                                                                                                                   |
| :----- | :----------------- | :----- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST` | `/api/auth/signup` | Public | Registers a new user, hashes the password, and creates a record in DB. Rate limited: max 10 requests per 15 minutes per IP (returns 429).     |
| `POST` | `/api/auth/login`  | Public | Validates user credentials and issues a signed JWT valid for 12 hours. Rate limited: max 10 requests per 15 minutes per IP (returns 429).     |

#### Profile & User Management

| Method  | Endpoint                  | Access | Description                                                                                 |
| :------ | :------------------------ | :----- | :------------------------------------------------------------------------------------------ |
| `GET`   | `/api/users/me`           | User   | Retrieves the currently authenticated user's profile details (used for session hydration).  |
| `PATCH` | `/api/users/me`           | User   | Updates the current user's profile (`username`, `bio`) and uploads a new avatar via Multer. |
| `GET`   | `/api/users/:id`          | User   | Retrieves public profile details of a specific user.                                        |
| `GET`   | `/api/users?search=query` | User   | Searches for registered users by `username` or `email` to add as friends.                   |

#### Message Management

| Method   | Endpoint                   | Access | Description                                                                                             |
| :------- | :------------------------- | :----- | :------------------------------------------------------------------------------------------------------ |
| `GET`    | `/api/messages`            | User   | Returns active conversation previews along with unread message counts per sender.                       |
| `GET`    | `/api/messages/:friendId`  | User   | Retrieves chronological message history with a specific friend and marks incoming messages as read.     |
| `POST`   | `/api/messages/:friendId`  | User   | Sends a new text and/or image message (via Multer & Cloudinary) to the specified friend.                |
| `DELETE` | `/api/messages/:messageId` | User   | Deletes a specific message sent by the current user and cleans up any attached Cloudinary image.        |

#### Friends Management

| Method   | Endpoint               | Access | Description                                                         |
| :------- | :--------------------- | :----- | :------------------------------------------------------------------ |
| `GET`    | `/api/friends`         | User   | Retrieves the authenticated user's complete friends list.           |
| `POST`   | `/api/friends/:userId` | User   | Adds another user to the current user's friends list.               |
| `DELETE` | `/api/friends/:userId` | User   | Removes a user from the current user's friends list.                |

### Front-end

| Path              | Access / Guard  | Component / Page Description                                                                                   |
| :---------------- | :-------------- | :------------------------------------------------------------------------------------------------------------- |
| `/`               | Dynamic         | Displays the landing page for guests, or the main chat dashboard (empty conversation state) for logged-in users. |
| `/signup`         | Unauthed Only   | Handles account registration form rendering and client-side validation.                                        |
| `/login`          | Unauthed Only   | Handles user login form submission and stores the received JWT.                                                |
| `/chat/:friendId` | Protected Guard | Displays full message history with the selected friend and an input box for sending text or image messages.    |
| `/profile`        | Protected Guard | Allows viewing and editing the user's profile details (`username`, `bio`, and avatar upload).                  |
| `/friends`        | Protected Guard | Displays the user's friends list with search, add, and remove capabilities.                                    |

---

## Roadmap

- [x] **Phase 1: Planning & Architecture** — Define tech stack, database ER diagram, and RESTful API routes.
- [ ] **Phase 2: Backend Setup & Auth** — Initialize Express 5, Prisma 7, PostgreSQL, and JWT authentication (`signup` & `login`).
- [ ] **Phase 3: Core Backend APIs** — Implement user profile management, Cloudinary image uploads, friend CRUD, and messaging endpoints.
- [ ] **Phase 4: Frontend Foundation** — Set up React/Vite, Tailwind CSS, Axios interceptors, `AuthContext`, and route guards.
- [ ] **Phase 5: UI Integration & Polish** — Connect all frontend views to backend APIs, add manual refresh, and test end-to-end flows.

### Planned for Future Releases
- **Group chat:** Allow users to create and send messages in group chats.

---
