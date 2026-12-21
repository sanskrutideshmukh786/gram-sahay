# Gram Sahay

A MERN web app that lets villagers report local problems to their Gram Panchayat and see how public funds are spent.

Gram Sahay means "village help". Two features share one goal, which is transparency between the panchayat and the people it serves.

1. **Grievance tracker:** citizens file complaints (water, roads, electricity, sanitation) and follow their status. Panchayat officials review, update and resolve them.
2. **Budget transparency:** officials record the funds the village receives and every expense. Anyone can see how much was received, where it was spent and how much is left.

## The problem it solves

In many villages a complaint is made verbally or on paper. It can get lost, nobody knows who is handling it, and the person who complained never hears back. Spending of government funds is also hard for villagers to see. Gram Sahay keeps a visible record of both.

The app does not "remove corruption" by itself. Officials enter the spending data, so it cannot check it against real bank records. What it does is make complaints and spending visible and easy to question.

## Features

**Citizens**
- Register and log in
- File a complaint with title, category, ward and description
- See the list of their own complaints and the status of each
- Read the official's remarks on a complaint
- View the public budget page (funds received, spending by category, expense list)

**Panchayat officials**
- Register with a secret signup code
- Dashboard with counts per status, and filters by status and category
- Update a complaint's status and add a remark (a remark is required when rejecting)
- Record funds received (scheme, source, amount, date)
- Record expenses against a scheme, optionally linked to a complaint
- The server refuses an expense that is larger than the remaining balance of its scheme

**General**
- Login with JWT, passwords hashed with bcrypt
- Role-based access control (citizen or official)
- Input validation on the server and the forms
- A central error handler with clear messages
- Login and register rate limiting (20 attempts per 15 minutes)
- 27 automated API tests plus 1 known-issue test

## Technologies used

| Layer | Technology |
|---|---|
| Database | MongoDB Atlas, Mongoose |
| Backend | Node.js, Express.js, express-validator, jsonwebtoken, bcryptjs, express-rate-limit |
| Frontend | React (Vite), React Router, Axios |
| Testing | Jest, Supertest |
| AI tool | Code0 (CodeZero AI IDE) VS Code extension |

## Application architecture

```
Browser (React + Vite, port 5173)
        |
        |  /api/*  (Vite dev proxy)
        v
Express API (port 5000)
  routes -> validation -> auth / role check -> controllers -> Mongoose models
        |
        v
MongoDB Atlas
  users, grievances, budgetentries, expenses
```

Project structure:

```
gram-sahay/
├── server/
│   ├── server.js                 starts the app and connects to the database
│   ├── src/
│   │   ├── app.js                Express app and route wiring
│   │   ├── config/db.js          MongoDB connection
│   │   ├── models/               User, Grievance, BudgetEntry, Expense
│   │   ├── controllers/          auth, grievance, budget, expense logic
│   │   ├── routes/               URL to controller mapping and validation rules
│   │   └── middleware/           auth (protect, authorize), validate, errorHandler
│   └── tests/                    Jest and Supertest API tests
├── client/
│   └── src/
│       ├── api/axios.js          API client that adds the login token
│       ├── context/              AuthContext (login state)
│       ├── components/           Layout, ProtectedRoute, StatusBadge
│       └── pages/                Login, Register, FileComplaint, MyComplaints,
│                                 ComplaintDetail, OfficialDashboard, BudgetTransparency
├── screenshots/
├── code0-notes.md                working notes on how Code0 was used
└── README.md
```

### Data model

| Collection | Main fields |
|---|---|
| User | name, email (unique), password (hashed), role (`citizen` or `official`), ward |
| Grievance | title, description, category, ward, status, createdBy, remarks[] |
| BudgetEntry | schemeName, source, amount, dateReceived, addedBy |
| Expense | budgetEntry, purpose, category, amount, vendor, date, linkedGrievance, addedBy |

### API overview

| Method and path | Who can use it | Purpose |
|---|---|---|
| POST `/api/auth/register` | anyone | Create an account |
| POST `/api/auth/login` | anyone | Log in and get a token |
| GET `/api/auth/me` | logged in | Current user |
| POST `/api/grievances` | citizen | File a complaint |
| GET `/api/grievances/mine` | citizen | Own complaints |
| GET `/api/grievances` | official | All complaints (filters: status, category, ward) |
| GET `/api/grievances/stats` | official | Counts by status and category |
| GET `/api/grievances/:id` | owner or official | One complaint |
| PATCH `/api/grievances/:id/status` | official | Change status, add a remark |
| GET `/api/budget` | public | Funds received with spent and remaining |
| GET `/api/budget/summary` | public | Total received, spent, remaining, by category |
| POST `/api/budget` | official | Add funds received |
| GET `/api/expenses` | public | Expense list (filter: category) |
| POST `/api/expenses` | official | Record an expense |

## Setup and installation

You need Node.js 18 or newer, Git, and a free MongoDB Atlas cluster.

1. **Clone the repository**
   ```
   git clone https://github.com/sanskrutideshmukh786/gram-sahay.git
   cd gram-sahay
   ```

2. **Set up MongoDB Atlas**
   - Create a free M0 cluster and a database user.
   - Under Network Access, allow your IP address (for development you can use `0.0.0.0/0`).
   - Copy the connection string from Connect, then Drivers.

