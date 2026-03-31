// ============================================
// PRESTIGESYSTEM.JS - Prestige Logic
// ============================================

class PrestigeSystem {
    constructor(gameState) {
        this.gameState = gameState;
    }

    getThreshold() {
        return PRESTIGE_THRESHOLD_BASE * Math.pow(10, this.gameState.game.prestigeCount);
    }

    getMultiplier() {
        return 1 + (this.gameState.game.prestigeCurrency * PRESTIGE_BONUS_PER_POINT);
    }

    canPrestige() {
        return this.gameState.game.gold >= this.getThreshold();
    }

    prestige() {
        if (!this.canPrestige()) return false;

        // Calculate prestige points earned
        const pointsEarned = 1 + Math.floor(Math.log10(this.gameState.game.gold / PRESTIGE_THRESHOLD_BASE));
        
        // Update prestige stats
        this.gameState.game.prestigeCurrency += pointsEarned;
        this.gameState.game.prestigeCount++;
        
        // Reset game but keep prestige
        this.gameState.game.gold = 0;
        this.gameState.game.clickPower = 1;
        this.gameState.game.goldPerSecond = 0;
        
        // Reset upgrades
        this.gameState.upgrades = upgradeDefinitions.map(def => ({ id: def.id, count: 0 }));
        
        // Recalculate
        upgradeSystem.recalculateRates();

        return {
            pointsEarned,
            newBonus: this.gameState.game.prestigeCurrency * PRESTIGE_BONUS_PER_POINT * 100
        };
    }
}

const prestigeSystem = new PrestigeSystem(gameState);
