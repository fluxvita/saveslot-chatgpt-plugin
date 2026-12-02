# The review test account

OpenAI reviewers sign in with a dedicated test account and run the test cases in `plugin/plugin.json`. Its sign-in details are entered only in the dashboard (**Review information → Review details**), never in this repository, an issue or the package. The package rejects `test_credentials` and `reviewer_instructions`.

## Requirements

From [Upload and submit](https://developers.openai.com/plugins/deploy/submission) and [common rejection reasons](https://developers.openai.com/plugins/deploy/app-review):

- A dedicated account with sample data, not a real person's account.
- Signs in at once from any network: no MFA, no SMS or email codes, no magic links, no private-network access.
- Stays valid for the whole review and for later reviews. When the sign-in details change, submit an updated draft.
- Has the data and permissions every test case needs.
- SaveSlot signs in with an email code. The hosted service gives the review address a fixed code and sends it no mail, so the reviewer enters the address and that code like a password. Say so in the sign-in details: "Enter the email, then the 8-digit code below. No email is sent or needed." Before submitting, sign in this way from a browser that has never signed in to SaveSlot, outside the company network, and check that no other step (such as a human check) stops it.

## Data it must hold

All data is fictional. Amounts are in USD. The cases name fixed dates in November 2026, so they give the same results however long the review takes; only case 2 writes a new row dated the day it runs, and none of the other cases depends on it.

**Slot `ledger`**
- `expenses` (event table): date, amount (USD), category, note.
  - Food expenses in November 2026 that total exactly 286.40 USD (case 1), for example: Nov 3 groceries 92.15, Nov 9 lunch 14.50, Nov 14 dinner 38.75, Nov 18 groceries 87.60, Nov 22 coffee 6.40, Nov 26 dinner 47.00. Category written `food`, the same way in every row.
  - A few expenses of other categories in November 2026, so the total has something to leave out.
  - A `transport` expense dated November 28, 2026: taxi, 54 USD (case 3 corrects it to 45). Only one taxi on that date.
- `budgets` (state table): category, monthly amount (USD).
  - `food`: 350 USD effective October 1, 2026, changed to 400 USD effective November 1, 2026, with the words the change came from, such as "Raise my food budget to $400 from November." (case 5).

**Slot `training`**
- `workouts` (event table): date, kind, distance (km), duration (min).
  - At least three runs in November 2026; the latest is on November 29, 2026, 7.3 km, and no run is dated after it (case 4).

## Before each submission

1. Reset the account to the data above, so case 3 starts from 54 USD.
2. Sign in from outside the company network and run all eight cases in ChatGPT on the web and in the ChatGPT mobile app. Reviewers check that the plugin works on both.
3. Record the actual results; update `expected_behavior` in `plugin/plugin.json` if the wording of a result needs to be more precise.
4. Enter the sign-in details in the dashboard.
