// ============================================
// UPGRADESYSTEM.JS - Upgrade Logic
// ============================================

class UpgradeSystem {
    constructor(gameState) {
        this.gameState = gameState;
    }

    getUpgradeCost(upgradeDef) {
        const upgrade = this.gameState.getUpgrade(upgradeDef.id);
        return Math.floor(upgradeDef.baseCost * Math.pow(upgradeDef.costMult, upgrade.count));
    }

    canBuyUpgrade(upgradeDef) {
        const cost = this.getUpgradeCost(upgradeDef);
        return this.gameState.game.gold >= cost;
    }

    buyUpgrade(upgradeId) {
        const upgradeDef = upgradeDefinitions.find(d => d.id === upgradeId);
        if (!upgradeDef) return false;

        const cost = this.getUpgradeCost(upgradeDef);

        if (this.gameState.game.gold >= cost) {
            this.gameState.removeGold(cost);
            const upgrade = this.gameState.getUpgrade(upgradeId);
            upgrade.count++;
            this.gameState.incrementUpgrades();
            
            this.recalculateRates();
            return true;
        }
        return false;
    }

    recalculateRates() {
        let gps = 0;
        let gpc = 1;

        this.gameState.upgrades.forEach(u => {
            const def = upgradeDefinitions.find(d => d.id === u.id);
            if (def.type === "auto") {
                gps += def.basePower * u.count;
            } else if (def.type === "click") {
                gpc += def.basePower * u.count;
            }
        });

        // Apply prestige bonus
        const multiplier = prestigeSystem.getMultiplier();
        
        this.gameState.game.goldPerSecond = Math.floor(gps * multiplier);
        this.gameState.game.clickPower = Math.floor(gpc * multiplier);
    }
}

const upgradeSystem = new UpgradeSystem(gameState);
