// ============================================
// GAMESTATE.JS - Game State Management
// ============================================

const defaultGameState = {
    gold: 0,
    clickPower: 1,
    goldPerSecond: 0,
    prestigeCurrency: 0,
    prestigeCount: 0,
    startTime: Date.now()
};

const defaultStats = {
    totalGoldEarned: 0,
    totalClicks: 0,
    totalPlayTime: 0,
    upgradesPurchased: 0,
    goldInBank: 0
};

class GameState {
    constructor() {
        this.game = { ...defaultGameState };
        this.stats = { ...defaultStats };
        this.upgrades = []; // Will be populated from upgradeDefinitions
        this.achievements = [];
    }

    reset() {
        this.game = { ...defaultGameState };
        this.stats = { ...defaultStats };
        this.upgrades = upgradeDefinitions.map(def => ({ id: def.id, count: 0 }));
        this.achievements = [];
    }

    addGold(amount) {
        this.game.gold += amount;
        this.stats.totalGoldEarned += amount;
    }

    removeGold(amount) {
        this.game.gold -= amount;
    }

    incrementClicks(clickPower) {
        this.stats.totalClicks++;
    }

    incrementUpgrades() {
        this.stats.upgradesPurchased++;
    }

    getUpgrade(upgradeId) {
        return this.upgrades.find(u => u.id === upgradeId);
    }

    addAchievement(achievementId) {
        if (!this.achievements.includes(achievementId)) {
            this.achievements.push(achievementId);
            return true;
        }
        return false;
    }

    hasAchievement(achievementId) {
        return this.achievements.includes(achievementId);
    }
}

// Create global gameState instance
const gameState = new GameState();
