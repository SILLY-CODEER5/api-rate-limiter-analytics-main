# RateGuard: Full-Stack API Rate Limiter & Analytics Platform

RateGuard is a production-style, educational rate-limiting sandbox. It features three manually coded rate-limiting algorithms implemented in-memory (using JavaScript Map structures) without external libraries. It demonstrates core concepts in backend engineering, API middleware design, JWT authentication, state management, and real-time telemetry rendering.

---

## Table of Contents
1. [System Architecture Diagram](#system-architecture-diagram)
2. [Setup Guide](#setup-guide)
3. [API Documentation](#api-documentation)
4. [Rate Limiting Algorithms Explained](#rate-limiting-algorithms-explained)
5. [Algorithm Comparison Matrix](#algorithm-comparison-matrix)
6. [Resume-Worthy Interview Q&A](#resume-worthy-interview-qa)

---

## System Architecture Diagram

Below is the request-response lifecycle of an incoming API call to RateGuard:

```
                  ┌────────────────────────┐
                  │   Developer / Client   │
                  └───────────┬────────────┘
                              │
                    HTTP GET /api/data  (JWT Token in header)
                              │
                              ▼
               ┌──────────────────────────────┐
               │    Node.js Express Server    │
               └──────────────┬───────────────┘
                              │
                              ▼
            [Step 1: Auth Middleware - protect()]
                              │
           Extracts Bearer Token ──► Validate Signature
                              │              │
                              │           (Found?)
                              ▼              │
                   Attach user record to ◄───┘
                       req.user
                              │
                              ▼
          [Step 2: Rate Limit Middleware - rateLimiter()]
                              │
        Queries current algorithm in rateLimiterService
           (Fixed Window / Sliding Log / Token Bucket)
                              │
           Determines status: allowed (true/false)
                              │
                              ├──► Updates analyticsService (Logs hit status)
                              │
             Allowed? ────────┴──────── Blocked?
                │                          │
                ▼                          ▼
      [Execute Request]             [Return HTTP 429]
        Call controllers              Rate Limit Exceeded
                │                          │
     Headers:                      Headers:
     - X-RateLimit-Limit           - X-RateLimit-Limit: <val>
     - X-RateLimit-Remaining       - X-RateLimit-Remaining: 0
                │                  - Retry-After: <seconds>
                │                          │
                ▼                          ▼
       Response (HTTP 200)        Response (HTTP 429)
       { success: true, ... }     { success: false, retryAfter: X }
```

---

## Setup Guide

Follow these steps to run the platform locally:

### Prerequisites
* **Node.js** (v16.x or higher)
* **MongoDB** (Local instance running on port 27017, or a MongoDB Atlas connection string)

### 1. Setup Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify your configuration in the `.env` file:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/rate-limiter
   JWT_SECRET=supersecretkeyforapiratelimitanalytics
   NODE_ENV=development
   ```
4. Start the backend server (using Nodemon for live updates):
   ```bash
   npm run dev
   ```
   *The server will log `MongoDB Connected: localhost` and run on port 5000.*

### 2. Setup Frontend
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Click the output URL (usually `http://localhost:5173`) to launch the Developer Console.

---

## API Documentation

All routes (except `/api/auth/register` and `/api/auth/login`) require a valid JWT token sent in the headers as: `Authorization: Bearer <your_jwt_token>`.

### Authentication Endpoints

#### 1. Register Developer Key
* **URL**: `/api/auth/register`
* **Method**: `POST`
* **Body Schema**:
  ```json
  {
    "name": "Alex Mercer",
    "email": "alex@example.com",
    "password": "securepassword123",
    "plan": "free" 
  }
  ```
  *(plan can be "free" or "premium". Defaults to "free")*
* **Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d0fe...",
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "plan": "free",
      "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
    }
  }
  ```

#### 2. Sign In
* **URL**: `/api/auth/login`
* **Method**: `POST`
* **Body Schema**:
  ```json
  {
    "email": "alex@example.com",
    "password": "securepassword123"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d0fe...",
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "plan": "free",
      "token": "eyJhbGciOiJIUzI1NiIsInR5c..."
    }
  }
  ```

#### 3. Fetch Profile
* **URL**: `/api/auth/me`
* **Method**: `GET`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "60d0fe...",
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "plan": "free"
    }
  }
  ```

#### 4. Update Developer Plan Tier
* **URL**: `/api/auth/update-plan`
* **Method**: `PUT`
* **Body Schema**:
  ```json
  {
    "plan": "premium"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Plan updated to premium successfully",
    "data": {
      "_id": "60d0fe...",
      "name": "Alex Mercer",
      "email": "alex@example.com",
      "plan": "premium"
    }
  }
  ```

---

### Configuration & Analytics Endpoints

#### 5. Get Current Rate Limit Policy
* **URL**: `/api/config/algorithm`
* **Method**: `GET`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "algorithm": "fixed-window"
    }
  }
  ```

#### 6. Switch Active Policy
* **URL**: `/api/config/algorithm`
* **Method**: `POST`
* **Body Schema**:
  ```json
  {
    "algorithm": "token-bucket"
  }
  ```
  *(Valid algorithms: "fixed-window", "sliding-log", "token-bucket")*
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Rate limiting algorithm switched to token-bucket successfully",
    "data": {
      "algorithm": "token-bucket"
    }
  }
  ```

#### 7. Fetch Telemetry
* **URL**: `/api/analytics`
* **Method**: `GET`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "metrics": {
        "totalRequests": 45,
        "allowedRequests": 35,
        "blockedRequests": 10,
        "activeUsers": 1
      },
      "userMetrics": [
        {
          "userId": "60d0fe...",
          "name": "Alex Mercer",
          "email": "alex@example.com",
          "allowed": 35,
          "blocked": 10,
          "total": 45
        }
      ],
      "timeSeries": [
        { "time": "18:20:10", "allowed": 2, "blocked": 0, "total": 2 },
        { "time": "18:20:20", "allowed": 5, "blocked": 3, "total": 8 }
        // Contains 30 interval records (last 5 minutes in 10s buckets)
      ],
      "currentAlgorithm": "token-bucket"
    }
  }
  ```

#### 8. Reset Telemetry Logs
* **URL**: `/api/analytics/reset`
* **Method**: `POST`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Analytics metrics and rate limiting history cleared"
  }
  ```

