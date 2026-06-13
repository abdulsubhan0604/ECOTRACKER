import { CarbonLog, Report } from '../db.js';

// Predefined AI conversational replies based on user keywords
const CHATBOT_RESPONSES = [
  {
    keywords: ['hello', 'hi', 'hey', 'start'],
    response: "Hello! I am your **EcoTrack AI Sustainability Assistant**. I can help you understand your carbon footprint, suggest ways to reduce emissions, guide you on how to offset carbon, or answer questions about green living. What are you looking to improve today?"
  },
  {
    keywords: ['car', 'driving', 'vehicle', 'gasoline', 'diesel', 'transport'],
    response: "Transportation is often the largest single source of personal carbon emissions! To cut down:\n\n1. **Active Travel**: Walk or cycle for trips under 3km.\n2. **Public Transit**: A bus commute produces ~72% less CO₂ per km than a single-occupancy car, and trains are even cleaner.\n3. **Eco-Driving**: Maintain proper tire pressure (improves fuel efficiency by up to 3%) and avoid rapid acceleration.\n4. **Electric Vehicles**: Switching to an EV can reduce life-cycle emissions by 50-70% depending on your electricity grid."
  },
  {
    keywords: ['flight', 'fly', 'plane', 'aviation'],
    response: "Flying has a massive immediate climate impact. A single long-haul flight can produce more CO₂ than some people emit in an entire year! Ways to minimize:\n\n- **Fly less**: Use video conferencing when possible.\n- **Direct Flights**: Takeoffs and landings consume the most fuel. Direct flights are more carbon-efficient than multi-stop ones.\n- **Economy Class**: First and Business class seats carry a much higher carbon share (up to 4x) because they occupy more space.\n- **Offset**: Plant trees or invest in sustainable aviation fuel (SAF) offsets when you must fly."
  },
  {
    keywords: ['diet', 'food', 'meat', 'beef', 'vegan', 'vegetarian'],
    response: "Food habits have a surprising impact on carbon footprints. Cattle farming is highly resource-intensive and generates methane.\n\n- **Red Meat Reduction**: Swapping beef for chicken or pork reduces diet emissions by half. Swapping beef for lentils reduces it by over **90%**!\n- **Plant-Based Days**: Joining challenges like 'Meatless Monday' saves around 3.5kg of CO₂ per meal.\n- **Zero Food Waste**: Globally, 30% of food is wasted. Buying only what you need and composting food scraps prevents methane release in landfills."
  },
  {
    keywords: ['electricity', 'energy', 'power', 'solar', 'heating', 'cooling'],
    response: "Home energy emissions come primarily from heating, cooling, and grid electricity supply. Try these actions:\n\n1. **Unplug Standby**: 'Vampire loads' (appliances plugged in but not active) account for 5-10% of home electricity use.\n2. **Smart Thermostat**: Adjusting your temperature settings by just 1.5°C lower in winter or higher in summer saves ~300kg of CO₂ annually.\n3. **LED Lighting**: LEDs use 75-80% less energy than incandescent bulbs and last 25 times longer.\n4. **Clean Energy**: If available, enroll in a green electricity tariff or install solar panels on your roof."
  },
  {
    keywords: ['waste', 'recycle', 'recycling', 'plastic', 'trash', 'compost'],
    response: "A zero-waste lifestyle direct-reduces emissions from manufacturing and disposal. Guidelines:\n\n- **Recycle properly**: Wash food containers before recycling. Contaminated cardboard or plastic usually ends up in landfills.\n- **Compost**: Organic waste in landfill decomposes anaerobically, creating methane. Composting creates carbon-rich soil instead.\n- **Refuse Single-Use**: Avoid plastic bottles and bags. It takes energy to manufacture, transport, and melt them down."
  },
  {
    keywords: ['offset', 'trees', 'neutral', 'plant'],
    response: "Carbon offsetting helps balance out unavoidable emissions, but should be done **after** you have reduced your footprint as much as possible.\n\n- **How it works**: By planting trees, restoring wetlands, or building renewable energy, we draw down CO₂ from the atmosphere.\n- **Tree Absorption**: A young tree absorbs around 5kg of CO₂/year, but a mature tree can absorb over **22kg of CO₂/year**.\n- Check out our **Offset Center** in the sidebar to contribute directly to verified environmental campaigns!"
  }
];

