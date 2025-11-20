/**
 * TRINI AUTO CHESS - GAME STATE MANAGEMENT
 * Core game logic, unit data, and battle calculations
 */

// ==================== UNIT DATABASE ====================
const UNIT_DATABASE = {
    // Fire Type Units
    charizard: {
        id: 'charizard',
        name: 'Charizard',
        type: 'fire',
        tier: 'epic',
        cost: 3,
        icon: '🔥',
        stats: {
            hp: 180,
            attack: 65,
            defense: 45,
            speed: 70
        },
        ability: {
            name: 'Fire Blast',
            damage: 90,
            type: 'magic',
            cooldown: 3
        }
    },
    arcanine: {
        id: 'arcanine',
        name: 'Arcanine',
        type: 'fire',
        tier: 'rare',
        cost: 2,
        icon: '🦁',
        stats: {
            hp: 140,
            attack: 55,
            defense: 40,
            speed: 80
        },
        ability: {
            name: 'Flamethrower',
            damage: 60,
            type: 'magic',
            cooldown: 2
        }
    },
    
    // Water Type Units
    blastoise: {
        id: 'blastoise',
        name: 'Blastoise',
        type: 'water',
        tier: 'epic',
        cost: 3,
        icon: '💧',
        stats: {
            hp: 200,
            attack: 50,
            defense: 60,
            speed: 50
        },
        ability: {
            name: 'Hydro Pump',
            damage: 85,
            type: 'magic',
            cooldown: 3
        }
    },
    gyarados: {
        id: 'gyarados',
        name: 'Gyarados',
        type: 'water',
        tier: 'rare',
        cost: 2,
        icon: '🐉',
        stats: {
            hp: 160,
            attack: 70,
            defense: 45,
            speed: 65
        },
        ability: {
            name: 'Dragon Rage',
            damage: 75,
            type: 'physical',
            cooldown: 2
        }
    },
    
    // Grass Type Units
    venusaur: {
        id: 'venusaur',
        name: 'Venusaur',
        type: 'grass',
        tier: 'epic',
        cost: 3,
        icon: '🌿',
        stats: {
            hp: 170,
            attack: 50,
            defense: 55,
            speed: 60
        },
        ability: {
            name: 'Solar Beam',
            damage: 100,
            type: 'magic',
            cooldown: 4
        }
    },
    exeggutor: {
        id: 'exeggutor',
        name: 'Exeggutor',
        type: 'grass',
        tier: 'uncommon',
        cost: 1,
        icon: '🥥',
        stats: {
            hp: 130,
            attack: 45,
            defense: 40,
            speed: 40
        },
        ability: {
            name: 'Seed Bomb',
            damage: 50,
            type: 'physical',
            cooldown: 2
        }
    },
    
    // Electric Type Units
    pikachu: {
        id: 'pikachu',
        name: 'Pikachu',
        type: 'electric',
        tier: 'common',
        cost: 1,
        icon: '⚡',
        stats: {
            hp: 100,
            attack: 40,
            defense: 30,
            speed: 90
        },
        ability: {
            name: 'Thunderbolt',
            damage: 55,
            type: 'magic',
            cooldown: 2
        }
    },
    raichu: {
        id: 'raichu',
        name: 'Raichu',
        type: 'electric',
        tier: 'uncommon',
        cost: 2,
        icon: '⚡',
        stats: {
            hp: 120,
            attack: 55,
            defense: 35,
            speed: 95
        },
        ability: {
            name: 'Thunder',
            damage: 80,
            type: 'magic',
            cooldown: 3
        }
    },
    
    // Psychic Type Units
    alakazam: {
        id: 'alakazam',
        name: 'Alakazam',
        type: 'psychic',
        tier: 'rare',
        cost: 2,
        icon: '🔮',
        stats: {
            hp: 110,
            attack: 40,
            defense: 30,
            speed: 100
        },
        ability: {
            name: 'Psychic',
            damage: 85,
            type: 'magic',
            cooldown: 2
        }
    },
    mewtwo: {
        id: 'mewtwo',
        name: 'Mewtwo',
        type: 'psychic',
        tier: 'legendary',
        cost: 5,
        icon: '👁️',
        stats: {
            hp: 220,
            attack: 80,
            defense: 50,
            speed: 110
        },
        ability: {
            name: 'Psystrike',
            damage: 120,
            type: 'magic',
            cooldown: 4
        }
    }
};

