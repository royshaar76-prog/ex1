require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB_NAME || 'sample_mflix';
const COLLECTION_NAME = process.env.MONGODB_COLLECTION_NAME || 'movies';

let mongoClient;
let moviesCollection;

async function connectToMongoDB() {
  if (moviesCollection) return moviesCollection;
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Define it in your environment (.env).');
  }
  mongoClient = new MongoClient(MONGODB_URI, {
    maxPoolSize: 10,
  });
  await mongoClient.connect();
  const db = mongoClient.db(DB_NAME);
  moviesCollection = db.collection(COLLECTION_NAME);
  return moviesCollection;
}

app.get('/movies', async (req, res) => {
  try {
    const collection = await connectToMongoDB();

    const pageParam = parseInt(req.query.page, 10);
    const limitParam = parseInt(req.query.limit, 10);
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
    const limit = Number.isFinite(limitParam) && limitParam > 0 && limitParam <= 200 ? limitParam : 20;
    const skip = (page - 1) * limit;

    const [total, items] = await Promise.all([
      collection.estimatedDocumentCount(),
      collection.find({}).skip(skip).limit(limit).toArray(),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      page,
      limit,
      total,
      totalPages,
      items,
    });
  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/health', async (req, res) => {
  try {
    await connectToMongoDB();
    res.json({ status: 'ok' });
  } catch (error) {
    res.status(500).json({ status: 'error' });
  }
});

app.get('/moviesOfYear', async (req, res) => {
  try {
    const yearParam = parseInt(req.query.year, 10);
    if (!Number.isFinite(yearParam)) {
      return res.status(400).json({ error: 'Invalid or missing year parameter' });
    }

    const collection = await connectToMongoDB();
    const filter = { year: yearParam };
    const movies = await collection.find(filter).toArray();
    res.json(movies);
  } catch (error) {
    console.error('Error fetching movies by year:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

process.on('SIGINT', async () => {
  try {
    if (mongoClient) await mongoClient.close();
  } finally {
    process.exit(0);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