3. **Install the backend**
   ```
   cd server
   npm install
   ```
   Create a `.env` file in `server` using `.env.example` as a guide:
   ```
   PORT=5000
   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/gramsahay
   MONGO_URI_TEST=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/gramsahay_test
   JWT_SECRET=choose_a_long_random_text
   OFFICIAL_SIGNUP_CODE=choose_a_secret_code
   ```
   `MONGO_URI_TEST` must point to a separate database whose name contains `test`. The tests delete all data in it.

4. **Install the frontend**
   ```
   cd ../client
   npm install
   ```

## Running the application

Open two terminals.

**Terminal 1, backend**
```
cd server
npm run dev
```
You should see `MongoDB connected` and `Server running on port 5000`.

**Terminal 2, frontend**
```
cd client
npm run dev
```
Open http://localhost:5173.

**Trying the two roles**
- Register as a **Citizen** to file and track complaints.
- Register as a **Panchayat official** using the `OFFICIAL_SIGNUP_CODE` from your `.env` to use the dashboard and the budget forms.

## Running the tests

```
cd server
npm test
```
The suite has 27 tests covering authentication, role checks, complaints, filtering, status updates, budget entries, balance validation and linking expenses to complaints. One more test documents a known issue (see Known limitations).

## Screenshots

| | |
|---|---|
| ![Sign in](screenshots/login.png) | ![File a complaint](screenshots/file-complaint.png) |
| Sign in | File a complaint |
| ![My complaints](screenshots/my-complaints.png) | ![Complaint detail](screenshots/complaint-detail.png) |
| My complaints (citizen) | Complaint with an official's remark |
| ![Official dashboard](screenshots/dashboard.png) | ![Budget, official view](screenshots/budget-official.png) |
| Official dashboard | Budget page with forms (official) |
| ![Budget, citizen view](screenshots/budget-citizen.png) | |
| Budget page (citizen, read-only) | |

Demo video: (add link here)

## AI development experience: Code0

I used the Code0 (CodeZero AI IDE) VS Code extension, chatting through OpenRouter with the free "Auto" model, as an assistant while reviewing and testing the project. I also used other AI assistance to plan the project, explain steps and draft code, and I read, ran and tested everything before keeping it. The notes below describe the specific tasks where I used Code0. More detail is in `code0-notes.md`.

### Task 1: Security review of the login code
- **What I asked Code0:** to review `auth.js` and `authController.js` for security problems.
- **What it did:** it listed 10 issues, including no rate limiting, a missing `JWT_SECRET` guard, bcrypt cost 10, weak password rules and a 7-day token.
- **What I verified myself:** I checked each point against the code. Finding 4 (login reveals whether an email exists) was wrong, because I tested a non-existent email and a wrong password and both returned the same message. Finding 1 was overstated, because `jsonwebtoken` throws when no secret is given. Rate limiting was a real gap: after about 20 wrong attempts the server started returning "Too many attempts".
- **Outcome:** I added `express-rate-limit` to login and register and a startup check for `JWT_SECRET`. All tests still pass. I left bcrypt cost, password rules and token expiry as known limitations.

### Task 2: Race condition when recording expenses
- **What I asked Code0:** whether two officials adding expenses at the same time could overspend a budget entry, and what the smallest safe fix is.
- **What it did:** it explained that `createExpense` reads the amount already spent, checks the balance and only then saves, so two simultaneous requests can both pass the check. It suggested an atomic `findOneAndUpdate` with `$inc`.
- **What I verified myself:** I wrote a test that sends two expenses of 300000 at the same time against a scheme of 500000. It failed with `Expected: 1, Received: 2`, so the bug is real. I also checked Code0's suggested fix against my data model: it would subtract from `BudgetEntry.amount`, which is the total funds received, so the Budget page would show wrong totals. I did not apply it.
- **Outcome:** I kept the test as a known-issue test and listed the race under Known limitations. A correct fix needs a separate atomic "spent" counter or a database transaction.

### Task 3: Explaining the complaint detail page
- **What I asked Code0:** to explain `ComplaintDetail.jsx`: what it shows, what only officials can do, and what happens when an official saves an update.
- **What it did:** it described that the page loads the complaint by id, shows details and remarks, shows the update form only to officials, and sends a PATCH request then reloads on save.
- **What I verified myself:** I compared the explanation with the code and tried the page as an official and as a citizen. It was correct. It did not mention that the "remark required when rejecting" rule is enforced by the backend, not by the form, which I confirmed by saving Rejected with no remark and seeing the server's error.
- **Outcome:** no code change. The explanation helped me write this documentation.

## Known limitations

- **Race condition on expenses:** the balance check and the save are not atomic, so two simultaneous expenses can overspend a scheme (reproduced by a test marked as a known issue).
- **Budget page needs a login:** the budget API endpoints are public, but the page itself sits behind the login screen.
- **Rate limiter is in memory:** it resets when the server restarts and does not work across several server instances.
- **Token storage:** the login token is stored in `localStorage` and lasts 7 days, with no refresh or revocation.
- **Password rules:** the minimum is 6 characters.
- **Official signup:** officials register with a shared secret code and no email verification.
- **Open CORS and no security headers:** CORS allows every origin and `helmet` is not used.
- **Not built:** an audit log of edits, charts beyond simple bars, image upload for complaints, and notifications.
- **No frontend tests:** only the API is covered by automated tests.
- **Data is entered by officials:** the app cannot verify that the recorded spending matches real bank records.

## Author

Sanskruti Deshmukh
