# Dam Dek High School — Grade 12 ICT December Exam

Complete Cloudflare Pages + Neon PostgreSQL project folder for the 40-question multiple-choice exam (50-minute timer, anti-leave fullscreen protection, classes 12 C, 12 F, 12 G, 12 H, 12 I).

## Folder Structure
```text
damdek-ict-grade12-exam/
├── index.html                 # 40-question Khmer exam frontend
├── package.json               # Includes @neondatabase/serverless
├── schema.sql                 # Run once in Neon Console SQL Editor
├── README.md                  # Deployment guide
└── functions/
    └── api/
        └── submit.js          # Cloudflare Pages Function -> Neon PostgreSQL
```

## Setup & Deploy Steps
1. **Neon Console:** Open SQL Editor and run the contents of `schema.sql` to create `exam_submissions`.
2. **GitHub / Cloudflare Pages:**
   - Push this folder to a GitHub repository (e.g., under `HelloHoeurn`).
   - In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select the repo.
   - Leave build command empty (or `npm install`) and set **Build output directory** to `.` (root).
3. **Environment Variable:**
   - Go to your Cloudflare Pages project **Settings → Environment variables**.
   - Add `DATABASE_URL` (Encrypted/Secret) with your Neon PostgreSQL connection string.
   - Redeploy once after adding `DATABASE_URL`.
4. **Exam Window:**
   - Opens automatically: **December 19, 2026 at 10:00 PM (+07:00)**
   - Closes automatically: **December 20, 2026 at 12:00 PM (+07:00)**
