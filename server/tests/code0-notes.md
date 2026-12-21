# Code0 notes

## Task 1: Security review
- What I asked: Review auth.js and authController.js for security problems
- What Code0 answered:
- What I verified myself:
- Outcome:

## Task 3: Explaining the complaint detail page
- What I asked: Explain ComplaintDetail.jsx: what it shows, what only officials can do,
  and what happens when an official saves an update.
- What Code0 answered: It described the page: it loads the complaint by id, shows the
  details and the official remarks, and shows the status update form only to officials.
  Saving sends a PATCH request, then clears the remark box and reloads the complaint.
- What I verified myself: I compared the explanation with the code and tried the page in the
  browser as an official and as a citizen. The update form appeared only for the official,
  and a saved remark showed up for both. The explanation was correct, but it did not say that
  the "remark required when rejecting" rule is enforced by the backend and not by the
  form: when I saved Rejected with no remark, the red error came from the server.
- Outcome: No code change needed. The explanation helped me describe the page in the
  README.