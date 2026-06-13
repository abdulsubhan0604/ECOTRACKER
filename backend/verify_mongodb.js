import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User, CarbonLog, Challenge, Campaign, OffsetLog, Report, connectDB } from './db.js';

dotenv.config();

// If Mongo URI passed via arguments, set it in environment
const argUri = process.argv[2];
if (argUri) {
  process.env.MONGO_URI = argUri;
}

const verifyCRUD = async () => {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("❌ ERROR: No MONGO_URI specified in environment or command-line arguments.");
    console.log("Usage: node verify_mongodb.js <your_mongodb_atlas_uri>");
    process.exit(1);
  }

  console.log("⚡ Starting Mongoose CRUD Verification Tests...");
  console.log(`Connecting to: ${mongoUri.split('@').slice(-1)[0]}`); // Hide password

  try {
    // Force Mongoose connection directly for validation
    await connectDB();
    
    // We will do test operations
    let testUserId = "test_crud_user_" + Math.random().toString(36).substring(2, 9);
    let testEmail = `${testUserId}@example.com`;
    let testCampaignId = "test_cam_" + Math.random().toString(36).substring(2, 9);

    console.log("\n--- 1. Testing USER CRUD Operations ---");
    // CREATE
    const newUser = await User.create({
      username: "Test CRUDExt",
      email: testEmail,
      password: "hashedpassword123",
      points: 100,
      level: "Beginner",
      badges: ["Eco Rookie"]
    });
    console.log(`✅ [Create] User created with ID: ${newUser._id}`);

    // READ
    const foundUser = await User.findOne({ email: testEmail });
    if (!foundUser || foundUser.username !== "Test CRUDExt") {
      throw new Error("Failed to read created user.");
    }
    console.log(`✅ [Read] User found by email: ${foundUser.email}`);

    // UPDATE
    const updatedUser = await User.findByIdAndUpdate(newUser._id, {
      $inc: { points: 50 },
      $set: { level: "Eco Hero" },
      $push: { badges: "CRUD Master" }
    }, { new: true });
    
    if (updatedUser.points !== 150 || updatedUser.level !== "Eco Hero" || !updatedUser.badges.includes("CRUD Master")) {
      throw new Error("Failed to update user parameters.");
    }
    console.log(`✅ [Update] User points updated to: ${updatedUser.points}, level: ${updatedUser.level}`);

    console.log("\n--- 2. Testing CARBON LOG CRUD Operations ---");
    // CREATE
    const newLog = await CarbonLog.create({
      userId: newUser._id,
      date: "2026-06-14",
      transport: { car: 20, bike: 5, bus: 0, train: 0, flight: 0 },
      electricity: 10,
      water: 100,
      food: "vegetarian",
      waste: 5,
      recycling: true,
      totalCo2: 12.5
    });
    console.log(`✅ [Create] CarbonLog entry saved with ID: ${newLog._id}`);

    // READ
    const foundLogs = await CarbonLog.find({ userId: newUser._id });
    if (foundLogs.length !== 1 || foundLogs[0].totalCo2 !== 12.5) {
      throw new Error("Failed to read carbon logs.");
    }
    console.log(`✅ [Read] Log entry verified for User ID. CO2: ${foundLogs[0].totalCo2} kg`);

    console.log("\n--- 3. Testing CHALLENGE CRUD Operations ---");
    // CREATE
    const newChallenge = await Challenge.create({
      title: "Test CRUD Challenge",
      description: "CRUD test challenge description",
      category: "energy",
      points: 120,
      co2Saved: 8,
      durationDays: 3
    });
    console.log(`✅ [Create] Challenge registered with ID: ${newChallenge._id}`);

    // READ
    const foundChallenge = await Challenge.findOne({ title: "Test CRUD Challenge" });
    if (!foundChallenge || foundChallenge.points !== 120) {
      throw new Error("Failed to read challenge.");
    }
    console.log(`✅ [Read] Challenge found by title. Points: ${foundChallenge.points}`);

    console.log("\n--- 4. Testing CARBON OFFSET (OffsetLog) CRUD Operations ---");
    // CREATE
    const newOffset = await OffsetLog.create({
      userId: newUser._id,
      campaignId: testCampaignId,
      treesCount: 3,
      co2Offset: 66,
      pointsAwarded: 150
    });
    console.log(`✅ [Create] Carbon Offset log entry saved with ID: ${newOffset._id}`);

    // READ
    const foundOffsets = await OffsetLog.find({ userId: newUser._id });
    if (foundOffsets.length !== 1 || foundOffsets[0].treesCount !== 3) {
      throw new Error("Failed to read offset log.");
    }
    console.log(`✅ [Read] Offset log found. Trees: ${foundOffsets[0].treesCount}`);

    console.log("\n--- 5. Testing REPORT CRUD Operations ---");
    // CREATE
    const newReport = await Report.create({
      userId: newUser._id,
      date: "2026-06-14",
      content: "## MOCK Weekly Report\nYour daily footprint is looking green!"
    });
    console.log(`✅ [Create] Weekly Report saved with ID: ${newReport._id}`);

    // READ
    const foundReports = await Report.find({ userId: newUser._id });
    if (foundReports.length !== 1 || !foundReports[0].content.includes("Footprint")) {
      throw new Error("Failed to read weekly reports.");
    }
    console.log(`✅ [Read] Report read from database. Length: ${foundReports[0].content.length} characters`);

    console.log("\n--- 6. Cleaning Up Test Data (DELETE Operations) ---");
    // DELETE
    const delUser = await User.deleteMany({ _id: newUser._id });
    const delLog = await CarbonLog.deleteMany({ userId: newUser._id });
    const delChallenge = await Challenge.deleteMany({ _id: newChallenge._id });
    const delOffset = await OffsetLog.deleteMany({ userId: newUser._id });
    const delReport = await Report.deleteMany({ userId: newUser._id });

    console.log(`✅ [Delete] User cleanups count: ${delUser.deletedCount}`);
    console.log(`✅ [Delete] Carbon log cleanups count: ${delLog.deletedCount}`);
    console.log(`✅ [Delete] Challenge cleanups count: ${delChallenge.deletedCount}`);
    console.log(`✅ [Delete] Offset log cleanups count: ${delOffset.deletedCount}`);
    console.log(`✅ [Delete] Report cleanups count: ${delReport.deletedCount}`);

    console.log("\n🎉 CONGRATULATIONS: All MongoDB Mongoose CRUD operations verified successfully!");
    
    // Close Mongoose connection
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ CRUD VERIFICATION FAILED:", error.message);
    try {
      await mongoose.connection.close();
    } catch(e){}
    process.exit(1);
  }
};

verifyCRUD();
