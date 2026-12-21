# Code0 notes

## Task 1: Security review
- What I asked: Review auth.js and authController.js for security problems
- What Code0 answered: It listed 10 issues, including no rate limiting, a missing
  JWT_SECRET guard, bcrypt cost 10, weak password rules and a 7-day token.
- What I verified myself: Checked each point against the code. Finding 4 (login reveals
  whether an email exists) was wrong: I tested a non-existent email and a wrong password
  and both returned the same message. Finding 1 was overstated, because jsonwebtoken
  throws when no secret is given. Rate limiting was a real gap: after about 20 wrong
  login attempts the server started answering "Too many attempts".
- Outcome: Added express-rate-limit to login and register (429 after 20 attempts,
  skipped in tests) and a startup check for JWT_SECRET. All 27 tests still pass. Left
  bcrypt cost, password rules and token expiry as known limitations.

## Task 2: Race condition check
- What I asked: Could two officials adding expenses at the same time overspend a budget
  entry, and what is the smallest safe fix?
- What Code0 answered: It explained that createExpense reads the amount already spent,
  checks the remaining balance, and only then saves the expense. These steps are not
  atomic, so two simultaneous requests can both pass the check. It suggested an atomic
  findOneAndUpdate with $inc on the BudgetEntry.
- What I verified myself: I wrote a test that sends two expenses of 300000 at the same
  time against a scheme of 500000. It failed with Expected: 1, Received: 2, so the bug is
  real. I also checked Code0's suggested fix against my data model. It would subtract
  from BudgetEntry.amount, which is the total funds received, so the Budget page would
  show wrong totals after every expense. I did not apply it.
- Outcome: Kept the test, marked as a known failing test so the suite stays green. Listed
  the race as a known limitation. A correct fix needs a separate "spent" counter updated
  atomically, or a database transaction, which I did not have time for.