---

### Protected Service Endpoints

#### 9. Fetch Telemetry Data (Rate Limited)
* **URL**: `/api/data`
* **Method**: `GET`
* **Headers Received**:
  * `X-RateLimit-Limit`: `10` (if free) or `100` (if premium)
  * `X-RateLimit-Remaining`: `9`
* **Response (200 OK - Under Limit)**:
  ```json
  {
    "success": true,
    "message": "Secure system telemetry fetched successfully",
    "data": {
      "timestamp": "2026-06-21T18:12:41.054Z",
      "systemStatus": "operational",
      "cpuUsage": "11.2%",
      "memoryUsage": "47.5%",
      "activeConnections": 156
    }
  }
  ```
* **Response (429 Too Many Requests - Limit Exceeded)**:
  ```json
  {
    "success": false,
    "message": "Rate limit exceeded",
    "remainingRequests": 0,
    "retryAfter": 18
  }
  ```
  *(Headers returned: `Retry-After: 18`, `X-RateLimit-Limit: 10`, `X-RateLimit-Remaining: 0`)*

---

## Rate Limiting Algorithms Explained

### A. Fixed Window Counter
Time is divided into static chunks (e.g. 60-second blocks anchored to clock minutes like `Math.floor(Date.now() / 60000)`). A counter is mapped to each user for that specific window ID. If the counter exceeds the plan threshold, subsequent requests are dropped.
* **Pros**: Simple, highly performant, requires minimal memory space ($O(1)$ per user).
* **Cons**: Susceptible to **boundary bursts**. A user on a 10 req/min limit can send 10 requests at `59s` and another 10 requests at `61s`. This complies with separate window limits, but spikes the server with 20 requests in 2 seconds.

### B. Sliding Window Log
Solves the boundary burst issue. For each user, we store an ordered list of exact timestamps (in milliseconds) representing every request made. When a new request arrives, the log is trimmed of all timestamps older than `now - 60000`. If the remaining log count is less than the plan threshold, the new timestamp is logged and request is allowed.
* **Pros**: Absolute accuracy. Completely prevents boundary bursts by analyzing a continuous sliding window.
* **Cons**: Heavy memory usage. Memory scales linearly with traffic ($O(N)$ where $N$ is the number of requests per window). High-throughput endpoints can lead to memory exhaustion.

### C. Token Bucket
A bucket of capacity $C$ (the limit, e.g. 10) holds tokens. Tokens are consumed on each request. The bucket refills at a steady rate of $R$ tokens per second (where $R = \text{Limit} / 60$). When a request arrives, the number of tokens to add is calculated mathematically based on the elapsed time since the last request:
$$\text{Tokens}_{\text{new}} = \min(C, \text{Tokens}_{\text{current}} + \text{ElapsedSeconds} \times R)$$
If $\text{Tokens}_{\text{new}} \geq 1$, the token is decremented and request goes through.
* **Pros**: Memory efficient ($O(1)$ space per user), fast computation. Smooths out traffic while allowing short bursts up to capacity $C$.
* **Cons**: Slower to block sustained bursts compared to the Leaky Bucket algorithm.

---

## Algorithm Comparison Matrix

