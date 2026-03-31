// ============================================
// SECURITYMANAGER.JS - Save Data Protection
// ============================================

class SecurityManager {
    constructor() {
        // Secret key for signing (in production, this should be more random)
        // For extra security, users could have a unique key per browser
        this.SECRET_KEY = this._generateKey();
    }

    // Generate a unique key based on browser/device
    _generateKey() {
        const userAgent = navigator.userAgent;
        const language = navigator.language;
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        
        const combined = `${userAgent}|${language}|${timezone}`;
        // Simple hash function (not cryptographically secure, but good enough for deterrent)
        return this._simpleHash(combined);
    }

    // Simple hash function for signing
    _simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash).toString(16);
    }

    // Create a signature for the save data
    signData(data) {
        const json = JSON.stringify(data);
        const signature = this._simpleHash(json + this.SECRET_KEY);
        return signature;
    }

    // Verify that save data hasn't been tampered with
    verifySave(saveData) {
        if (!saveData || !saveData.data || !saveData.signature) {
            return false;
        }

        const expectedSignature = this.signData(saveData.data);
        return expectedSignature === saveData.signature;
    }

    // Encrypt save data (basic XOR encryption - sufficient for casual protection)
    encryptData(data) {
        const json = JSON.stringify(data);
        let encrypted = '';
        
        for (let i = 0; i < json.length; i++) {
            const char = json.charCodeAt(i);
            const keyChar = this.SECRET_KEY.charCodeAt(i % this.SECRET_KEY.length);
            encrypted += String.fromCharCode(char ^ keyChar);
        }
        
        return btoa(encrypted); // Base64 encode
    }

    // Decrypt save data
    decryptData(encrypted) {
        try {
            const decoded = atob(encrypted); // Base64 decode
            let decrypted = '';
            
            for (let i = 0; i < decoded.length; i++) {
                const char = decoded.charCodeAt(i);
                const keyChar = this.SECRET_KEY.charCodeAt(i % this.SECRET_KEY.length);
                decrypted += String.fromCharCode(char ^ keyChar);
            }
            
            return JSON.parse(decrypted);
        } catch (e) {
            console.error("Decryption failed:", e);
            return null;
        }
    }

    // Validate save structure
    validateSaveStructure(data) {
        if (!data.game || !data.stats || !Array.isArray(data.upgrades) || !Array.isArray(data.achievements)) {
            return false;
        }

        // Validate game object
        if (typeof data.game.gold !== 'number' || data.game.gold < 0) {
            return false;
        }
        if (typeof data.game.clickPower !== 'number' || data.game.clickPower < 1) {
            return false;
        }
        if (typeof data.game.goldPerSecond !== 'number' || data.game.goldPerSecond < 0) {
            return false;
        }

        // Validate upgrades
        for (let upgrade of data.upgrades) {
            if (typeof upgrade.count !== 'number' || upgrade.count < 0) {
                return false;
            }
        }

        // Validate stats
        if (typeof data.stats.totalGoldEarned !== 'number' || data.stats.totalGoldEarned < 0) {
            return false;
        }

        return true;
    }

    // Sanitize save data to prevent injection
    sanitizeSave(data) {
        const sanitized = {
            game: {
                gold: Math.max(0, Math.floor(data.game.gold)),
                clickPower: Math.max(1, Math.floor(data.game.clickPower)),
                goldPerSecond: Math.max(0, Math.floor(data.game.goldPerSecond)),
                prestigeCurrency: Math.max(0, Math.floor(data.game.prestigeCurrency)),
                prestigeCount: Math.max(0, Math.floor(data.game.prestigeCount)),
                startTime: data.game.startTime || Date.now()
            },
            stats: {
                totalGoldEarned: Math.max(0, Math.floor(data.stats.totalGoldEarned)),
                totalClicks: Math.max(0, Math.floor(data.stats.totalClicks || 0)),
                totalPlayTime: Math.max(0, Math.floor(data.stats.totalPlayTime || 0)),
                upgradesPurchased: Math.max(0, Math.floor(data.stats.upgradesPurchased || 0)),
                goldInBank: Math.max(0, Math.floor(data.stats.goldInBank || 0))
            },
            upgrades: data.upgrades.map(u => ({
                id: String(u.id).substring(0, 50), // Limit ID length
                count: Math.max(0, Math.floor(u.count))
            })),
            achievements: Array.isArray(data.achievements) ? 
                data.achievements.filter(a => typeof a === 'string').slice(0, 100) : 
                [],
            saveTime: data.saveTime || Date.now()
        };

        return sanitized;
    }

    // Detect suspicious activity
    detectAnomaly(oldData, newData) {
        if (!oldData) return false;

        // Check for impossible gold increase
        const maxPossibleGain = newData.game.goldPerSecond * 3600 * 24; // 24 hours worth
        const actualGain = newData.stats.totalGoldEarned - oldData.stats.totalGoldEarned;
        
        if (actualGain > maxPossibleGain * 2) {
            console.warn("⚠️ Suspicious gold gain detected!");
            return true;
        }

        // Check for negative values
        if (newData.game.gold < 0 || newData.stats.totalGoldEarned < oldData.stats.totalGoldEarned) {
            console.warn("⚠️ Impossible stat change detected!");
            return true;
        }

        // Check for impossible upgrade counts
        const upgradeDelta = newData.stats.upgradesPurchased - oldData.stats.upgradesPurchased;
        if (upgradeDelta > 1000) {
            console.warn("⚠️ Suspicious upgrade purchase detected!");
            return true;
        }

        return false;
    }
}

const securityManager = new SecurityManager();