const DEFAULT_CHAT_RESPONSE = "That's an interesting question! To live more sustainably, focus on reducing your transportation fuel and electricity usage, adopting a more plant-rich diet, and recycling. Tell me more about your daily routine (e.g., commute, food preferences) and I'll give you custom tips!";

export const chatAssistant = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    const lowerMessage = message.toLowerCase();
    let reply = "";

    // Search keywords
    for (let r of CHATBOT_RESPONSES) {
      if (r.keywords.some(kw => lowerMessage.includes(kw))) {
        reply = r.response;
        break;
      }
    }

    if (!reply) {
      reply = DEFAULT_CHAT_RESPONSE;
    }

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: 'Error from AI Assistant.', error: err.message });
  }
};

export const getRoadmap = async (req, res) => {
  try {
    const userId = req.userId;
    const logs = await CarbonLog.find({ userId });

    let averages = { transport: 0, electricity: 0, food: 0, waste: 0 };
    let totalLogs = logs.length;

    if (totalLogs > 0) {
      logs.forEach(log => {
        const trans = ((log.transport?.car || 0) * 0.18) + ((log.transport?.bus || 0) * 0.05) + ((log.transport?.train || 0) * 0.03) + ((log.transport?.flight || 0) * 90.0);
        const elec = (log.electricity || 0) * 0.45;
        const foodVal = log.food === 'non-veg' ? 6.0 : (log.food === 'vegetarian' ? 2.5 : 1.5);
        const wasteVal = (log.waste || 0) * (log.recycling ? 0.48 : 0.8);

        averages.transport += trans;
        averages.electricity += elec;
        averages.food += foodVal;
        averages.waste += wasteVal;
      });

      averages.transport = averages.transport / totalLogs;
      averages.electricity = averages.electricity / totalLogs;
      averages.food = averages.food / totalLogs;
      averages.waste = averages.waste / totalLogs;
    } else {
      // Default baseline averages
      averages = { transport: 8.0, electricity: 5.0, food: 3.5, waste: 2.0 };
    }

    const roadmap = [];

    // Step 1: Transport
    if (averages.transport > 5.0) {
      roadmap.push({
        step: 1,
        title: "Transition to Hybrid/Public Commutes",
        description: "Swap 2 days of driving with public transit or cycling.",
        impact: "Est. Savings: ~1,200 kg CO2 / year",
        difficulty: "Medium"
      });
    } else {
      roadmap.push({
        step: 1,
        title: "Maintain Low Transit Emissions",
        description: "Incorporate regular walking/cycling and keep tire pressures optimal.",
        impact: "Est. Savings: ~200 kg CO2 / year",
        difficulty: "Easy"
      });
    }

    // Step 2: Food
    if (averages.food > 3.0) {
      roadmap.push({
        step: 2,
        title: "Introduce Green Food Days",
        description: "Adopt a plant-based diet 3 days a week (no beef/pork).",
        impact: "Est. Savings: ~550 kg CO2 / year",
        difficulty: "Easy"
      });
    } else {
      roadmap.push({
        step: 2,
        title: "Reduce Culinary Waste",
        description: "Maintain vegetarian/vegan lifestyle and prioritize local, seasonal ingredients.",
        impact: "Est. Savings: ~150 kg CO2 / year",
        difficulty: "Easy"
      });
    }

    // Step 3: Electricity
    if (averages.electricity > 3.0) {
      roadmap.push({
        step: 3,
        title: "Energy Efficiency Audit",
        description: "Switch to 100% LED lighting and unplug vampire electronics when idle.",
        impact: "Est. Savings: ~400 kg CO2 / year",
        difficulty: "Easy"
      });
    } else {
      roadmap.push({
        step: 3,
        title: "Renewable Integration",
        description: "Install solar panels or request a 100% green energy tariff from your grid operator.",
        impact: "Est. Savings: ~1,800 kg CO2 / year",
        difficulty: "Hard"
      });
    }

    // Step 4: Waste
    roadmap.push({
      step: 4,
      title: "Establish Composting and Recycling Systems",
      description: "Separate all kitchen compostable waste and ensure clean paper/plastic recycling.",
      impact: "Est. Savings: ~250 kg CO2 / year",
      difficulty: "Medium"
    });

    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ message: 'Error generating roadmap.', error: err.message });
  }
};

