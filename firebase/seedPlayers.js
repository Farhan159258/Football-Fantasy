/**
 * One-time script to seed the Firestore `players` collection from the mock
 * dataset in src/data/players.ts. Run with real service-account credentials:
 *
 *   GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node firebase/seedPlayers.js
 *
 * Requires: npm install firebase-admin --save-dev (not included by default,
 * since this script is only needed once per fresh Firebase project).
 */
const admin = require("firebase-admin");

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

const db = admin.firestore();

async function seed() {
  // Import the compiled players array. If running against the raw .ts file,
  // use ts-node or first `npm run build` / transpile this array to JSON.
  const { players } = require("../src/data/players.ts");

  const batchSize = 20;
  for (let i = 0; i < players.length; i += batchSize) {
    const batch = db.batch();
    const chunk = players.slice(i, i + batchSize);
    for (const player of chunk) {
      const ref = db.collection("players").doc(player.id);
      batch.set(ref, player);
    }
    await batch.commit();
    console.log(`Seeded players ${i + 1}-${i + chunk.length}`);
  }

  console.log(`Done. Seeded ${players.length} players.`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
