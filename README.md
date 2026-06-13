# EcoTrack AI - Carbon Footprint Awareness Platform

> "Measure Today, Improve Tomorrow, Save the Planet."

EcoTrack AI is a full-stack web application designed to help individuals calculate, track, and offset their carbon footprint. By integrating personalized insights, AI-powered recommendations, gamification (points, badges, challenges), and community features, it drives user action toward a more sustainable lifestyle.

---

## Key Features

1. **Daily Carbon Calculator**:
   - Multi-step interactive wizard tracking Transit, utilities (electricity, water), diet (vegan, vegetarian, non-veg), and solid waste.
   - Instantly estimates carbon emissions live as fields change.
   - Dual-mode point incentive reward engine.

2. **Real-time Analytics Dashboard**:
   - Powered by Recharts for clean, responsive, interactive data visualization.
   - Includes weekly emission area charts, pie breakdowns, carbon reduction score calculations, and recent logged history.

3. **AI Sustainability Hub**:
   - **AI Chatbot**: Floating assistant answering questions on recycling, transport, and diet.
   - **Weekly Report**: Automated weekly summary auditing progress and recommending updates.
   - **Roadmap**: Step-by-step 4-tier reduction timeline.
   - **Predictions**: 6-month forecast projecting three separate reduction scenarios.

4. **Gamification & Community**:
   - **Green Points**: Earned by recording low emission logs, completing challenges, and planting trees.
   - **Leaderboard**: Compete with other users globally.
   - **Challenges**: Interactive weekly community assignments.
   - **Badges**: 10+ unlockable custom milestone badges.

5. **Offset Center**:
   - **Tree Plantation Calculator**: Scientific projection of tree carbon absorption (1 mature tree = ~22kg CO₂/year).
   - **Campaign Contributions**: Fund verified environmental projects like the Trillion Trees Initiative or Sahara Solar.
   - **Neutrality Tracker**: Circular progress gauge showing log-to-offset balance percentage.

---

## Technical Stack

* **Frontend**: React.js, Tailwind CSS, Recharts, Lucide React, Vite.
* **Backend**: Node.js, Express.js, JWT Authentication.
* **Database**: Dual-mode storage engine. Automatically connects to MongoDB if `MONGO_URI` is present in `.env`, otherwise falls back to a workspace JSON database (`backend/data/db.json`) enabling zero-config local runs.

---

## Installation & Running

### Using Global Node/NPM (Standard)

1. Clone or copy the project into a folder.
2. In the root directory, run:
   ```bash
   npm run install-all
   ```
3. Run the development environment:
   ```bash
   npm run dev
   ```
4. Open the frontend in your browser: `http://localhost:3000`

### Using the Portable Node/NPM Toolchain

If Node/NPM is not installed globally on your machine, we have set up a portable node distribution in `C:\Users\admin\.gemini\antigravity\scratch\node-portable`. You can run commands using:

1. **Install Dependencies**:
   ```powershell
   & "C:\Users\admin\.gemini\antigravity\scratch\node-portable\node-v20.12.2-win-x64\npm.cmd" run install-all
   ```
2. **Run Dev Servers**:
   ```powershell
   & "C:\Users\admin\.gemini\antigravity\scratch\node-portable\node-v20.12.2-win-x64\npm.cmd" run dev
   ```
