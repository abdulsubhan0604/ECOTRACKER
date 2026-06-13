import { Campaign, User, OffsetLog } from '../db.js';

export const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find();
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving offset campaigns.', error: err.message });
  }
};

export const offsetCarbon = async (req, res) => {
  try {
    const userId = req.userId;
    const { campaignId, treesCount } = req.body;

    if (!campaignId || !treesCount || treesCount <= 0) {
      return res.status(400).json({ message: 'Campaign ID and positive trees count are required.' });
    }

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found.' });
    }

    // 1 tree absorbs approx 22kg of CO2 per year.
    const co2Offset = treesCount * 22; // in kg
    const pointsAwarded = treesCount * 50; // 50 green points per tree!

    // Record Offset Transaction Log
    const offsetLog = await OffsetLog.create({
      userId,
      campaignId,
      treesCount,
      co2Offset,
      pointsAwarded
    });

    // Update campaign
    const updatedCampaign = await Campaign.findByIdAndUpdate(campaignId, {
      $inc: { 
        currentOffset: co2Offset,
        contributorsCount: 1
      }
    }, { new: true });

    // Update user points
    const user = await User.findById(userId);
    const newBadges = [...(user.badges || [])];
    
    if (treesCount >= 5 && !newBadges.includes('Tree Planter')) {
      newBadges.push('Tree Planter');
    }
    if (treesCount >= 20 && !newBadges.includes('Forest Guardian')) {
      newBadges.push('Forest Guardian');
    }

    const currentPoints = (user.points || 0) + pointsAwarded;
    let level = user.level;
    if (currentPoints >= 1500) {
      level = 'Climate Champion';
    } else if (currentPoints >= 500) {
      level = 'Eco Hero';
    }

    await User.findByIdAndUpdate(userId, {
      $inc: { points: pointsAwarded },
      $set: { level, badges: newBadges }
    });

    res.json({
      message: `Successfully planted ${treesCount} tree(s)! Offset ${co2Offset} kg CO2.`,
      pointsAwarded,
      offsetLog,
      campaign: updatedCampaign
    });
  } catch (err) {
    res.status(500).json({ message: 'Error performing offset.', error: err.message });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find();
    // Sort by points descending
    users.sort((a, b) => b.points - a.points);
    
    // Map to public profile data
    const publicUsers = users.slice(0, 10).map((u, index) => ({
      rank: index + 1,
      username: u.username,
      points: u.points,
      level: u.level,
      badgesCount: u.badges ? u.badges.length : 0
    }));

    res.json(publicUsers);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving leaderboard.', error: err.message });
  }
};
