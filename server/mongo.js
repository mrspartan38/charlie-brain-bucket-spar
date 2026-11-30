
import express from 'express';
import { MongoClient, ServerApiVersion } from 'mongodb';
import 'dotenv/config';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { ObjectId } from 'mongodb';
import { readFile, readdir } from 'fs/promises';
import bcrypt from 'bcryptjs';
import session from 'express-session';
import MongoStore from 'connect-mongo';


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();
const uri = process.env.MONGO_URI;

app.use(express.static(join(__dirname, '../public')));
app.use(express.json());


const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

const db = client.db('una');
const vocab = db.collection('vocab');
const grammar = db.collection('grammar');
const saves = db.collection('saves');
const users = db.collection('users');

users.createIndex({ username: 1 }, { unique: true });

if (!process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET is not set. Add it to server/.env.');
  process.exit(1);
}

app.set('trust proxy', 1);

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    client: client,
    dbName: 'una',
    collectionName: 'sessions',
    ttl: 60 * 60 * 24 * 7
  }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: 'auto',
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

async function requireUser(req, res, next) {
  if (!req.session.userId || !ObjectId.isValid(req.session.userId)) {
    return res.status(401).json({ error: 'not logged in' });
  }

  const user = await users.findOne({ _id: new ObjectId(req.session.userId) });

  if (!user) {
    return res.status(401).json({ error: 'not logged in' });
  }

  req.user = { _id: user._id, username: user.username, role: user.role };
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'admin only' });
  }

  next();
}

function buildUpdate(body, required) {
  const changes = { ...(body || {}) };

  delete changes._id;
  delete changes.createdAt;

  const set = {};
  const unset = {};

  Object.keys(changes).forEach(function (field) {
    if (changes[field] === null) {
      unset[field] = '';
    } else {
      set[field] = changes[field];
    }
  });

  const emptied = required.filter(function (field) {
    return field in unset || (field in set && !set[field]);
  });

  if (emptied.length > 0) {
    return { error: 'cannot be empty: ' + emptied.join(', ') };
  }

  set.updatedAt = new Date();

  const update = { $set: set };

  if (Object.keys(unset).length > 0) {
    update.$unset = unset;
  }

  return { update: update };
}

app.get('/', (req, res) => {
  res.sendFile(join(__dirname, '../public', 'una.html'));
})