| Criteria | Fixed Window Counter | Sliding Window Log | Token Bucket |
| :--- | :--- | :--- | :--- |
| **Time Complexity** | $O(1)$ | $O(1)$ (log lookup) / $O(N)$ (trimming) | $O(1)$ |
| **Space Complexity** | $O(1)$ per user | $O(N)$ per user (N = requests in window) | $O(1)$ per user |
| **Burst Capacity** | Drops spikes, but allows boundary bursts | Strict limit enforcement | Allows spikes up to capacity, then smooths |
| **Memory Footprint** | Negligible (1 integer + 1 window identifier) | High (array of timestamps) | Negligible (1 float + 1 timestamp) |
| **Double-Limit Spike Vulnerable?** | **Yes** (Boundary Bursting) | **No** | **No** |
| **Best Used For** | Basic APIs where minor spikes are harmless | Low-frequency, high-value operations (e.g. login) | High-performance, scalable public APIs |

---

## Resume-Worthy Interview Q&A

### Q1: In your platform, you used in-memory JavaScript Maps for request tracking. What are the limitations of this, and how would you scale this to a production environment?
**Answer**: 
In-memory Map storage has two primary limits:
1. **Vertical Scalability & Memory Capacity**: If the API receives millions of active users, the Maps will grow until they exhaust the Node.js heap limit, causing the process to crash.
2. **State Fragmentation in Distributed Systems**: If the API is scaled horizontally (e.g., behind a load balancer with multiple server nodes), each server has its own in-memory Map. A client could bypass the rate limit by hitting different servers on consecutive requests (known as split-brain state).

**Production Solution**: Move the rate-limiting storage state to a centralized, high-performance in-memory cache like **Redis**. Redis has native primitives (like sorted sets for sliding window logs, or fast hash structures for token buckets) that resolve state fragmentation. It operates externally, meaning server nodes remain completely stateless and can scale horizontally.

---

### Q2: How does the Sliding Window Log memory scale, and why can it be dangerous under high load?
**Answer**:
Sliding Window Log space complexity is $O(N)$ where $N$ is the number of requests made within the sliding window. For example, if a premium customer has a limit of 100,000 requests per minute and hits the API at full capacity, we must store 100,000 timestamps (each a 64-bit integer) in an array in memory. If we have 1,000 such active premium users, we are tracking 100 million timestamps in RAM. This linear scaling behavior makes the sliding window log highly susceptible to Denial of Service (DoS) attacks, where attackers feed dummy requests to intentionally bloat server RAM.

---

### Q3: Explain how your Token Bucket implementation calculates the refill rate. Why is this more performant than using `setInterval` to refill tokens?
**Answer**:
A naive approach to Token Bucket is running a global background timer like `setInterval` that increments everyone's token count every second. This is highly inefficient because it consumes CPU cycles continuously even when there are no incoming requests.
In my implementation, I utilized a **lazy refilling approach**. Refills are computed on-demand only when a request actually arrives:
1. When a client calls the API, we calculate the time elapsed since their last recorded request (`Date.now() - lastRefilled`).
2. We multiply the elapsed seconds by the refill rate (`limit / 60`) and add those tokens back into the bucket, capping it at the maximum limit.
3. This shifts the CPU cost from a continuous background cron cycle to a simple $O(1)$ mathematical calculation triggered exactly on demand, making it highly scalable.

---

### Q4: What is the "double limit" or "boundary burst" problem in Fixed Window Counter, and how does your Sliding Window Log solve it?
**Answer**:
In Fixed Window, if the limit is 10 requests per minute, a user can send 10 requests at minute `00:59` and another 10 requests at minute `01:01`. The backend allows all 20 requests because they fall into separate static windows (`00:00-01:00` and `01:00-02:00` respectively). However, from the server's perspective, it received 20 requests within a span of 2 seconds, which defeats the purpose of rate limiting.
Sliding Window Log solves this by discarding static boundaries. It stores a continuous record of timestamps. When a request comes in at `01:01`, it checks the window from `00:01` to `01:01` (a sliding 60-second window). The 10 requests made at `00:59` are still inside this window, so the 11th request is blocked, successfully preventing the boundary burst.

---

### Q5: How do you handle clock drift in rate limiters?
**Answer**:
Clock drift occurs when different servers or data centers have slight differences in their system time. In distributed rate limiting:
* If Server A's clock is 2 seconds ahead of Server B's, a client could exploit this by directing requests to different servers, confusing window boundaries or token refills.
* For Token Bucket, clock drift can result in negative time differences (if time appears to move backward) or sudden massive refilling.

**Mitigation**:
1. Synchronize server system clocks using the **Network Time Protocol (NTP)** to keep drift under a few milliseconds.
2. In Token Bucket calculations, guard against backward clock jumps by ensuring `elapsedTime = Math.max(0, now - lastRefilled)`.
3. In distributed systems, rely on the centralized storage cluster's clock (e.g. using Redis's internal `TIME` command) rather than individual application server clocks.
