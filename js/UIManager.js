// ============================================
// UIMANAGER.JS - UI and DOM Management
// ============================================

class UIManager {
    constructor(gameState) {
        this.gameState = gameState;
    }

    initEventListeners() {
        const clickBtn = document.getElementById("click-btn");
        if (clickBtn) {
            clickBtn.addEventListener("click", () => this.handleClick());
        }

        const prestigeBtn = document.getElementById("prestige-btn");
        if (prestigeBtn) {
            prestigeBtn.addEventListener("click", () => this.handlePrestige());
        }

        const saveBtn = document.querySelector('.save-controls button:nth-child(1)');
        const loadBtn = document.querySelector('.save-controls button:nth-child(2)');
        const resetBtn = document.querySelector('.save-controls button:nth-child(3)');

        if (saveBtn) saveBtn.addEventListener("click", () => storageManager.save(true));
        if (loadBtn) loadBtn.addEventListener("click", () => this.loadAndRefresh());
        if (resetBtn) resetBtn.addEventListener("click", () => storageManager.reset());
    }

    handleClick() {
        const earned = this.gameState.game.clickPower;
        this.gameState.addGold(earned);
        this.gameState.incrementClicks(earned);
        this.updateUI();
        
        const result = achievementSystem.check();
        if (result.newUnlock) {
            result.unlockedIds.forEach(id => {
                const ach = achievementSystem.getAchievementById(id);
                this.showAchievementNotification(ach);
            });
            this.renderAchievements();
            storageManager.save(true);
        }
    }

    handlePrestige() {
        if (!prestigeSystem.canPrestige()) return;
        
        if (!confirm(`Are you sure you want to prestige?\n\nYou will lose all gold and upgrades,\nbut gain +${PRESTIGE_BONUS_PER_POINT * 100}% permanent gold bonus per point!`)) {
            return;
        }

        const result = prestigeSystem.prestige();
        this.updateUI();
        this.renderShop();
        
        alert(`You prestiged and gained ${result.pointsEarned} prestige point(s)!\nNew bonus: +${result.newBonus.toFixed(0)}% gold`);
        
        storageManager.save(true);
    }

    loadAndRefresh() {
        const result = storageManager.load();
        
        if (result.corrupted) {
            this.showSaveStatus("Save file corrupted!");
        } else if (result.isNew) {
            this.showSaveStatus("New game started!");
        } else {
            if (result.offlineGold > 0) {
                alert(`Welcome back! You earned ${result.offlineGold.toLocaleString()} gold while away.`);
            }
            this.showSaveStatus("Game loaded!");
        }
        
        this.updateUI();
        this.renderShop();
        this.renderAchievements();
    }

    // Tab switching functionality
    switchTab(tabName) {
        // Hide all tabs
        const tabs = document.querySelectorAll('.tab-content');
        tabs.forEach(tab => tab.classList.remove('active'));

        // Remove active from all buttons
        const buttons = document.querySelectorAll('.tab-btn');
        buttons.forEach(btn => {
            btn.classList.remove('active');
            // Mark the correct button as active
            if (btn.textContent.toLowerCase().includes(tabName.substring(0, 3))) {
                btn.classList.add('active');
            }
        });

        // Show selected tab
        const selectedTab = document.getElementById(`${tabName}-tab`);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }

