// ============================================
// STORAGEMANAGER.JS - Save/Load Logic with Security
// ============================================

class StorageManager {
    constructor(gameState) {
        this.gameState = gameState;
        this.lastVerifiedSave = null;
    }

    save(showStatus = false) {
        const saveData = {
            game: this.gameState.game,
            stats: this.gameState.stats,
            upgrades: this.gameState.upgrades,
            achievements: this.gameState.achievements,
            saveTime: Date.now()
        };

        // ===== SECURITY MEASURES =====
        // 1. Sanitize data
        const sanitized = securityManager.sanitizeSave(saveData);

        // 2. Detect anomalies
        if (this.lastVerifiedSave) {
            if (securityManager.detectAnomaly(this.lastVerifiedSave, sanitized)) {
                console.warn("⚠️ Anomaly detected - reverting to last safe save");
                showStatusMessage = "⚠️ Save integrity check failed - using backup";
                // Don't update lastVerifiedSave, keep using the previous one
            }
        }

        // 3. Create signature
        const signature = securityManager.signData(sanitized);

        // 4. Encrypt the data
        const encrypted = securityManager.encryptData(sanitized);

        // 5. Store with signature
        const secureData = {
            data: encrypted,
            signature: signature,
            v: 1 // Version for future compatibility
        };

        localStorage.setItem(SAVE_KEY, JSON.stringify(secureData));
        
        // Keep track of last verified save for anomaly detection
        this.lastVerifiedSave = sanitized;

        if (showStatus) {
            uiManager.showSaveStatus("✓ Saved securely!");
        }
    }

    load() {
        const saveString = localStorage.getItem(SAVE_KEY);
        
        if (!saveString) {
            this.initNewGame();
            return { isNew: true };
        }

        try {
            const secureData = JSON.parse(saveString);

            // ===== SECURITY VERIFICATION =====
            // 1. Check format
            if (!secureData.data || !secureData.signature) {
                console.warn("Invalid save format - starting new game");
                this.initNewGame();
                return { isNew: true, corrupted: true };
            }

            // 2. Verify signature
            let decrypted = securityManager.decryptData(secureData.data);
            
            if (!decrypted) {
                console.warn("Decryption failed - starting new game");
                this.initNewGame();
                return { isNew: true, corrupted: true };
            }

            const expectedSignature = securityManager.signData(decrypted);
            if (expectedSignature !== secureData.signature) {
                console.warn("⚠️ SAVE DATA TAMPERED! This save has been modified.");
                console.warn("Using previous verified backup if available...");
                
                if (this.lastVerifiedSave) {
                    decrypted = this.lastVerifiedSave;
                } else {
                    this.initNewGame();
                    return { isNew: true, corrupted: true };
                }
            }

            // 3. Validate structure
            if (!securityManager.validateSaveStructure(decrypted)) {
                console.warn("Invalid save structure");
                this.initNewGame();
                return { isNew: true, corrupted: true };
            }

            // 4. Restore game state
            this.gameState.game = { ...defaultGameState, ...decrypted.game };
            this.gameState.stats = { ...defaultStats, ...decrypted.stats };
            this.gameState.achievements = decrypted.achievements || [];
            
            // Restore upgrades
            this.gameState.upgrades = upgradeDefinitions.map(def => {
                const saved = decrypted.upgrades.find(u => u.id === def.id);
                return { id: def.id, count: saved ? saved.count : 0 };
            });

            // Store as verified
            this.lastVerifiedSave = decrypted;

            upgradeSystem.recalculateRates();
            
            // Offline earnings
            const now = Date.now();
            const lastSave = decrypted.saveTime || now;
            const secondsOffline = (now - lastSave) / 1000;
            
            const offlineResult = this._handleOfflineEarnings(secondsOffline);

            return { isNew: false, offlineGold: offlineResult };
        } catch (e) {
            console.error("Save corrupted:", e);
            this.initNewGame();
            return { isNew: true, corrupted: true };
        }
    }

    _handleOfflineEarnings(secondsOffline) {
        if (secondsOffline > 10 && this.gameState.game.goldPerSecond > 0) {
            const offlineGold = Math.floor(secondsOffline * this.gameState.game.goldPerSecond);
            if (offlineGold > 0) {
                this.gameState.addGold(offlineGold);
                return offlineGold;
            }
        }
        return 0;
    }

    initNewGame() {
        this.gameState.reset();
        this.gameState.upgrades = upgradeDefinitions.map(def => ({ id: def.id, count: 0 }));
        upgradeSystem.recalculateRates();
    }

    reset() {
        if (confirm("Reset ALL progress? This cannot be undone!")) {
            localStorage.removeItem(SAVE_KEY);
            location.reload();
        }
    }
}

const storageManager = new StorageManager(gameState);