export const getPredictions = async (req, res) => {
  try {
    const userId = req.userId;
    const logs = await CarbonLog.find({ userId });

    logs.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Simple projection
    // If user has logs, find trend. Otherwise mock a projection.
    const labels = ["Month 1", "Month 2", "Month 3", "Month 4", "Month 5", "Month 6"];
    let currentAverage = 18.5; // kg/day default

    if (logs.length > 0) {
      const sum = logs.reduce((acc, log) => acc + log.totalCo2, 0);
      currentAverage = sum / logs.length;
    }

    // Predict 3 cases: Business as Usual, Steady Reduction, Accelerated Offsets
    const predictions = labels.map((label, idx) => {
      const reductionFactor = 1 - (idx * 0.05); // 5% reduction per month
      const acceleratedFactor = 1 - (idx * 0.10); // 10% reduction/offsets per month

      return {
        month: label,
        businessAsUsual: parseFloat(currentAverage.toFixed(1)),
        steadyReduction: parseFloat((currentAverage * reductionFactor).toFixed(1)),
        acceleratedReduction: parseFloat((currentAverage * acceleratedFactor).toFixed(1))
      };
    });

    res.json(predictions);
  } catch (err) {
    res.status(500).json({ message: 'Error calculating predictions.', error: err.message });
  }
};

export const getWeeklyReport = async (req, res) => {
  try {
    const userId = req.userId;
    const logs = await CarbonLog.find({ userId });
    
    // Filter last 7 logs
    const lastLogs = logs.slice(-7);
    const logCount = lastLogs.length;

    if (logCount === 0) {
      return res.json({
        report: "## Weekly AI Report\n\nYou haven't logged any footprint data this week. Please use the **Carbon Calculator** to start tracking!"
      });
    }

    const totalCo2 = lastLogs.reduce((sum, log) => sum + log.totalCo2, 0);
    const averageCo2 = totalCo2 / logCount;

    let foodCounts = { vegan: 0, vegetarian: 0, 'non-veg': 0 };
    let totalCarKm = 0;
    let totalTransitKm = 0;

    lastLogs.forEach(log => {
      foodCounts[log.food] = (foodCounts[log.food] || 0) + 1;
      totalCarKm += (log.transport?.car || 0);
      totalTransitKm += (log.transport?.bus || 0) + (log.transport?.train || 0);
    });

    let primaryDiet = Object.keys(foodCounts).reduce((a, b) => foodCounts[a] > foodCounts[b] ? a : b);

    // Build AI narrative text
    let report = `## Weekly AI Sustainability Report 🌿\n\n`;
    report += `Over the last **${logCount} days**, you logged a total of **${totalCo2.toFixed(1)} kg CO₂**, averaging **${averageCo2.toFixed(1)} kg CO₂ per day**.\n\n`;

    report += `### Key Findings:\n`;
    if (totalCarKm > 50) {
      report += `- **Transit Impact**: You drove a total of **${totalCarKm} km**. This contributed significantly to your transit footprint. Try replacing shorter trips with biking or bus transit next week.\n`;
    } else if (totalTransitKm > 50) {
      report += `- **Transit Impact**: Fantastic work! You traveled **${totalTransitKm} km** via bus/train, saving approximately **${(totalTransitKm * 0.13).toFixed(1)} kg CO₂** compared to driving a conventional vehicle.\n`;
    } else {
      report += `- **Transit Impact**: Your transit emissions are exceptionally low this week! Keep up the walking and cycling.\n`;
    }

    if (primaryDiet === 'non-veg') {
      report += `- **Dietary Patterns**: Animal product emissions represent a large portion of your profile. Swapping beef for vegetarian options just twice a week could reduce your food footprint by **25%**.\n`;
    } else {
      report += `- **Dietary Patterns**: You followed a primarily **${primaryDiet}** diet. Excellent choice! Plant-based meals are one of the most effective personal actions against deforestation and greenhouse gas release.\n`;
    }

    report += `\n### Personalized Recommendations:\n`;
    report += `1. **Lower Your Standby Load**: You can save up to **5% of your electricity** by turning off home computer networks and power strips overnight.\n`;
    report += `2. **Offset Action**: To make your week 100% carbon-neutral, you need to plant approximately **${Math.ceil(totalCo2 / 1.83)} trees** (absorbing CO₂ over this month).\n`;

    // Save report in database
    const savedReport = await Report.create({
      userId,
      date: new Date().toISOString().split('T')[0],
      content: report
    });

    res.json({ report, savedReport });
  } catch (err) {
    res.status(500).json({ message: 'Error generating weekly report.', error: err.message });
  }
};
