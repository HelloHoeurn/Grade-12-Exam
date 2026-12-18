# Dam Dek High School — Grade 12 ICT December Exam

Cloudflare **Pages** + Neon PostgreSQL. 40 multiple-choice questions, 50-minute timer, anti-leave fullscreen protection, classes 12 C, 12 F, 12 G, 12 H, 12 I.

## Folder Structure
```text
damdek-ict-grade12-exam/
├── public/
│   └── index.html             # The website (only this folder is published)
├── functions/
│   └── api/
│       └── submit.js          # Pages Function -> Neon PostgreSQL  (URL: /api/submit)
├── package.json               # @neondatabase/serverless
├── package-lock.json
├── schema.sql                 # Run once in Neon SQL Editor
└── README.md
```
`functions/` MUST stay at the repo root (next to `public/`), not inside `public/`.

## Deploy (Cloudflare Pages + Git)
1. **Neon:** SQL Editor -> run `schema.sql`.
2. Push this folder to GitHub (repo root = this folder).
3. Cloudflare Dashboard -> **Workers & Pages -> Create -> Pages -> Connect to Git**
   (choose the **Pages** tab, NOT "Workers").
   - Framework preset: **None**
   - Build command: *(leave empty)*
   - Build output directory: **`public`**
4. **Settings -> Variables and Secrets:** add `DATABASE_URL` (Secret) with your Neon connection string
   (`postgresql://user:pass@ep-xxxx.region.aws.neon.tech/dbname?sslmode=require`).
   Add it for **Production** (and Preview if you test from other branches).
5. **Deployments -> Retry/Redeploy.** Variables only apply to deployments made AFTER they are added.

> Do not use "Direct Upload / drag & drop" — it does not build the `functions/` folder, so `/api/submit` will not exist.

## Exam window
- Opens: **December 19, 2026, 10:00 PM (+07:00)**
- Closes: **December 20, 2026, 12:00 PM (+07:00)**
Outside this window the Start button is disabled. To test earlier, temporarily change `OPEN_TIME_MS` in `public/index.html`, then change it back before the exam.

## Troubleshooting
| Symptom on result screen | Cause / fix |
|---|---|
| `HTTP 500: Missing DATABASE_URL secret` | Variable not set for that environment, or you did not redeploy after adding it |
| `HTTP 500: Database write failed` | Check **Functions -> Real-time logs**. Usually: `schema.sql` not run, or wrong/expired connection string |
| `HTTP 404` | `functions/` is not at repo root, or deployed with Direct Upload |
| `HTTP 405` | You opened `/api/submit` with GET — normal; only POST is accepted |