// ==================== GAME STATE ====================
class GameState {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.playerHealth = 100;
        this.playerGold = 10;
        this.playerMana = 0;
        this.playerLevel = 1;
        this.round = 1;
        this.playerBoard = Array(64).fill(null); // 8x8 grid
        this.opponentBoard = Array(64).fill(null);
        this.shopUnits = [];
        this.bench = [];
        this.inBattle = false;
        this.battleSpeed = 1;
        this.battleTimer = 30;
        
        this.generateShop();
    }
    
    // ==================== SHOP MANAGEMENT ====================
    generateShop() {
        this.shopUnits = [];
        const unitKeys = Object.keys(UNIT_DATABASE);
        
        // Generate 5 random units for shop
        for (let i = 0; i < 5; i++) {
            const randomKey = unitKeys[Math.floor(Math.random() * unitKeys.length)];
            const unit = { ...UNIT_DATABASE[randomKey] };
            
            // Add unique ID for this instance
            unit.instanceId = `unit_${Date.now()}_${i}`;
            unit.currentHp = unit.stats.hp;
            unit.abilityCooldown = 0;
            
            this.shopUnits.push(unit);
        }
    }
    
    rerollShop(cost = 2) {
        if (this.playerGold >= cost) {
            this.playerGold -= cost;
            this.generateShop();
            return true;
        }
        return false;
    }
    
    buyUnit(shopIndex) {
        const unit = this.shopUnits[shopIndex];
        if (!unit || this.playerGold < unit.cost) {
            return false;
        }
        
        // Check if board has space
        const emptySlot = this.playerBoard.findIndex(slot => slot === null);
        if (emptySlot === -1) {
            return false;
        }
        
        this.playerGold -= unit.cost;
        this.shopUnits[shopIndex] = null; // Mark as sold
        
        return unit;
    }
    
    sellUnit(boardIndex) {
        const unit = this.playerBoard[boardIndex];
        if (!unit) return false;
        
        this.playerGold += Math.floor(unit.cost * 0.7); // 70% refund
        this.playerBoard[boardIndex] = null;
        return true;
    }
    
    // ==================== BOARD MANAGEMENT ====================
    placeUnit(unit, cellIndex) {
        if (cellIndex >= 64 || cellIndex < 0) return false;
        
        // Remove unit from previous position
        const oldIndex = this.playerBoard.findIndex(u => u && u.instanceId === unit.instanceId);
        if (oldIndex !== -1) {
            this.playerBoard[oldIndex] = null;
        }
        
        // Place at new position
        this.playerBoard[cellIndex] = unit;
        return true;
    }
    
    getUnitCount() {
        return this.playerBoard.filter(u => u !== null).length;
    }
    
    // ==================== BATTLE SYSTEM ====================
    startBattle() {
        this.inBattle = true;
        this.battleTimer = 30;
        this.generateOpponent();
        
        // Initialize battle state
        this.playerUnits = this.playerBoard.filter(u => u !== null).map(u => ({
            ...u,
            currentHp: u.stats.hp,
            abilityCooldown: 0,
            position: this.playerBoard.indexOf(u)
        }));
        
        this.opponentUnits = this.opponentBoard.filter(u => u !== null).map(u => ({
            ...u,
            currentHp: u.stats.hp,
            abilityCooldown: 0,
            position: this.opponentBoard.indexOf(u)
        }));
        
        return {
            playerUnits: this.playerUnits,
            opponentUnits: this.opponentUnits
        };
    }
    
    generateOpponent() {
        // Generate AI opponent based on round difficulty
        const unitCount = Math.min(3 + Math.floor(this.round / 2), 8);
        this.opponentBoard = Array(64).fill(null);
        
        const unitKeys = Object.keys(UNIT_DATABASE);
        
        for (let i = 0; i < unitCount; i++) {
            const randomKey = unitKeys[Math.floor(Math.random() * unitKeys.length)];
            const unit = { ...UNIT_DATABASE[randomKey] };
            unit.instanceId = `opp_${Date.now()}_${i}`;
            unit.currentHp = unit.stats.hp;
            unit.abilityCooldown = 0;
            
            // Place in top half of board (opponent side)
            const row = Math.floor(i / 4);
            const col = i % 4 + 2;
            const position = row * 8 + col;
            
            this.opponentBoard[position] = unit;
        }
    }
    
    processBattleTurn() {
        if (!this.inBattle) return null;
        
        // Combine all units and sort by speed
        const allUnits = [
            ...this.playerUnits.map(u => ({ ...u, isPlayer: true })),
            ...this.opponentUnits.map(u => ({ ...u, isPlayer: false }))
        ].filter(u => u.currentHp > 0).sort((a, b) => b.stats.speed - a.stats.speed);
        
        const battleLog = [];
        
        // Each unit attacks
        for (const attacker of allUnits) {
            if (attacker.currentHp <= 0) continue;
            
            // Find target
            const enemies = attacker.isPlayer ? this.opponentUnits : this.playerUnits;
            const aliveEnemies = enemies.filter(e => e.currentHp > 0);
            
            if (aliveEnemies.length === 0) continue;
            
            // Target closest enemy
            const target = aliveEnemies[0];
            
            // Check if ability is ready
            if (attacker.abilityCooldown <= 0) {
                // Use ability
                const damage = this.calculateDamage(
                    attacker.ability.damage,
                    target.stats.defense,
                    attacker.ability.type
                );
                
                target.currentHp -= damage;
                attacker.abilityCooldown = attacker.ability.cooldown;
                
                battleLog.push({
                    type: 'ability',
                    attacker: attacker,
                    target: target,
                    damage: damage,
                    abilityName: attacker.ability.name,
                    damageType: attacker.ability.type
                });
            } else {
                // Normal attack
                const damage = this.calculateDamage(
                    attacker.stats.attack,
                    target.stats.defense,
                    'physical'
                );
                
                target.currentHp -= damage;
                attacker.abilityCooldown = Math.max(0, attacker.abilityCooldown - 1);
                
                battleLog.push({
                    type: 'attack',
                    attacker: attacker,
                    target: target,
                    damage: damage,
                    damageType: 'physical'
                });
            }
        }
        
        return battleLog;
    }
    
    calculateDamage(baseDamage, defense, damageType) {
        const defenseReduction = 1 - (defense / (defense + 100));
        let damage = baseDamage * defenseReduction;
        
        // Add randomness (90-110%)
        damage *= 0.9 + Math.random() * 0.2;
        
        // Critical hit chance (15%)
        const isCritical = Math.random() < 0.15;
        if (isCritical) {
            damage *= 1.5;
        }
        
        return Math.floor(damage);
    }
    
    checkBattleEnd() {
        const playerAlive = this.playerUnits.some(u => u.currentHp > 0);
        const opponentAlive = this.opponentUnits.some(u => u.currentHp > 0);
        
        if (!playerAlive) {
            return { winner: 'opponent', damage: 10 + this.round };
        }
        if (!opponentAlive) {
            return { winner: 'player', reward: 5 + this.round };
        }
        
        return null;
    }
    
    endBattle(result) {
        this.inBattle = false;
        
        if (result.winner === 'player') {
            this.playerGold += result.reward;
            this.playerMana += 2;
        } else {
            this.playerHealth -= result.damage;
        }
        
        this.round++;
        this.generateShop();

        // Sync player state to Firestore if multiplayer
        if (typeof networkManager !== 'undefined' && networkManager.syncPlayerState) {
            networkManager.syncPlayerState(this.getState());
        }
        
        return {
            playerHealth: this.playerHealth,
            playerGold: this.playerGold,
            round: this.round,
            gameOver: this.playerHealth <= 0
        };
    }
    
    // Export minimal state for multiplayer sync
    getState() {
        return {
            playerHealth: this.playerHealth,
            playerGold: this.playerGold,
            round: this.round,
            playerLevel: this.playerLevel,
            unitCount: this.getUnitCount()
        };
    }
}

// ==================== GLOBAL GAME INSTANCE ====================
const gameState = new GameState();

// Export for use in main.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GameState, UNIT_DATABASE, gameState };
}
