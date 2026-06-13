import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(new URL(import.meta.url).pathname.substring(1)); // Adjust for Windows absolute paths
const DATA_DIR = path.join(process.cwd(), 'data');
const JSON_DB_PATH = path.join(DATA_DIR, 'db.json');

let useMongo = false;

// Initial state for fallback database
const defaultData = {
  users: [],
  carbonlogs: [],
  offsetlogs: [],
  reports: [],
  challenges: [
    {
      _id: "ch1",
      title: "Meatless Weekday",
      description: "Eat purely vegetarian or vegan food from Monday to Friday.",
      category: "diet",
      points: 150,
      co2Saved: 15, // in kg
      durationDays: 5
    },
    {
      _id: "ch2",
      title: "Eco Commuter",
      description: "Walk, bike, or take public transit for all commutes this week.",
      category: "transport",
      points: 200,
      co2Saved: 35,
      durationDays: 7
    },
    {
      _id: "ch3",
      title: "Unplug Champion",
      description: "Turn off all standby appliances and reduce thermostat heating/cooling by 2 degrees.",
      category: "energy",
      points: 100,
      co2Saved: 10,
      durationDays: 3
    },
    {
      _id: "ch4",
      title: "Zero Waste Challenge",
      description: "Compost all organic waste and recycle all eligible packaging for 5 days.",
      category: "waste",
      points: 180,
      co2Saved: 12,
      durationDays: 5
    }
  ],
  campaigns: [
    {
      _id: "cam1",
      title: "Trillion Trees Initiative",
      description: "Global community effort to plant trees and restore native forests.",
      targetCo2: 50000, // kg CO2 to offset
      currentOffset: 12400,
      contributorsCount: 342
    },
    {
      _id: "cam2",
      title: "Sahara Solar Energy Expansion",
      description: "Funding solar panels in rural communities in Africa.",
      targetCo2: 100000,
      currentOffset: 43200,
      contributorsCount: 890
    }
  ]
};

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure db.json exists
if (!fs.existsSync(JSON_DB_PATH)) {
  fs.writeFileSync(JSON_DB_PATH, JSON.stringify(defaultData, null, 2), 'utf-8');
}

// Mongoose Schemas (if using MongoDB)
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  points: { type: Number, default: 0 },
  level: { type: String, default: 'Beginner' },
  badges: { type: [String], default: [] },
  dailyStreak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

const carbonLogSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  transport: {
    car: { type: Number, default: 0 },    // miles/km
    bike: { type: Number, default: 0 },   // miles/km
    bus: { type: Number, default: 0 },    // miles/km
    train: { type: Number, default: 0 },  // miles/km
    flight: { type: Number, default: 0 }  // hours
  },
  electricity: { type: Number, default: 0 }, // kWh
  water: { type: Number, default: 0 },       // Liters
  food: { type: String, default: 'vegetarian' }, // vegan, vegetarian, non-veg
  waste: { type: Number, default: 0 },       // kg
  recycling: { type: Boolean, default: false },
  totalCo2: { type: Number, required: true }, // in kg
  createdAt: { type: Date, default: Date.now }
});

const challengeSchema = new mongoose.Schema({
  title: String,
  description: String,
  category: String,
  points: Number,
  co2Saved: Number,
  durationDays: Number
});

const campaignSchema = new mongoose.Schema({
  title: String,
  description: String,
  targetCo2: Number,
  currentOffset: Number,
  contributorsCount: Number
});

const offsetLogSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  campaignId: { type: String, required: true },
  treesCount: { type: Number, required: true },
  co2Offset: { type: Number, required: true },
  pointsAwarded: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

const reportSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  date: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

let MongoUser, MongoCarbonLog, MongoChallenge, MongoCampaign, MongoOffsetLog, MongoReport;

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.log("⚠️ No MONGO_URI specified in environment. Operating in JSON File Database fallback mode.");
    useMongo = false;
    return;
  }

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
    console.log("⚡ MongoDB connected successfully.");
    useMongo = true;

    // Register models
    MongoUser = mongoose.model('User', userSchema);
    MongoCarbonLog = mongoose.model('CarbonLog', carbonLogSchema);
    MongoChallenge = mongoose.model('Challenge', challengeSchema);
    MongoCampaign = mongoose.model('Campaign', campaignSchema);
    MongoOffsetLog = mongoose.model('OffsetLog', offsetLogSchema);
    MongoReport = mongoose.model('Report', reportSchema);

    // Seed challenges if empty
    const challengeCount = await MongoChallenge.countDocuments();
    if (challengeCount === 0) {
      await MongoChallenge.insertMany(defaultData.challenges);
      console.log("🌱 Seeded challenges in MongoDB.");
    }

    // Seed campaigns if empty
    const campaignCount = await MongoCampaign.countDocuments();
    if (campaignCount === 0) {
      await MongoCampaign.insertMany(defaultData.campaigns);
      console.log("🌱 Seeded campaigns in MongoDB.");
    }
  } catch (error) {
    console.error("❌ MongoDB connection failed. Falling back to JSON File Database mode.", error.message);
    useMongo = false;
  }
};