// Health check: confirms the server is up and can reach MongoDB
app.get('/api/health', async (req, res) => {
  try {
    await db.command({ ping: 1 });
    res.json({ ok: true, db: db.databaseName });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

// Vocab CRUD (#13),

const requiredVocab = ['german', 'english', 'partOfSpeech', 'level'];

app.post('/api/vocab', requireUser, requireAdmin, async function (req, res) {
  const word = req.body;

  const missing = requiredVocab.filter(function (field) {
    return !word[field];
  });

  if (missing.length > 0) {
    return res.status(400).json({ error: 'missing fields: ' + missing.join(', ') });
  }

  word.createdAt = new Date();
  word.updatedAt = new Date();

  const result = await vocab.insertOne(word);
  res.status(201).json(result);
});

// Dictionary search (Alpha #66). This has to stay above /api/vocab/:id.

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Lower-case text without a leading article or "to", so a search for "bahnhof"
// counts as an exact match for "der Bahnhof", and "go" for "to go".
function searchForm(text) {
  return text.toLowerCase().replace(/^(der|die|das|to) /, '');
}

// Words added with a separate article field ("Zug" + "der") read as "der Zug".
function fullGerman(word) {
  const article = word.article;

  if (article && !word.german.toLowerCase().startsWith(article.toLowerCase() + ' ')) {
    return article + ' ' + word.german;
  }

  return word.german;
}

// 0 = exact match, 1 = starts with the search, 2 = contains it somewhere.
function searchRank(word, lowerQuery) {
  const texts = [fullGerman(word), word.english, word.plural].filter(Boolean);

  const exact = texts.some(function (text) {
    return text.toLowerCase() === lowerQuery || searchForm(text) === lowerQuery;
  });

  if (exact) {
    return 0;
  }

  const prefix = texts.some(function (text) {
    return text.toLowerCase().startsWith(lowerQuery) || searchForm(text).startsWith(lowerQuery);
  });

  return prefix ? 1 : 2;
}

app.get('/api/vocab/search', async function (req, res) {
  const query = String(req.query.q || '').trim();

  if (query.length < 2) {
    return res.status(400).json({ error: 'search needs at least 2 characters' });
  }

  if (query.length > 50) {
    return res.status(400).json({ error: 'search is limited to 50 characters' });
  }

  const pattern = new RegExp(escapeRegex(query), 'i');
  const filter = { $or: [{ german: pattern }, { english: pattern }, { plural: pattern }] };

  // "der zug" should also find a word stored as "Zug" with the article "der".
  const withArticle = query.match(/^(der|die|das) (.+)$/i);

  if (withArticle) {
    filter.$or.push({
      article: new RegExp('^' + withArticle[1] + '$', 'i'),
      german: new RegExp(escapeRegex(withArticle[2].trim()), 'i')
    });
  }

  const total = await vocab.countDocuments(filter);
  const matches = await vocab.find(filter).limit(200).toArray();
  const lowerQuery = query.toLowerCase();

  matches.sort(function (a, b) {
    return searchRank(a, lowerQuery) - searchRank(b, lowerQuery) ||
      a.german.localeCompare(b.german, 'de');
  });

const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 50);

  res.json({ total: total, results: matches.slice(0, limit) });
});

app.get('/api/vocab/count', async function (req, res) {
  const count = await vocab.countDocuments({});
  res.json({ count: count });
});

app.get('/api/vocab/:id', async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const record = await vocab.findOne({ _id: new ObjectId(req.params.id) });

  if (!record) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(record);
});

app.patch('/api/vocab/:id', requireUser, requireAdmin, async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const built = buildUpdate(req.body, requiredVocab);

  if (built.error) {
    return res.status(400).json({ error: built.error });
  }

  const result = await vocab.updateOne(
    { _id: new ObjectId(req.params.id) },
    built.update
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(result);
});

app.delete('/api/vocab/:id', requireUser, requireAdmin, async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const result = await vocab.deleteOne({ _id: new ObjectId(req.params.id) });

  if (result.deletedCount === 0) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(result);
});

app.get('/api/vocab', async function (req, res) {
  const filter = {};

  if (req.query.level) {
    filter.level = Number(req.query.level);
  }

    if (req.query.book) {
    filter['source.book'] = String(req.query.book);
  }

  if (req.query.chapter) {
    filter['source.chapter'] = Number(req.query.chapter);
  }

  if (req.query.tag) {
    filter.tags = req.query.tag;
  }

  const records = await vocab.find(filter).toArray();
  res.json(records);
});

// grammar CRUD (#14), 

const requiredGrammar = ['title', 'summary', 'explanation', 'level'];

app.post('/api/grammar', requireUser, requireAdmin, async function (req, res) {
  const concept = req.body;

  const missing = requiredGrammar.filter(function (field) {
    return !concept[field];
  });

  if (missing.length > 0) {
    return res.status(400).json({ error: 'missing fields: ' + missing.join(', ') });
  }

  concept.createdAt = new Date();
  concept.updatedAt = new Date();

  const result = await grammar.insertOne(concept);
  res.status(201).json(result);
});

app.get('/api/grammar/:id', async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const record = await grammar.findOne({ _id: new ObjectId(req.params.id) });

  if (!record) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(record);
});

app.patch('/api/grammar/:id', requireUser, requireAdmin, async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const built = buildUpdate(req.body, requiredGrammar);

  if (built.error) {
    return res.status(400).json({ error: built.error });
  }

  const result = await grammar.updateOne(
    { _id: new ObjectId(req.params.id) },
    built.update
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(result);
});

