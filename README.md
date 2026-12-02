# EventHive API

A modular backend REST API for event management and ticket booking built with **Node.js**, **TypeScript**, **Express 5**, and **PostgreSQL** (`pg` Pool with parameterized raw SQL queries).

## Live Deployment

- **Base URL:** `https://event-hive-server-umber.vercel.app`

## Technical Interview Videos

- **JWT Authentication Flow:** [Watch Video](https://drive.google.com/file/d/1iM0tWutWh1P7cBTl9BwnQ-9nkjcL-9XW/view?usp=sharing)
- **Role-Based Authorization:** [Watch Video](https://drive.google.com/file/d/1YvzP0jllTI9qI1IcnmFsOY7EZqO-3Ap5/view?usp=sharing)

---

## Tech Stack

- **Runtime:** Node.js
- **Language:** TypeScript (`strict: true`)
- **Framework:** Express 5 (`express`)
- **Database:** PostgreSQL (`pg` native `Pool`, parameterized SQL, transactions with `FOR UPDATE`)
- **Authentication & Security:** `bcryptjs`, `jsonwebtoken`
- **Build & Dev:** `tsx`, `tsup`

---

## Project Setup

### 1. Clone the repository
```sh
git clone https://github.com/ranak8811/EventHive.git
cd EventHive
```

### 2. Install dependencies
```sh
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your values:
```sh
cp .env.example .env
```

`.env.example`:
```env
PORT=4000
DATABASE_URL=postgresql://username:password@host:5432/eventhive?sslmode=require
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Server port | `4000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `JWT_SECRET` | Secret key used to sign/verify JWTs | `your_super_secret_jwt_key` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |

### 4. Run the server
```sh
# Development (watch mode)
npm run dev

# Production build & start
npm run build
npm start
```

---

## Authentication & Authorization

- Protected endpoints require a JWT in the `Authorization` header. Both formats are accepted:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Authorization: <JWT_TOKEN>`
- JWT payload: `{ "id": <user_id>, "role": "<attendee | organizer>" }`
- Roles:
  - `attendee`: Browse/search events, book tickets, view and cancel own bookings.
  - `organizer`: All attendee permissions (except booking their own events), plus creating, updating, and deleting their own events.

---

## API Endpoints

Base path: `/api/v1`

### Authentication

#### 1. User Registration
- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request Body:** (`role` is optional and defaults to `attendee`; accepts `attendee` or `organizer`)
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
    }
  }
  ```
- **Errors:** `400` validation failure · `409` email already registered

#### 2. User Login
- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer"
      }
    }
  }
  ```
- **Errors:** `400` validation failure · `401` invalid email or password

---

### Events

#### 3. Create Event
- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Request Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.00
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Errors:** `400` validation failure · `401` unauthorized · `403` forbidden (not an organizer)

#### 4. Get All Events
- **Endpoint:** `GET /api/v1/events` (optional query: `?search=TypeScript`)
- **Access:** Public
- **Behavior:** Case-insensitive `ILIKE` search on `title` or `description`; ordered by `created_at DESC`. Returns `data: []` when empty.
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
      }
    ]
  }
  ```

#### 5. Get Single Event by ID
- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Errors:** `400` invalid id · `404` event not found

#### 6. Update Event
- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Updatable Fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required)
- **Seat Adjustment Rule:** When `total_seats` is updated, `available_seats` is recalculated as `new_total_seats - confirmed_tickets_sold`. Rejects with `400` if negative.
- **Success Response (`200 OK`):** Returns the updated event object.
- **Errors:** `400` validation failure / `total_seats` below sold tickets · `401` · `403` not the owner · `404` event not found

#### 7. Delete Event
- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Rule:** Blocked with `400` if the event has any `confirmed` bookings. Cancelled bookings are removed via cascade delete.
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Errors:** `400` event has confirmed bookings / invalid id · `401` · `403` not the owner · `404` event not found

---

### Bookings

#### 8. Book Event Tickets
- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```
- **Errors:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

#### 9. Get User Bookings
- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (returns bookings for `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Advanced Architecture",
          "date": "2026-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```
- **Errors:** `401` unauthorized

#### 10. Cancel Booking
- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (booking owner only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
- **Errors:** `400` invalid id / event already passed · `401` · `403` not the booking owner · `404` booking not found · `409` already cancelled