        // Update stats if switching to stats tab
        if (tabName === 'stats') {
            this.updateStats();
        }
    }

    // Update statistics display
    updateStats() {
        // Calculate various stats
        const totalGold = this.gameState.stats.totalGoldEarned;
        const goldSpent = totalGold - this.gameState.game.gold;
        const playTimeSeconds = this.gameState.stats.totalPlayTime;
        const playTimeFormatted = this.formatPlayTime(playTimeSeconds);
        const achievementPercent = achievementSystem.getUnlockedCount();
        const achievementTotal = achievementSystem.getTotalCount();

        // Update stat cards
        const statElements = {
            'stat-total-clicks': this.gameState.stats.totalClicks.toLocaleString(),
            'stat-total-gold': totalGold.toLocaleString(),
            'stat-gold-spent': goldSpent.toLocaleString(),
            'stat-playtime': playTimeFormatted,
            'stat-upgrades': this.gameState.stats.upgradesPurchased.toLocaleString(),
            'stat-prestige-count': this.gameState.game.prestigeCount.toLocaleString(),
            'stat-achievements': `${achievementPercent}/${achievementTotal}`,
            'stat-gps': this.gameState.game.goldPerSecond.toLocaleString()
        };

        Object.entries(statElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }

    // Format play time from seconds
    formatPlayTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        } else if (minutes > 0) {
            return `${minutes}m ${secs}s`;
        } else {
            return `${secs}s`;
        }
    }

    updateUI() {
        const multiplier = prestigeSystem.getMultiplier();
        
        // Score
        const goldDisplay = document.getElementById("gold-display");
        const gpsDisplay = document.getElementById("gps-display");
        const gpcDisplay = document.getElementById("gpc-display");
        
        if (goldDisplay) goldDisplay.textContent = Math.floor(this.gameState.game.gold).toLocaleString();
        if (gpsDisplay) gpsDisplay.textContent = this.gameState.game.goldPerSecond.toLocaleString();
        if (gpcDisplay) gpcDisplay.textContent = this.gameState.game.clickPower.toLocaleString();
        
        // Prestige
        const prestigeDisplay = document.getElementById("prestige-display");
        const multiplierDisplay = document.getElementById("multiplier-display");
        
        if (prestigeDisplay) prestigeDisplay.textContent = `Prestige: ${this.gameState.game.prestigeCurrency}`;
        if (multiplierDisplay) multiplierDisplay.textContent = `+${(multiplier - 1) * 100}% Gold`;
        
        // Prestige bar
        const threshold = prestigeSystem.getThreshold();
        const progress = Math.min(100, (this.gameState.game.gold / threshold) * 100);
        const progressPercent = this.gameState.game.gold >= threshold ? "100" : progress.toFixed(2);
        
        // Update mini prestige bar in header
        const progressBarMini = document.getElementById("prestige-progress-bar-mini");
        const progressTextMini = document.getElementById("prestige-progress-text-mini");
        
        if (progressBarMini) progressBarMini.style.width = `${progressPercent}%`;
        if (progressTextMini) {
            const goldStr = Math.floor(this.gameState.game.gold) > 1e12 ? 
                `${(Math.floor(this.gameState.game.gold) / 1e12).toFixed(1)}T` :
                (Math.floor(this.gameState.game.gold) > 1e9 ? 
                    `${(Math.floor(this.gameState.game.gold) / 1e9).toFixed(1)}B` :
                    Math.floor(this.gameState.game.gold).toLocaleString());
            progressTextMini.textContent = `${goldStr} / 1T`;
        }
        
        // Update old prestige bar (for backwards compatibility)
        const progressBar = document.getElementById("prestige-progress-bar");
        const progressText = document.getElementById("prestige-progress-text");
        
        if (progressBar) progressBar.style.width = `${progressPercent}%`;
        if (progressText) progressText.textContent = `${Math.floor(this.gameState.game.gold).toLocaleString()} / ${threshold.toLocaleString()}`;
        
        // Prestige button
        const prestigeBtn = document.getElementById("prestige-btn");
        const prestigeBtnMini = document.querySelector(".prestige-btn-mini");
        
        if (prestigeBtn) {
            if (prestigeSystem.canPrestige()) {
                prestigeBtn.classList.add("available");
                prestigeBtn.textContent = `PRESTIGE! (+${PRESTIGE_BONUS_PER_POINT * 100}% bonus)`;
            } else {
                prestigeBtn.classList.remove("available");
                prestigeBtn.textContent = `Need ${threshold.toLocaleString()} gold to prestige`;
            }
        }
        
        if (prestigeBtnMini) {
            if (prestigeSystem.canPrestige()) {
                prestigeBtnMini.classList.add("available");
            } else {
                prestigeBtnMini.classList.remove("available");
            }
        }
        
        // Shop buttons
        upgradeDefinitions.forEach(def => {
            const cost = upgradeSystem.getUpgradeCost(def);
            const btn = document.getElementById(`btn-${def.id}`);
            const countSpan = document.getElementById(`count-${def.id}`);
            const upgrade = this.gameState.getUpgrade(def.id);
            
            if (btn) {
                btn.textContent = `Buy: ${cost.toLocaleString()}`;
                btn.disabled = this.gameState.game.gold < cost;
            }
            if (countSpan) {
                countSpan.textContent = upgrade.count;
            }
        });

        // Update stats display
        this.updateStats();
    }

    renderShop() {
        const container = document.getElementById("shop-container");
        if (!container) return;
        
        container.innerHTML = "";

        upgradeDefinitions.forEach(def => {
            const cost = upgradeSystem.getUpgradeCost(def);
            const upgrade = this.gameState.getUpgrade(def.id);
            
            const card = document.createElement("div");
            card.className = "upgrade-card";
            card.innerHTML = `
                <div class="upgrade-info">
                    <h4>${def.name}</h4>
                    <p>+${def.basePower} ${def.type === "click" ? "/click" : "/sec"}</p>
                </div>
                <div class="upgrade-buy">
                    <button id="btn-${def.id}" onclick="uiManager.buyUpgradeBtnClick('${def.id}')">
                        Buy: ${cost.toLocaleString()}
                    </button>
                    <div class="owned">Owned: <span id="count-${def.id}">${upgrade.count}</span></div>
                </div>
            `;
            
            container.appendChild(card);
        });
    }

    buyUpgradeBtnClick(upgradeId) {
        if (upgradeSystem.buyUpgrade(upgradeId)) {
            this.updateUI();
            storageManager.save(true);
            
            const result = achievementSystem.check();
            if (result.newUnlock) {
                result.unlockedIds.forEach(id => {
                    const ach = achievementSystem.getAchievementById(id);
                    this.showAchievementNotification(ach);
                });
                this.renderAchievements();
                storageManager.save(true);
            }
        }
    }

    renderAchievements() {
        const container = document.getElementById("achievements-container");
        if (!container) return;
        
        container.innerHTML = "";
        
        const unlockedCount = achievementSystem.getUnlockedCount();
        const totalCount = achievementSystem.getTotalCount();
        
        const countDisplay = document.getElementById("achievement-count");
        if (countDisplay) countDisplay.textContent = `${unlockedCount}/${totalCount}`;
        
        achievementDefinitions.forEach(ach => {
            const isUnlocked = achievementSystem.isUnlocked(ach.id);
            
            const card = document.createElement("div");
            card.className = `achievement-card ${isUnlocked ? 'unlocked' : ''}`;
            card.innerHTML = `
                <span class="achievement-icon">${ach.icon}</span>
                <div class="achievement-info">
                    <h4>${ach.name}</h4>
                    <p>${ach.description}</p>
                </div>
            `;
            
            container.appendChild(card);
        });
    }

    showAchievementNotification(ach) {
        const notif = document.createElement("div");
        notif.className = "achievement-notification";
        notif.innerHTML = `
            <span class="icon">${ach.icon}</span>
            <span class="text"><strong>Achievement Unlocked!</strong><br>${ach.name}</span>
        `;
        document.body.appendChild(notif);
        
        setTimeout(() => notif.remove(), 3000);
    }

    showSaveStatus(message) {
        const statusEl = document.getElementById("save-status");
        if (!statusEl) return;
        
        statusEl.textContent = message;
        statusEl.style.color = "#27ae60";
        setTimeout(() => {
            statusEl.textContent = "";
        }, 2000);
    }
}

const uiManager = new UIManager(gameState);