app.delete('/api/grammar/:id', requireUser, requireAdmin, async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const result = await grammar.deleteOne({ _id: new ObjectId(req.params.id) });

  if (result.deletedCount === 0) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(result);
});

app.get('/api/grammar', async function (req, res) {
  const filter = {};

  if (req.query.level) {
    filter.level = Number(req.query.level);
  }

    if (req.query.book) {
    filter['source.book'] = String(req.query.book);
  }

  if (req.query.chapter) {
    filter['source.chapter'] = Number(req.query.chapter);
  }

  if (req.query.tag) {
    filter.tags = req.query.tag;
  }

  const records = await grammar.find(filter).toArray();
  res.json(records);
});

// seed routes (#15) and saves go here

// Reads every .json file in server/seed/<folder>. Each file has a book, chapter
// and level at the top, which every entry in its list inherits.
async function loadSeedFolder(folder, listName, required) {
  const dir = join(__dirname, 'seed', folder);
  const files = (await readdir(dir)).filter(function (file) {
    return file.endsWith('.json');
  }).sort();

  const items = [];

  for (const file of files) {
    let data;

    try {
      data = JSON.parse(await readFile(join(dir, file), 'utf8'));
    } catch (err) {
      throw new Error(folder + '/' + file + ': ' + err.message);
    }

    (data[listName] || []).forEach(function (entry, index) {
      const item = {
        ...entry,
        source: entry.source || { book: data.book, chapter: data.chapter },
        level: entry.level !== undefined ? entry.level : data.level
      };

      const missing = required.filter(function (field) {
        return !item[field];
      });

      if (missing.length > 0) {
        throw new Error(
          folder + '/' + file + ', ' + listName + ' entry ' + (index + 1) +
          ' is missing: ' + missing.join(', ')
        );
      }

      items.push(item);
    });
  }

  return items;
}

app.post('/api/dev/seed', requireUser, requireAdmin, async function (req, res) {
  let vocabWords;
  let grammarConcepts;

  try {
    vocabWords = await loadSeedFolder('vocab', 'words', requiredVocab);
    grammarConcepts = await loadSeedFolder('grammar', 'concepts', requiredGrammar);

    if (vocabWords.length === 0 || grammarConcepts.length === 0) {
      throw new Error('no entries found in server/seed/vocab or server/seed/grammar');
    }
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  const now = new Date();
  vocabWords.forEach(function (item) { item.createdAt = now; item.updatedAt = now; });
  grammarConcepts.forEach(function (item) { item.createdAt = now; item.updatedAt = now; });

  await vocab.deleteMany({});
  await grammar.deleteMany({});
  await saves.deleteMany({});

  const vocabResult = await vocab.insertMany(vocabWords);
  const grammarResult = await grammar.insertMany(grammarConcepts);

  res.json({ vocab: vocabResult.insertedCount, grammar: grammarResult.insertedCount });
});

app.delete('/api/dev/clear', requireUser, requireAdmin, async function (req, res) {
  const vocabResult = await vocab.deleteMany({});
  const grammarResult = await grammar.deleteMany({});
  await saves.deleteMany({});

  res.json({ vocab: vocabResult.deletedCount, grammar: grammarResult.deletedCount });
});

// Saves (one list per user)

async function setupSavesIndex() {
  try {
    await saves.dropIndex('itemType_1_itemId_1');
  } catch (err) {
    if (err.codeName !== 'IndexNotFound' && err.codeName !== 'NamespaceNotFound') {
      throw err;
    }
  }

  await saves.deleteMany({ userId: { $exists: false } });

  await saves.createIndex(
    { userId: 1, itemType: 1, itemId: 1 },
    { unique: true }
  );
}

setupSavesIndex().catch(console.error);

app.post('/api/saves', requireUser, async function (req, res) {
  const { itemType, itemId } = req.body;

  if (!['vocab', 'grammar'].includes(itemType) || !ObjectId.isValid(itemId)) {
    return res.status(400).json({ error: 'itemType must be vocab or grammar, and itemId must be valid' });
  }

  const save = {
    userId: req.user._id,
    itemType: itemType,
    itemId: new ObjectId(itemId),
    confidence: 1,
    reviewCount: 0,
    lastReviewedAt: null,
    savedAt: new Date()

  };

  try {
    const result = await saves.insertOne(save);
    res.status(201).json(result);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'already saved' });
    }
    throw err;
  }
});

