# Host guide: running the Bob Quiz Challenge (UKI QUALICON-26)

Everything the host and co-host need, in the order you will need it. No secrets are stored in this repo.
The host code and the Supabase keys are shared privately and never written here.

## 1. Links

| Who | Link |
|---|---|
| Participants | https://uki-qualicon-26.github.io/quiz/ |
| Big screen — quiz (projector) | https://uki-qualicon-26.github.io/quiz/presenter.html |
| Big screen — workshop (projector) | https://uki-qualicon-26.github.io/quiz/workshop-live.html |
| Host test mode (hosts only) | https://uki-qualicon-26.github.io/quiz/?host=1 |
| Clear trial data (you only, never share) | https://uki-qualicon-26.github.io/quiz/host.html |
| Database (hosts only) | Supabase dashboard, project `bob-quiz`, **SQL Editor** |

## 2. What to tell participants

Read this out, or put it on a slide.

1. Open the link and enter your **name** and **IBM email** (it must end in `ibm.com`). The email is only used to stop duplicate entries. It is hashed, never stored or shown, and everything is deleted one week after the event. Questions: satishkumar.pillai@ibm.com.
2. You get **12 questions** and **3 minutes**. The clock starts when you press **Start** and cannot be paused.
3. **Select one** questions allow a single answer. **Select all that apply** questions need every correct option and no extras.
4. Your answers are submitted automatically when time runs out. Refreshing the page does not reset your timer.
5. Ranking is **score first, then speed**. Everyone sees names and scores on the leaderboard. Emails are never shown.
6. You get **one attempt per person**.

## 3. Before the event

**A few days before**
- Open the Supabase dashboard to confirm the project is awake. Free projects pause after a week of inactivity.
- Add a second owner to the `uki-qualicon-26` GitHub organisation (People tab), so you are not the only admin.
- Open the participant link from an IBM laptop on the office network, in case it is blocked.
- Do a dry run with 2 or 3 colleagues. Check the 3:00 time box and the podium ceremony. If 3:00 is too tight, raise it (section 8).

**Set the email hashing secret (once)**

The IBM email is never stored. The database keeps only a keyed one-way hash of it, using a secret you choose.

1. Choose a long random secret (16 or more characters). Never put it in the repo or share it.
2. In **SQL Editor**, with no text highlighted:

   ```sql
   insert into quiz.config (key, value) values ('email_hmac_key', 'PUT-A-LONG-RANDOM-SECRET-HERE')
   on conflict (key) do update set value = excluded.value;
   ```

   If `quiz.config` does not exist yet, run `schema.sql` first (it creates the table), then add the secret. Until the secret is set, registration shows "Registration is not set up yet".
3. Do not change the secret once people have registered: old hashes would stop matching and people could register twice.
4. If the database holds registrations from the older version (which stored plain emails), run `truncate quiz.participants cascade;` before running the new `schema.sql`.

**Set the host code (once)**

1. Choose a long code of your own, 8 or more characters. Letters, digits and symbols such as `- _ ! # @ . +` are fine. It is case-sensitive.
2. In **SQL Editor**, run it, with the code inside single quotes:

   ```sql
   insert into quiz.config (key, value) values ('host_code', 'PUT-YOUR-OWN-CODE-HERE')
   on conflict (key) do update set value = excluded.value;
   ```

   Click an empty part of the editor first so no text is highlighted. If the button says **Run selected**, only the highlighted text runs and you get a syntax error.
3. Check it saved without showing the code: `select char_length(value) from quiz.config where key = 'host_code';`

**The day before and the hour before**
- Wipe the dry-run data (section 9).
- Open the big-screen page on the projector machine and check the counters show 0.
- Do not change the site after participants have it open. Browsers cache files for about 10 minutes.

## 4. Host test mode (retake without being counted)

Use this to rehearse as often as you like. Host runs are excluded from the leaderboard, the live counters and every report.

1. Open `.../quiz/?host=1`. A **Host code (test run, not counted)** field appears. Normal participants never see it.
2. Enter your name, your IBM email and the host code (without quotes), then **Register**.
3. Take the quiz. The result screen shows a **Host test run** banner.
4. Press **Run it again** to retake. Every registration resets your previous attempt.

**Co-host:** you can share the link and the code with a trusted co-host.
- Send the code through a private channel (direct message or password manager), separate from the link.
- They use their **own** IBM email. Each host email is its own test row.
- Never register a real participant's email with the code. It overrides the one-attempt rule and would delete that person's result.
- A co-host who wants to compete for real registers on the normal link, without `?host=1`.
- The code gives no database access. It only allows test runs.

## 5. During the event

- Show the big-screen page. It shows registered, playing and finished counters and the live top 10.
- Participants see their own result and the leaderboard on their phones, refreshed every few seconds.
- To stop new entries: `update quiz.config set value = 'false' where key = 'quiz_open';` (set `'true'` to reopen).
- Let people finish. Everyone has the full time box (3:00 by default, see section 8) from pressing Start, plus a 10 second network grace.

## 6. Podium ceremony

1. Wait until the last participant's time box has passed (the **finished** counter stops rising).
2. On the big screen click **Start podium ceremony**. It reveals P3, then P2, then P1 with confetti and champagne.
3. Click **Back to live board** to return to the live top 10.

## 7. After the event: reports for stakeholders

Open **SQL Editor** and run the sections of [`supabase/stakeholder_report.sql`](supabase/stakeholder_report.sql) (headline numbers, score distribution, hardest questions, top 10, registrations over time, drop-off). Export any result with **Export > Download CSV**. No emails are held, so every section shows names and counts only. The individual queries below and in [`supabase/reports.sql`](supabase/reports.sql) also work.

