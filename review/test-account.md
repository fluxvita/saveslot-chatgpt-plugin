# The review test account

OpenAI reviewers sign in with a dedicated test account and run the test cases in `plugin/plugin.json`. Its sign-in details are entered only in the dashboard (**Review information → Review details**), never in this repository, an issue or the package. The package rejects `test_credentials` and `reviewer_instructions`.

## Requirements

From [Upload and submit](https://developers.openai.com/plugins/deploy/submission) and [common rejection reasons](https://developers.openai.com/plugins/deploy/app-review):

- A dedicated account with sample data, not a real person's account.
- Signs in at once from any network: no MFA, no SMS or email codes, no magic links, no private-network access.
- Stays valid for the whole review and for later reviews. When the sign-in details change, submit an updated draft.
- Has the data and permissions every test case needs.

## Data it must hold

All data is fictional. Amounts are in USD. "This month" and "yesterday" are relative to the day the reviewer runs the cases, so reset the data shortly before each submission (cases 2 and 3 write to it).

**Slot `ledger`**
- `expenses` (event table): date, amount (USD), category, note.
  - Several `food` expenses this month with a known total, to state in case 1's expected result when the data is reset.
  - A `transport` expense dated yesterday: taxi, 54 USD (case 3 corrects it to 45).
- `budgets` (state table): category, monthly amount (USD).
  - `food`: 350 USD from the start of last month, changed to 400 USD from the start of this month, with the words the change came from (case 5).

**Slot `training`**
- `workouts` (event table): date, kind, distance (km), duration (min).
  - At least three runs in the last two weeks; the latest has a distinct distance (case 4).

## Before each submission

1. Reset the account to the data above.
2. Sign in from outside the company network and run all eight cases in ChatGPT.
3. Record the actual results; update `expected_behavior` in `plugin/plugin.json` if the wording of a result needs to be more precise.
4. Enter the sign-in details in the dashboard.
