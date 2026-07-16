// One-time script to populate Firestore with sample listings so the
// marketplace landing page isn't empty for demos / screenshots.
//
// Uses firebase-admin, which authenticates with a service account and
// bypasses firestore.rules entirely -- that's normal and expected for a
// trusted server-side script, but it's exactly why the service account
// key must never be committed or shipped to the browser.
//
// Setup (one-time):
//   1. Firebase Console -> Project settings -> Service accounts
//      -> "Generate new private key" -> downloads a JSON file.
//   2. Save it as serviceAccountKey.json in the project root.
//   3. npm run seed
//
// This is safe to re-run: it uses each item's fixed id, so re-running just
// overwrites the same 5 documents instead of duplicating them.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));
const serviceAccountPath = join(__dirname, '..', 'serviceAccountKey.json');

let serviceAccount;
try {
  serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf-8'));
} catch (error) {
  console.error(
    `\nCouldn't find or parse serviceAccountKey.json at ${serviceAccountPath}.\n` +
    'Download one from Firebase Console -> Project settings -> Service accounts ' +
    '-> Generate new private key, save it as serviceAccountKey.json in the project root, and try again.\n'
  );
  process.exit(1);
}

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const SAMPLE_ITEMS = [
  {
    id: 'seed-1',
    name: 'Used Calculus Textbook',
    description: 'Slightly used textbook for MATH 101. No highlighting or notes inside. Perfect condition.',
    price: 50,
    category: 'Textbooks',
    tags: ['math', 'calculus', 'books'],
    imageUrl: 'https://placehold.co/600x400.png',
    sellerId: 'seed-user-1',
    sellerName: 'Jane Doe',
    sellerContact: 'jane.doe@nwu.com',
    datePosted: new Date('2026-06-01T10:00:00Z').toISOString(),
  },
  {
    id: 'seed-2',
    name: 'HP Spectre x360 Laptop',
    description: '2-year-old HP Spectre x360. 16GB RAM, 512GB SSD. Great for programming and general use. Comes with charger.',
    price: 750,
    category: 'Electronics',
    tags: ['laptop', 'hp', 'computer'],
    imageUrl: 'https://placehold.co/600x400.png',
    sellerId: 'seed-user-2',
    sellerName: 'John Smith',
    sellerContact: 'john.smith@nwu.com',
    datePosted: new Date('2026-06-02T12:30:00Z').toISOString(),
  },
  {
    id: 'seed-3',
    name: 'Scientific Calculator TI-84',
    description: 'Texas Instruments TI-84 Plus graphing calculator. Allowed in most exams. Battery included.',
    price: 80,
    category: 'Electronics',
    tags: ['calculator', 'ti-84', 'exam'],
    imageUrl: 'https://placehold.co/600x400.png',
    sellerId: 'seed-user-1',
    sellerName: 'Jane Doe',
    sellerContact: 'jane.doe@nwu.com',
    datePosted: new Date('2026-06-03T14:00:00Z').toISOString(),
  },
  {
    id: 'seed-4',
    name: 'Mini Fridge',
    description: 'Small mini fridge, perfect for a dorm room. Keeps drinks and snacks cool. Clean and in good working order.',
    price: 60,
    category: 'Dorm Essentials',
    tags: ['fridge', 'dorm', 'appliances'],
    imageUrl: 'https://placehold.co/600x400.png',
    sellerId: 'seed-user-3',
    sellerName: 'Emily White',
    sellerContact: 'emily.white@nwu.com',
    datePosted: new Date('2026-06-04T09:00:00Z').toISOString(),
  },
  {
    id: 'seed-5',
    name: 'Introduction to Psychology Notes',
    description: 'Complete and detailed notes for PSYC 101. Helped me get an A in the class. Digital PDF format.',
    price: 15,
    category: 'Study Materials',
    tags: ['notes', 'psychology', 'study'],
    imageUrl: 'https://placehold.co/600x400.png',
    sellerId: 'seed-user-2',
    sellerName: 'John Smith',
    sellerContact: 'john.smith@nwu.com',
    datePosted: new Date('2026-06-05T11:20:00Z').toISOString(),
  },
];

async function seed() {
  const batch = db.batch();
  for (const { id, ...item } of SAMPLE_ITEMS) {
    batch.set(db.collection('items').doc(id), item);
  }
  await batch.commit();
  console.log(`Seeded ${SAMPLE_ITEMS.length} sample items into Firestore.`);
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});