// Local JSON file DB Helper functions
const readJSONFile = () => {
  try {
    const raw = fs.readFileSync(JSON_DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading JSON db file:", err);
    return defaultData;
  }
};

const writeJSONFile = (data) => {
  try {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Error writing JSON db file:", err);
  }
};

// Generic JSON Model builder mimicking Mongoose Model functionality
class JSONModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
  }

  async find(query = {}) {
    const data = readJSONFile();
    let items = data[this.collectionName] || [];
    
    // Simple filter matching
    return items.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          // If query key is an object (like mongoose $gte, $lte)
          if (query[key] && typeof query[key] === 'object') {
            const val = item[key];
            const q = query[key];
            if (q.$gte !== undefined && val < q.$gte) return false;
            if (q.$lte !== undefined && val > q.$lte) return false;
            if (q.$gt !== undefined && val <= q.$gt) return false;
            if (q.$lt !== undefined && val >= q.$lt) return false;
            continue;
          }
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const results = await this.find(query);
    return results[0] || null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(doc) {
    const data = readJSONFile();
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      ...doc
    };
    if (!data[this.collectionName]) {
      data[this.collectionName] = [];
    }
    data[this.collectionName].push(newDoc);
    writeJSONFile(data);
    return newDoc;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const data = readJSONFile();
    let items = data[this.collectionName] || [];
    const idx = items.findIndex(item => item._id === id);
    if (idx === -1) return null;

    // Apply update
    const current = items[idx];
    const updated = { ...current };
    
    // Check if $set or direct update
    const updateObj = update.$set || update.$inc || update;

    if (update.$inc) {
      for (let k in update.$inc) {
        updated[k] = (updated[k] || 0) + update.$inc[k];
      }
    }

    if (update.$push) {
      for (let k in update.$push) {
        if (!Array.isArray(updated[k])) updated[k] = [];
        updated[k].push(update.$push[k]);
      }
    }

    for (let k in updateObj) {
      if (k !== '$inc' && k !== '$push') {
        updated[k] = updateObj[k];
      }
    }

    items[idx] = updated;
    data[this.collectionName] = items;
    writeJSONFile(data);
    return options.new === false ? current : updated;
  }

  async updateOne(query, update) {
    const doc = await this.findOne(query);
    if (!doc) return { matchedCount: 0, modifiedCount: 0 };
    await this.findByIdAndUpdate(doc._id, update);
    return { matchedCount: 1, modifiedCount: 1 };
  }

  async countDocuments(query = {}) {
    const results = await this.find(query);
    return results.length;
  }

  async deleteMany(query = {}) {
    const data = readJSONFile();
    const items = data[this.collectionName] || [];
    const keepers = items.filter(item => {
      for (let key in query) {
        if (item[key] === query[key]) return false;
      }
      return true;
    });
    data[this.collectionName] = keepers;
    writeJSONFile(data);
    return { deletedCount: items.length - keepers.length };
  }
}

// Proxies mapping custom model calls to MongoDB mongoose schemas or fallback JSON files
export const User = {
  find: (q) => useMongo ? MongoUser.find(q) : new JSONModel('users').find(q),
  findOne: (q) => useMongo ? MongoUser.findOne(q) : new JSONModel('users').findOne(q),
  findById: (id) => useMongo ? MongoUser.findById(id) : new JSONModel('users').findById(id),
  create: (doc) => useMongo ? MongoUser.create(doc) : new JSONModel('users').create(doc),
  findByIdAndUpdate: (id, update, opt) => useMongo ? MongoUser.findByIdAndUpdate(id, update, opt) : new JSONModel('users').findByIdAndUpdate(id, update, opt),
  updateOne: (q, update) => useMongo ? MongoUser.updateOne(q, update) : new JSONModel('users').updateOne(q, update),
  deleteMany: (q) => useMongo ? MongoUser.deleteMany(q) : new JSONModel('users').deleteMany(q),
  countDocuments: (q) => useMongo ? MongoUser.countDocuments(q) : new JSONModel('users').countDocuments(q)
};

