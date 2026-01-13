const { MongoClient } = require("mongodb");
require("dotenv").config();

const MONGODB_URI = process.env.MONGODB_URI || "";
const DB_NAME = process.env.MONGODB_DB || "cetu";
const COLLECTION_NAME =
  process.env.MONGODB_COLLECTION || "international_events";

const SEED_EVENTS = [
  {
    country: "Mauritius",
    event: "Cybercrime",
    description:
      "Investigation workflows, legal frameworks, and response playbooks.",
    mode: "Virtual",
  },
  {
    country: "Mauritius",
    event: "Virtual Assets",
    description:
      "Blockchain traces, compliance signals, and asset recovery patterns.",
    mode: "Virtual",
  },
  {
    country: "Mauritius",
    event: "Digital Evidence",
    description:
      "Preservation, chain-of-custody, and courtroom-ready reporting.",
    mode: "Virtual",
  },
];

async function seed() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is required to seed the database.");
  }

  const client = new MongoClient(MONGODB_URI);
  await client.connect();

  const collection = client.db(DB_NAME).collection(COLLECTION_NAME);

  await collection.deleteMany({ country: "Mauritius" });
  await collection.insertMany(SEED_EVENTS);

  await client.close();
}

seed()
  .then(() => {
    console.log("Seed complete.");
  })
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exit(1);
  });
