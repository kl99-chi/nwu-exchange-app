# Setting up the real backend (Firebase Auth + Firestore)

The app now uses Firebase Authentication and Firestore instead of
`localStorage`. Nothing works until you connect it to a real Firebase
project — that takes about 10 minutes.

## 1. Create a Firebase project

1. Go to https://console.firebase.google.com and click **Add project**.
2. Give it a name (e.g. `nwu-exchange`). You can skip Google Analytics.

## 2. Register a web app

1. In the project overview, click the **</>** (web) icon to add a web app.
2. Give it a nickname (e.g. `nwu-exchange-web`). You don't need Firebase
   Hosting since you're deploying on Vercel.
3. Firebase will show you a `firebaseConfig` object — copy those values
   into a `.env.local` file at the project root (copy `.env.local.example`
   to `.env.local` first and fill it in):

   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```

## 3. Enable Email/Password auth

1. In the Firebase console, go to **Build > Authentication > Get started**.
2. Under **Sign-in method**, enable **Email/Password**.

Note: the app still asks users for a "student number", not an email. Under
the hood it turns the student number into `<studentnumber>@students.nwu-exchange.app`
so Firebase Auth (which requires an email) has something to key off of. The
user's real contact email is stored separately in Firestore and is what's
shown in the app — see `studentNumberToAuthEmail` in `src/lib/firebase.ts`.

## 4. Create a Firestore database

1. Go to **Build > Firestore Database > Create database**.
2. Start in **production mode** (the rules below lock it down properly —
   don't ship with "test mode" rules).
3. Pick a region close to your users.

## 5. Deploy the security rules

This repo includes `firestore.rules`, which:
- lets anyone read listings (it's a public marketplace) and user profiles,
- only lets a signed-in user create a listing as themselves,
- only lets the original seller edit or delete their own listing,
- only lets a user edit their own profile, and never change their student
  number after registration.

Deploy them with the Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # point it at your existing firestore.rules when asked
firebase deploy --only firestore:rules
```

(Or paste the contents of `firestore.rules` directly into
**Firestore Database > Rules** in the console and click **Publish**.)

## 6. Add the same env vars to Vercel

Locally, `.env.local` is enough. For your deployed app, add the same six
`NEXT_PUBLIC_FIREBASE_*` variables in **Vercel > your project > Settings >
Environment Variables**, then redeploy.

## 7. Try it

```bash
npm install
npm run dev
```

Register a new account, list an item, log in from a different browser (or
incognito window) and confirm the listing is there — that's the real
backend working. The marketplace starts empty (no seeded mock data); the
five sample items in `src/lib/mock-data.ts` are no longer used at runtime,
but you can paste them into Firestore via the console's import tool if you
want demo data.