export const CarbonLog = {
  find: (q) => useMongo ? MongoCarbonLog.find(q) : new JSONModel('carbonlogs').find(q),
  findOne: (q) => useMongo ? MongoCarbonLog.findOne(q) : new JSONModel('carbonlogs').findOne(q),
  findById: (id) => useMongo ? MongoCarbonLog.findById(id) : new JSONModel('carbonlogs').findById(id),
  create: (doc) => useMongo ? MongoCarbonLog.create(doc) : new JSONModel('carbonlogs').create(doc),
  findByIdAndUpdate: (id, update, opt) => useMongo ? MongoCarbonLog.findByIdAndUpdate(id, update, opt) : new JSONModel('carbonlogs').findByIdAndUpdate(id, update, opt),
  deleteMany: (q) => useMongo ? MongoCarbonLog.deleteMany(q) : new JSONModel('carbonlogs').deleteMany(q),
  countDocuments: (q) => useMongo ? MongoCarbonLog.countDocuments(q) : new JSONModel('carbonlogs').countDocuments(q)
};

export const Challenge = {
  find: (q) => useMongo ? MongoChallenge.find(q) : new JSONModel('challenges').find(q),
  findOne: (q) => useMongo ? MongoChallenge.findOne(q) : new JSONModel('challenges').findOne(q),
  findById: (id) => useMongo ? MongoChallenge.findById(id) : new JSONModel('challenges').findById(id),
  create: (doc) => useMongo ? MongoChallenge.create(doc) : new JSONModel('challenges').create(doc),
  deleteMany: (q) => useMongo ? MongoChallenge.deleteMany(q) : new JSONModel('challenges').deleteMany(q),
  countDocuments: (q) => useMongo ? MongoChallenge.countDocuments(q) : new JSONModel('challenges').countDocuments(q)
};

export const Campaign = {
  find: (q) => useMongo ? MongoCampaign.find(q) : new JSONModel('campaigns').find(q),
  findOne: (q) => useMongo ? MongoCampaign.findOne(q) : new JSONModel('campaigns').findOne(q),
  findById: (id) => useMongo ? MongoCampaign.findById(id) : new JSONModel('campaigns').findById(id),
  findByIdAndUpdate: (id, update, opt) => useMongo ? MongoCampaign.findByIdAndUpdate(id, update, opt) : new JSONModel('campaigns').findByIdAndUpdate(id, update, opt),
  deleteMany: (q) => useMongo ? MongoCampaign.deleteMany(q) : new JSONModel('campaigns').deleteMany(q),
  countDocuments: (q) => useMongo ? MongoCampaign.countDocuments(q) : new JSONModel('campaigns').countDocuments(q)
};

export const OffsetLog = {
  find: (q) => useMongo ? MongoOffsetLog.find(q) : new JSONModel('offsetlogs').find(q),
  findOne: (q) => useMongo ? MongoOffsetLog.findOne(q) : new JSONModel('offsetlogs').findOne(q),
  findById: (id) => useMongo ? MongoOffsetLog.findById(id) : new JSONModel('offsetlogs').findById(id),
  create: (doc) => useMongo ? MongoOffsetLog.create(doc) : new JSONModel('offsetlogs').create(doc),
  deleteMany: (q) => useMongo ? MongoOffsetLog.deleteMany(q) : new JSONModel('offsetlogs').deleteMany(q),
  countDocuments: (q) => useMongo ? MongoOffsetLog.countDocuments(q) : new JSONModel('offsetlogs').countDocuments(q)
};

export const Report = {
  find: (q) => useMongo ? MongoReport.find(q) : new JSONModel('reports').find(q),
  findOne: (q) => useMongo ? MongoReport.findOne(q) : new JSONModel('reports').findOne(q),
  findById: (id) => useMongo ? MongoReport.findById(id) : new JSONModel('reports').findById(id),
  create: (doc) => useMongo ? MongoReport.create(doc) : new JSONModel('reports').create(doc),
  deleteMany: (q) => useMongo ? MongoReport.deleteMany(q) : new JSONModel('reports').deleteMany(q),
  countDocuments: (q) => useMongo ? MongoReport.countDocuments(q) : new JSONModel('reports').countDocuments(q)
};