app.get('/api/saves', requireUser, async function (req, res) {
  const records = await saves.find({ userId: req.user._id }).toArray();

  const withContent = await Promise.all(records.map(async function (save) {
    const collection = save.itemType === 'vocab' ? vocab : grammar;
    save.item = await collection.findOne({ _id: save.itemId });
    return save;
  }));

  res.json(withContent);
});

app.patch('/api/saves/:id/review', requireUser, async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const confidence = Number(req.body.confidence);

  if (![1, 2, 3].includes(confidence)) {
    return res.status(400).json({ error: 'confidence must be 1, 2 or 3' });
  }

  const result = await saves.updateOne(
    { _id: new ObjectId(req.params.id), userId: req.user._id },
    { $set: { confidence: confidence, lastReviewedAt: new Date() }, $inc: { reviewCount: 1 } }
  );

  if (result.matchedCount === 0) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(result);
});

app.delete('/api/saves/:id', requireUser, async function (req, res) {
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'invalid id' });
  }

  const result = await saves.deleteOne({ _id: new ObjectId(req.params.id), userId: req.user._id });

  if (result.deletedCount === 0) {
    return res.status(404).json({ error: 'not found' });
  }

  res.json(result);
});

app.get('/api/review/next', requireUser, async function (req, res) {
  const itemType = req.query.itemType;

  if (!['vocab', 'grammar'].includes(itemType)) {
    return res.status(400).json({ error: 'itemType must be vocab or grammar' });
  }

  const next = await saves
    .find({ userId: req.user._id, itemType: itemType })
    .sort({ confidence: 1, lastReviewedAt: 1 })
    .limit(1)
    .toArray();

  if (next.length === 0) {
    return res.json({ done: true });
  }

  const save = next[0];
  const collection = itemType === 'vocab' ? vocab : grammar;
  save.item = await collection.findOne({ _id: save.itemId });

  res.json(save);
});

// Users (User System #1)

app.post('/api/auth/register', async function (req, res) {
  const body = req.body || {};
  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!/^[a-z0-9_-]{3,30}$/.test(username)) {
    return res.status(400).json({ error: 'username must be 3-30 characters: letters, numbers, - or _' });
  }

  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: 'password must be 8-72 characters' });
  }

  const user = {
    username: username,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'student',
    createdAt: new Date()
  };

  try {
    await users.insertOne(user);
    res.status(201).json({ username: username });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'username already taken' });
    }
    throw err;
  }
});

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

app.post('/api/auth/login', async function (req, res) {
  const body = req.body || {};
  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');

  const user = await users.findOne({ username: username });

  const passwordOk = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_HASH
  );

  if (!user || !passwordOk) {
    return res.status(401).json({ error: 'wrong username or password' });
  }

  req.session.regenerate(function (err) {
    if (err) {
      return res.status(500).json({ error: 'could not start session' });
    }

    req.session.userId = String(user._id);
    res.json({ username: user.username, role: user.role });
  });
});

app.post('/api/auth/logout', function (req, res) {
  req.session.destroy(function () {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

app.get('/api/auth/me', requireUser, function (req, res) {
  res.json({ username: req.user.username, role: req.user.role });
});

app.listen(5500, () => {
  console.log('Server is running on http://localhost:5500');
});