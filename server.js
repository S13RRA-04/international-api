const path = require("path");
const express = require("express");
const { MongoClient } = require("mongodb");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "127.0.0.1";
const MONGODB_URI = process.env.MONGODB_URI || "";
const DB_NAME = process.env.MONGODB_DB || "cetu";
const COLLECTION_NAME =
  process.env.MONGODB_COLLECTION || "international_events";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "https://international.cetu.online";

const FALLBACK_EVENTS = [
  {
    id: "mauritius-cybercrime",
    country: "Mauritius",
    event: "Cybercrime",
    description:
      "Investigation workflows, legal frameworks, and response playbooks.",
    mode: "Virtual",
  },
  {
    id: "mauritius-virtual-assets",
    country: "Mauritius",
    event: "Virtual Assets",
    description:
      "Blockchain traces, compliance signals, and asset recovery patterns.",
    mode: "Virtual",
  },
  {
    id: "mauritius-digital-evidence",
    country: "Mauritius",
    event: "Digital Evidence",
    description:
      "Preservation, chain-of-custody, and courtroom-ready reporting.",
    mode: "Virtual",
  },
];

let clientPromise;

const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));

const allowedOrigins = CORS_ORIGIN.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  return next();
});

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatEvent(doc, index, country) {
  const name = doc.event || doc.name || doc.title || "Untitled";
  const id = doc.id || doc.slug || doc._id || `${slugify(country)}-${index}`;
  return {
    id: String(id),
    country: doc.country || country,
    event: name,
    description:
      doc.description ||
      doc.focus ||
      "International training event selection.",
    mode: doc.mode || doc.modality || doc.delivery || "Virtual",
    location: doc.location || doc.city || "",
    date: doc.date || doc.starts || "",
  };
}

function buildCountries(events) {
  return Array.from(new Set(events.map((event) => event.country))).sort();
}

async function getCollection() {
  if (!MONGODB_URI) {
    return null;
  }

  if (!clientPromise) {
    const client = new MongoClient(MONGODB_URI);
    clientPromise = client.connect().then(() => client);
  }

  const client = await clientPromise;
  return client.db(DB_NAME).collection(COLLECTION_NAME);
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/api/countries", async (req, res) => {
  try {
    const collection = await getCollection();
    if (!collection) {
      return res.json({
        source: "fallback",
        countries: buildCountries(FALLBACK_EVENTS),
      });
    }

    const countries = await collection.distinct("country");
    countries.sort();
    return res.json({ source: "mongodb", countries });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to load countries.",
    });
  }
});

app.get("/api/events", async (req, res) => {
  const country = String(req.query.country || "").trim();
  if (!country) {
    return res.status(400).json({ error: "country is required." });
  }

  try {
    const collection = await getCollection();
    if (!collection) {
      const events = FALLBACK_EVENTS.filter(
        (event) => event.country === country
      );
      return res.json({ source: "fallback", events });
    }

    const docs = await collection
      .find({ country })
      .project({
        event: 1,
        name: 1,
        title: 1,
        description: 1,
        focus: 1,
        mode: 1,
        modality: 1,
        delivery: 1,
        location: 1,
        city: 1,
        date: 1,
        starts: 1,
      })
      .toArray();

    const events = docs.map((doc, index) => formatEvent(doc, index, country));
    events.sort((a, b) => a.event.localeCompare(b.event));
    return res.json({ source: "mongodb", events });
  } catch (error) {
    return res.status(500).json({
      error: "Failed to load events.",
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`CETU International running at http://${HOST}:${PORT}`);
});
