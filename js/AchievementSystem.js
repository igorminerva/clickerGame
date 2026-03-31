// ============================================
// ACHIEVEMENTSYSTEM.JS - Achievement Logic
// ============================================

class AchievementSystem {
    constructor(gameState) {
        this.gameState = gameState;
    }

    check() {
        let newUnlock = false;
        const unlockedIds = [];
        
        achievementDefinitions.forEach(ach => {
            if (!this.gameState.hasAchievement(ach.id)) {
                if (ach.check(this.gameState.stats, this.gameState.game)) {
                    const added = this.gameState.addAchievement(ach.id);
                    if (added) {
                        unlockedIds.push(ach.id);
                        newUnlock = true;
                    }
                }
            }
        });
        
        return { newUnlock, unlockedIds };
    }

    getAchievementById(id) {
        return achievementDefinitions.find(ach => ach.id === id);
    }

    getUnlockedCount() {
        return this.gameState.achievements.length;
    }

    getTotalCount() {
        return achievementDefinitions.length;
    }

    isUnlocked(id) {
        return this.gameState.hasAchievement(id);
    }
}

const achievementSystem = new AchievementSystem(gameState);
