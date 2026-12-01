# The demo recording

Final submission needs `review.demo_recording_url`: a reviewer-accessible video that shows the main use cases and tools on the supported platforms ([submission errors](https://developers.openai.com/plugins/deploy/submission-errors)).

Record it with the review test account ([test-account.md](test-account.md)), after resetting its data:

1. Connect SaveSlot in ChatGPT and sign in through the OAuth screen.
2. Run the five positive cases from `plugin/plugin.json` in order, showing each answer and, for cases 2 and 3, the record in app.saveslot.ai afterwards.
3. Run the three negative cases and show that nothing is written.
4. Repeat one read and one write case on each other platform the plugin is offered on (for example the ChatGPT mobile app).

Keep it short, with no real personal data on screen. Host it where reviewers can open it without signing in, put the URL in `review.demo_recording_url`, and check that `pnpm zip:final` passes.
