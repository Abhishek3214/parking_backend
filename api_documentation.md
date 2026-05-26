# Smart Stadium Backend - API Specification & Endpoint Plan

This document outlines the detailed API specifications, including required request headers, body structures, and response payloads.

---

## 🌐 Global Response Structure

The backend employs project-wide NestJS Interceptors and Exception Filters to guarantee a unified success and error interface across all controllers.

### Successful Response Format
All successful API calls will return a `200 OK` or `210 Created` response wrapped as follows:
```json
{
  "success": true,
  "message": "Request successful",
  "data": { ... }
}
```

### Error Response Format
All exceptions, route mismatches, or DTO validation failures will return an appropriate HTTP error status (400, 401, 404, 500) wrapped as follows:
```json
{
  "success": false,
  "message": "Detailed error explanation or array of validation errors",
  "error_code": "BAD_REQUEST"
}
```

---

## 🔑 1. Authentication Module (Public)

Authentication endpoints to register and login users. They return a Bearer JWT Token to access secure stadium features.

### 1.1 Register User
* **Method & Endpoint:** `POST /auth/register`
* **Request Headers:**
  * `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user_id": "usr_75736572",
      "email": "user@example.com"
    }
  }
  ```

### 1.2 Login User
* **Method & Endpoint:** `POST /auth/login`
* **Request Headers:**
  * `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user_id": "usr_75736572",
      "email": "user@example.com"
    }
  }
  ```

---

## 🏆 2. Sports Events Module (Secure)

### 2.1 Fetch Sports Events List
* **Method & Endpoint:** `GET /events`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
* **Request Parameters:** None
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": [
      {
        "id": "65b2d71f7a77b8f9e0123456",
        "name": "Super Bowl LXI",
        "stadium_name": "Smart Stadium",
        "event_date": "2026-06-15T18:00:00.000Z"
      },
      {
        "id": "65b2d71f7a77b8f9e0123457",
        "name": "El Clásico Friendly",
        "stadium_name": "Smart Stadium",
        "event_date": "2026-07-20T19:30:00.000Z"
      }
    ]
  }
  ```

---

## 💺 3. Seat Selection Module (Secure)

### 3.1 Show Available Seats from Selected Direction
* **Method & Endpoint:** `GET /seats/available`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
* **Query Parameters:**
  * `eventId`: String (MongoDB ID of selected Event)
  * `direction`: String (`east` | `west` | `north` | `south`)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": [
      {
        "id": "65b2d71f7a77b8f9e0123488",
        "seat_code": "EG1-A1",
        "direction": "east",
        "is_booked": false,
        "gate_id": "65b2d71f7a77b8f9e0123471",
        "event_id": "65b2d71f7a77b8f9e0123456",
        "gate": {
          "id": "65b2d71f7a77b8f9e0123471",
          "gate_name": "EG1",
          "direction": "east",
          "max_capacity": 200,
          "current_traffic": 0
        }
      }
    ]
  }
  ```

### 3.2 Seat Booking & Gate Allocation
* **Method & Endpoint:** `POST /seats/book`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
  * `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "eventId": "65b2d71f7a77b8f9e0123456",
    "seatId": "65b2d71f7a77b8f9e0123488"
  }
  ```
  *(Note: The userId is securely derived in the backend from the decoding of your JWT token payload).*
* **System Logic (Smart Gate Allocation):**
  1. Compiles all Gates corresponding to the booked seat's direction.
  2. Allocates the gate displaying the lowest `current_traffic`.
  3. Increments gate `current_traffic` by 1.
  4. Generates a ticket using a secure random UUID.
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": {
      "id": "65b2d71f7a77b8f9e0123999",
      "ticket_uuid": "c044f5c0-12ab-44c3-adfa-18115682ee5f",
      "user_id": "usr_75736572",
      "seat_id": "65b2d71f7a77b8f9e0123488",
      "gate_id": "65b2d71f7a77b8f9e0123471",
      "event_id": "65b2d71f7a77b8f9e0123456",
      "qr_code": "{\"ticket_uuid\":\"c044f5c0-12ab-44c3-adfa-18115682ee5f\",\"user_id\":\"usr_75736572\",\"event_id\":\"65b2d71f7a77b8f9e0123456\",\"seat_id\":\"65b2d71f7a77b8f9e0123488\",\"gate_id\":\"65b2d71f7a77b8f9e0123471\"}",
      "status": "booked",
      "gate": {
        "id": "65b2d71f7a77b8f9e0123471",
        "gate_name": "EG1",
        "current_traffic": 1
      },
      "seat": {
        "id": "65b2d71f7a77b8f9e0123488",
        "seat_code": "EG1-A1"
      }
    }
  }
  ```

---

## 🚪 4. Smart Gates Module (Secure)

### 4.1 Recommended Directional Gate
* **Method & Endpoint:** `GET /gates/recommended`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
* **Query Parameters:**
  * `direction`: String (`east` | `west` | `north` | `south`)
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": {
      "id": "65b2d71f7a77b8f9e0123472",
      "gate_name": "EG2",
      "direction": "east",
      "max_capacity": 200,
      "current_traffic": 0
    }
  }
  ```

---

## 🎟️ 5. QR Validation & Scanning Module (Secure)

### 5.1 Scanner Entry Check-In
* **Method & Endpoint:** `POST /tickets/checkin`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
  * `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "ticket_uuid": "c044f5c0-12ab-44c3-adfa-18115682ee5f"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User checked in successfully",
    "data": {}
  }
  ```

### 5.2 Scanner Exit Check-Out
* **Method & Endpoint:** `POST /tickets/checkout`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
  * `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "ticket_uuid": "c044f5c0-12ab-44c3-adfa-18115682ee5f"
  }
  ```
  *(Note: Successful checkout automatically updates the gate's `current_traffic` downwards by 1 inside a thread-safe transaction block).*
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "User checked out successfully",
    "data": {}
  }
  ```

---

## 🚗 6. Parking Spot Tracker Module (Secure)

### 6.1 Save Parked Vehicle Spot
* **Method & Endpoint:** `POST /parking/save`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
  * `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "latitude": 23.0225,
    "longitude": 72.5714,
    "parking_note": "Row D, near East Elevator escalator"
  }
  ```
* **Success Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": {
      "id": "65b2d71f7a77b8f9e0123511",
      "user_id": "usr_75736572",
      "latitude": 23.0225,
      "longitude": 72.5714,
      "parking_note": "Row D, near East Elevator escalator",
      "saved_at": "2026-05-24T12:31:00.000Z"
    }
  }
  ```

### 6.2 Fetch Saved Parking Location
* **Method & Endpoint:** `GET /parking/my-location`
* **Request Headers:**
  * `Authorization: Bearer <JWT_TOKEN>`
* **Query Parameters:** None *(extracted securely from the active token session)*
  * *Optional query parameter can be appended for administrator panel cross-checks:* `?user_id=usr_75736572`
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Request successful",
    "data": {
      "id": "65b2d71f7a77b8f9e0123511",
      "user_id": "usr_75736572",
      "latitude": 23.0225,
      "longitude": 72.5714,
      "parking_note": "Row D, near East Elevator escalator",
      "saved_at": "2026-05-24T12:31:00.000Z"
    }
  }
  ```
