// ============================================
// CONFIG.JS - Constants and Definitions
// ============================================

const SAVE_KEY = "myClickerGameSave";
const PRESTIGE_THRESHOLD_BASE = 1e12; // 1 Trillion
const PRESTIGE_BONUS_PER_POINT = 0.10; // 10% bonus per prestige point

// Upgrade definitions (data-driven)
const upgradeDefinitions = [
    { id: "pickaxe", name: "Better Pickaxe", type: "click", baseCost: 15, basePower: 1, costMult: 1.5 },
    { id: "miner", name: "Hire Miner", type: "auto", baseCost: 50, basePower: 1, costMult: 1.4 },
    { id: "drill", name: "Power Drill", type: "auto", baseCost: 250, basePower: 5, costMult: 1.4 },
    { id: "factory", name: "Gold Factory", type: "auto", baseCost: 1000, basePower: 25, costMult: 1.5 },
    { id: "alchemy", name: "Alchemy Lab", type: "click", baseCost: 5000, basePower: 50, costMult: 1.6 },
    { id: "temple", name: "Golden Temple", type: "auto", baseCost: 10000, basePower: 100, costMult: 1.5 },
    { id: "dragon", name: "Gold Dragon", type: "auto", baseCost: 50000, basePower: 500, costMult: 1.6 },
    { id: "bank", name: "Gold Bank", type: "auto", baseCost: 250000, basePower: 2500, costMult: 1.5 },
    { id: "ninja", name: "Click Ninja", type: "click", baseCost: 100000, basePower: 1000, costMult: 1.7 }
];

// Achievement definitions (data-driven)
const achievementDefinitions = [
    // Click achievements
    { id: "click_1", name: "First Step", description: "Click 1 time", icon: "", check: (stats) => stats.totalClicks >= 1 },
    { id: "click_100", name: "Century", description: "Click 100 times", icon: "", check: (stats) => stats.totalClicks >= 100 },
    { id: "click_1000", name: "Click Master", description: "Click 1,000 times", icon: "", check: (stats) => stats.totalClicks >= 1000 },
    { id: "click_10000", name: "Finger War", description: "Click 10,000 times", icon: "", check: (stats) => stats.totalClicks >= 10000 },
    
    // Gold achievements
    { id: "gold_1000", name: "Pocket Change", description: "Earn 1,000 total gold", icon: "", check: (stats) => stats.totalGoldEarned >= 1000 },
    { id: "gold_1m", name: "Millionaire", description: "Earn 1 million total gold", icon: "", check: (stats) => stats.totalGoldEarned >= 1e6 },
    { id: "gold_1b", name: "Billionaire", description: "Earn 1 billion total gold", icon: "", check: (stats) => stats.totalGoldEarned >= 1e9 },
    { id: "gold_1t", name: "Trillionaire", description: "Earn 1 trillion total gold", icon: "", check: (stats) => stats.totalGoldEarned >= 1e12 },
    
    // GPS achievements
    { id: "gps_10", name: "Passive Income", description: "Reach 10 gold/sec", icon: "", check: (stats, game) => game.goldPerSecond >= 10 },
    { id: "gps_100", name: "Small Empire", description: "Reach 100 gold/sec", icon: "", check: (stats, game) => game.goldPerSecond >= 100 },
    { id: "gps_1000", name: "Industrialist", description: "Reach 1,000 gold/sec", icon: "", check: (stats, game) => game.goldPerSecond >= 1000 },
    { id: "gps_1m", name: "Money Printer", description: "Reach 1 million gold/sec", icon: "", check: (stats, game) => game.goldPerSecond >= 1e6 },
    
    // Prestige achievements
    { id: "prestige_1", name: "Rebirth", description: "Prestige 1 time", icon: "", check: (stats, game) => game.prestigeCount >= 1 },
    { id: "prestige_10", name: "Reincarnation", description: "Prestige 10 times", icon: "", check: (stats, game) => game.prestigeCount >= 10 },
    { id: "prestige_100", name: "Godlike", description: "Prestige 100 times", icon: "", check: (stats, game) => game.prestigeCount >= 100 }
];