| Question | Query |
|---|---|
| How many registered, started, finished? Average and median score? | `select * from quiz.v_summary;` |
| How many got full marks, one short, and so on? | `select * from quiz.v_score_distribution;` |
| Which questions were hardest? | `select position, prompt, answered, correct, pct_correct from quiz.v_question_accuracy order by pct_correct asc;` |
| Full leaderboard (names and results) | `select rank, name, score, total, round(duration_ms/1000.0,1) as seconds from quiz.v_leaderboard order by rank;` |
| Started but did not finish | `select * from quiz.v_unfinished;` |

Host test runs are excluded from all of these.

**Close down**
- Stop new entries: `update quiz.config set value = 'false' where key = 'quiz_open';`
- Switch host mode off: `delete from quiz.config where key = 'host_code';`
- **Delete all personal data one week after the event** (this is what the privacy notice promises): `truncate quiz.participants cascade;` Export any CSV reports you need first. Then confirm with `select count(*) from quiz.participants;` (expect 0).
- When you no longer need the site, make the repo private or delete the GitHub Pages site.

## 8. Host controls

Run in **SQL Editor**. Change these before the event, not while people are playing.

| Goal | SQL |
|---|---|
| Time box (seconds). 12 questions: 180 recommended | `update quiz.config set value = '180' where key = 'quiz_seconds';` |
| Close or reopen registration | `update quiz.config set value = 'false' where key = 'quiz_open';` |
| Hide the answer key in reviews | `update quiz.config set value = 'false' where key = 'reveal_answers';` |
| Turn host mode off | `delete from quiz.config where key = 'host_code';` |

## 9. Clean up and fix problems

| Situation | What to do |
|---|---|
| Remove all test and dry-run data before the live session | Easiest: open your private page https://uki-qualicon-26.github.io/quiz/host.html, enter the host code and press **Clear all trial data**. Or in SQL: `truncate quiz.participants cascade;` |
| Protect the leaderboard once the quiz is live | On the same private page press **Go live (lock clearing)**. Clearing is refused until you press **Unlock clearing** |
| A participant mistyped their email or needs another attempt | Emails are stored only as hashes, so hash the address to find the row: `delete from quiz.participants where email_hash = encode(extensions.hmac(convert_to(lower('person@ibm.com'), 'utf8'), convert_to((select value from quiz.config where key = 'email_hmac_key'), 'utf8'), 'sha256'), 'hex');` They can then register again. Alternatively delete by name: `delete from quiz.participants where name = 'Their Name';` |
| See who has registered | `select name, created_at, is_test from quiz.participants order by created_at;` |
| A participant says "This email has already completed the quiz" | That email already has a result. Delete it with the line above only if you intend to give them another go. |
| Registration says "not set up yet" | The `email_hmac_key` secret is missing or shorter than 16 characters. Set it as in section 3. |
| Page looks old after an update | Hard refresh with Cmd+Shift+R (Ctrl+F5 on Windows). |
| "Run selected" error in the SQL Editor | Click an empty area so nothing is highlighted, then Run. |
| Site will not load for anyone | Check the Supabase project is not paused (dashboard > Restore), then try the link from another network. |
| Participant timer ran out before they submitted | Answers are submitted automatically. Submissions arriving more than 10 seconds after the time box score 0. |

## 10. Quiz content

- The 12 questions and their answer key are **not** in this public repo, so participants cannot read them. The organiser keeps the real file in a private folder.
- To change questions, edit your private `seed_questions.sql` and run it in the SQL Editor. It updates questions in place. `supabase/seed_questions.template.sql` shows the format.
- Question 3 uses the documented Tier 1 allowance of 500 Bobcoins per month. If you want a different figure, change that question's option text and `correct` value, then re-run the file.
- Built-in modes are Agent, Plan and Ask. Advanced is not a default mode.
- Questions 7 to 9 cover **Bobalytics** (where to open it, the Bob factor and the three KPIs). Question 10 covers choosing a mode (Ask), Question 11 is the pricing question (which option correctly names the four plan tiers on the public pricing page: Trial, Pro, Pro+ and Ultra), and Question 12 covers where MCP configuration is stored. They follow the Bob documentation and https://bob.ibm.com/pricing. The pricing question asks for tier names only, because prices vary by country.

## 11. Look and feel

The portal uses a Qualicon 2026 synthwave theme: a neon night-sky background and a Qualicon 2026 badge with the bug next to the IBM Bob logo. The artwork is in `assets/qualicon-bg.svg` and `assets/qualicon-badge.svg`. Replace the badge file with the official artwork if you have it, keeping the same file name.


## Clearing trial runs (private host page)

The big-screen page (`presenter.html`) has **no** host controls, so it is safe to project and share. The controls live on a separate page that you keep to yourself:

`https://uki-qualicon-26.github.io/quiz/host.html`

1. Before the live session, open `host.html` on your own laptop, type the host code and press **Clear all trial data**, then confirm. Every participant, result and leaderboard row is deleted, and the big-screen counters return to 0.
2. Press **Go live (lock clearing)**. From then on clearing is refused, even with the correct code, until you press **Unlock clearing**.
3. Project `presenter.html` for the audience.

The page is not linked from anywhere and is marked noindex, but the real protection is the host code: without it nothing can be cleared. Clearing deletes everyone, including real participants, so do it only before the live session. Anyone mid-quiz when you clear will see "session expired".
