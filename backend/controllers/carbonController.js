import { CarbonLog, User } from '../db.js';

// Standard carbon multipliers (kg of CO2 per unit)
const COEFF = {
  car: 0.18,        // per km
  bus: 0.05,        // per km
  train: 0.03,      // per km
  flight: 90.0,     // per hour
  bike: 0,          // eco-friendly
  electricity: 0.45, // per kWh
  water: 0.0003,    // per liter
  waste: 0.8,       // per kg
  recyclingReduction: 0.4 // multiplier if recycling is active (40% less waste impact)
};

const FOOD_EMISSIONS = {
  vegan: 1.5,       // kg CO2 per day
  vegetarian: 2.5,  // kg CO2 per day
  'non-veg': 6.0    // kg CO2 per day
};

export const createCarbonLog = async (req, res) => {
  try {
    const userId = req.userId;
    const { date, transport, electricity, water, food, waste, recycling } = req.body;

    if (!date) {
      return res.status(400).json({ message: 'Date is required.' });
    }

    // Calculations
    const carCo2 = (transport?.car || 0) * COEFF.car;
    const busCo2 = (transport?.bus || 0) * COEFF.bus;
    const trainCo2 = (transport?.train || 0) * COEFF.train;
    const flightCo2 = (transport?.flight || 0) * COEFF.flight;
    const transportCo2 = carCo2 + busCo2 + trainCo2 + flightCo2;

    const electricityCo2 = (electricity || 0) * COEFF.electricity;
    const waterCo2 = (water || 0) * COEFF.water;
    const foodCo2 = FOOD_EMISSIONS[food] || FOOD_EMISSIONS['vegetarian'];

    let wasteMultiplier = COEFF.waste;
    if (recycling) {
      wasteMultiplier = COEFF.waste * (1 - COEFF.recyclingReduction);
    }
    const wasteCo2 = (waste || 0) * wasteMultiplier;

    const totalCo2 = parseFloat((transportCo2 + electricityCo2 + waterCo2 + foodCo2 + wasteCo2).toFixed(2));

    // Check if a log already exists for this date
    let existingLog = await CarbonLog.findOne({ userId, date });
    let isUpdate = false;

    if (existingLog) {
      existingLog = await CarbonLog.findByIdAndUpdate(existingLog._id, {
        transport: {
          car: transport?.car || 0,
          bike: transport?.bike || 0,
          bus: transport?.bus || 0,
          train: transport?.train || 0,
          flight: transport?.flight || 0
        },
        electricity: electricity || 0,
        water: water || 0,
        food: food || 'vegetarian',
        waste: waste || 0,
        recycling: recycling || false,
        totalCo2
      }, { new: true });
      isUpdate = true;
    } else {
      existingLog = await CarbonLog.create({
        userId,
        date,
        transport: {
          car: transport?.car || 0,
          bike: transport?.bike || 0,
          bus: transport?.bus || 0,
          train: transport?.train || 0,
          flight: transport?.flight || 0
        },
        electricity: electricity || 0,
        water: water || 0,
        food: food || 'vegetarian',
        waste: waste || 0,
        recycling: recycling || false,
        totalCo2
      });
    }

    // Gamification & Points system
    let pointsEarned = 0;
    const user = await User.findById(userId);
    const newBadges = [...(user.badges || [])];

    if (!isUpdate) {
      pointsEarned += 30; // base points for logging a new day
      
      // Low emission bonus
      if (totalCo2 < 12.0) {
        pointsEarned += 40; // eco-saver bonus
      }

      // Action-specific point bonuses
      if (transport?.bike > 0 || transport?.bus > 0 || transport?.train > 0) {
        pointsEarned += 25; // transit bonus
      }
      if (food === 'vegan') {
        pointsEarned += 20; // plant power bonus
      }
      if (recycling) {
        pointsEarned += 15; // zero waste incentive
      }

      // Check badge qualifications
      if (transport?.bike > 10 && !newBadges.includes('Carbon Cutter')) {
        newBadges.push('Carbon Cutter');
      }
      if (food === 'vegan' && !newBadges.includes('Plant Advocate')) {
        newBadges.push('Plant Advocate');
      }
      if (recycling && !newBadges.includes('Recycle Champion')) {
        newBadges.push('Recycle Champion');
      }
      if (totalCo2 < 5.0 && !newBadges.includes('Low Footprint Star')) {
        newBadges.push('Low Footprint Star');
      }

      // Update user status
      const currentPoints = (user.points || 0) + pointsEarned;
      let level = 'Beginner';
      if (currentPoints >= 1500) {
        level = 'Climate Champion';
        if (!newBadges.includes('Climate Champion Badge')) {
          newBadges.push('Climate Champion Badge');
        }
      } else if (currentPoints >= 500) {
        level = 'Eco Hero';
        if (!newBadges.includes('Eco Hero Badge')) {
          newBadges.push('Eco Hero Badge');
        }
      }

      await User.findByIdAndUpdate(userId, {
        $inc: { points: pointsEarned },
        $set: { level, badges: newBadges }
      });
    }

    res.json({
      log: existingLog,
      pointsEarned,
      isUpdate
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error saving carbon log.', error: err.message });
  }
};

export const getCarbonHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const logs = await CarbonLog.find({ userId });

    // Sort by date ascending
    logs.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Calculate aggregated metrics
    let totalAllCo2 = 0;
    let categories = { transport: 0, electricity: 0, water: 0, food: 0, waste: 0 };
    
    logs.forEach(log => {
      totalAllCo2 += log.totalCo2;
      
      // Category calculations
      const car = (log.transport?.car || 0) * COEFF.car;
      const bus = (log.transport?.bus || 0) * COEFF.bus;
      const train = (log.transport?.train || 0) * COEFF.train;
      const flight = (log.transport?.flight || 0) * COEFF.flight;
      
      categories.transport += (car + bus + train + flight);
      categories.electricity += (log.electricity || 0) * COEFF.electricity;
      categories.water += (log.water || 0) * COEFF.water;
      categories.food += FOOD_EMISSIONS[log.food] || FOOD_EMISSIONS['vegetarian'];
      
      let mult = log.recycling ? COEFF.waste * (1 - COEFF.recyclingReduction) : COEFF.waste;
      categories.waste += (log.waste || 0) * mult;
    });

    const averageDaily = logs.length > 0 ? (totalAllCo2 / logs.length) : 0;
    
    // Carbon Reduction Score: Compare to global average of ~20kg CO2 per day per capita
    // If average is lower, score is closer to 100.
    const averageTarget = 20.0;
    let reductionScore = 50;
    if (logs.length > 0) {
      reductionScore = Math.round(100 - (averageDaily / averageTarget) * 50);
      reductionScore = Math.max(10, Math.min(100, reductionScore));
    }

    res.json({
      logs,
      summary: {
        totalCo2: parseFloat(totalAllCo2.toFixed(2)),
        averageDailyCo2: parseFloat(averageDaily.toFixed(2)),
        reductionScore,
        categoryBreakdown: {
          transport: parseFloat(categories.transport.toFixed(2)),
          electricity: parseFloat(categories.electricity.toFixed(2)),
          water: parseFloat(categories.water.toFixed(2)),
          food: parseFloat(categories.food.toFixed(2)),
          waste: parseFloat(categories.waste.toFixed(2))
        }
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving carbon history.', error: err.message });
  }
};
