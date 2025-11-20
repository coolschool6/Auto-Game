/**
 * TRINI AUTO CHESS - NETWORKING
 * Firebase Firestore-based room management and basic sync
 */

class NetworkManager {
    constructor() {
        this.connected = false;
        this.playerId = this._generatePlayerId();
        this.roomId = null;
        this.db = null;
        this.roomUnsubscribe = null;
        this.isHost = false;
    }

    initFirebase() {
        if (window.firebase && !this.db) {
            try {
                this.db = firebase.firestore();
                this.connected = true;
                console.log('[Network] Firestore initialized');
            } catch (e) {
                console.error('[Network] Firestore init failed', e);
            }
        }
    }

    _generatePlayerId() {
        return 'player_' + Math.random().toString(36).slice(2, 10);
    }

    async createRoom(roomId) {
        this.initFirebase();
        if (!this.db) return { ok: false, error: 'Firestore not ready' };
        if (!roomId) return { ok: false, error: 'Room ID required' };

        const roomRef = this.db.collection('rooms').doc(roomId);
        const existing = await roomRef.get();
        if (existing.exists) {
            return { ok: false, error: 'Room already exists' };
        }

        const payload = {
            host: this.playerId,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            round: 1,
            players: [this.playerId]
        };
        await roomRef.set(payload);
        this.roomId = roomId;
        this.isHost = true;
        this._attachRoomListener(roomRef);
        console.log('[Network] Room created', roomId);
        return { ok: true };
    }

    async joinRoom(roomId) {
        this.initFirebase();
        if (!this.db) return { ok: false, error: 'Firestore not ready' };
        if (!roomId) return { ok: false, error: 'Room ID required' };

        const roomRef = this.db.collection('rooms').doc(roomId);
        const snap = await roomRef.get();
        if (!snap.exists) return { ok: false, error: 'Room not found' };

        const data = snap.data();
        const players = data.players || [];
        if (!players.includes(this.playerId)) {
            players.push(this.playerId);
            await roomRef.update({ players });
        }
        this.roomId = roomId;
        this.isHost = data.host === this.playerId;
        this._attachRoomListener(roomRef);
        console.log('[Network] Joined room', roomId);
        return { ok: true };
    }

    async updateRound(newRound) {
        if (!this.db || !this.roomId) return;
        if (!this.isHost) return; // Only host updates authoritative round
        try {
            await this.db.collection('rooms').doc(this.roomId).update({ round: newRound });
        } catch (e) {
            console.error('[Network] Failed to update round', e);
        }
    }

    async syncPlayerState(state) {
        if (!this.db || !this.roomId) return;
        try {
            const playerDoc = this.db.collection('rooms').doc(this.roomId).collection('players').doc(this.playerId);
            await playerDoc.set({
                health: state.playerHealth,
                gold: state.playerGold,
                round: state.round,
                level: state.playerLevel,
                unitCount: state.unitCount,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
        } catch (e) {
            console.error('[Network] Failed to sync player state', e);
        }
    }

    async setReadyState(isReady) {
        if (!this.db || !this.roomId) return;
        try {
            const playerDoc = this.db.collection('rooms').doc(this.roomId).collection('players').doc(this.playerId);
            await playerDoc.set({ ready: isReady }, { merge: true });
            console.log('[Network] Ready state set:', isReady);
        } catch (e) {
            console.error('[Network] Failed to set ready state', e);
        }
    }

    onOpponentReady(callback) {
        if (!this.db || !this.roomId) return;
        const playersRef = this.db.collection('rooms').doc(this.roomId).collection('players');
        playersRef.onSnapshot(snap => {
            snap.forEach(doc => {
                if (doc.id !== this.playerId) {
                    const data = doc.data();
                    if (typeof callback === 'function') {
                        callback(data.ready || false, data);
                    }
                }
            });
        });
    }

    async triggerBattle() {
        if (!this.db || !this.roomId || !this.isHost) return;
        try {
            await this.db.collection('rooms').doc(this.roomId).update({
                startBattle: true,
                battleTimestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            console.log('[Network] Battle triggered by host');
        } catch (e) {
            console.error('[Network] Failed to trigger battle', e);
        }
    }

    _attachRoomListener(roomRef) {
        if (this.roomUnsubscribe) this.roomUnsubscribe();
        this.roomUnsubscribe = roomRef.onSnapshot(doc => {
            if (!doc.exists) return;
            const data = doc.data();
            
            // Update opponent round
            if (typeof window.updateOpponentRound === 'function') {
                window.updateOpponentRound(data.round);
            }
            
            // Check for battle start trigger
            if (data.startBattle && typeof window.onBattleTriggered === 'function') {
                window.onBattleTriggered();
            }
        });
        
        // Listen for opponent state changes
        const playersRef = roomRef.collection('players');
        playersRef.onSnapshot(snap => {
            snap.forEach(doc => {
                if (doc.id !== this.playerId) {
                    const opponentData = doc.data();
                    if (typeof window.updateOpponentUI === 'function') {
                        window.updateOpponentUI(opponentData);
                    }
                }
            });
        });
    }

    disconnect() {
        if (this.roomUnsubscribe) this.roomUnsubscribe();
        this.roomUnsubscribe = null;
        this.roomId = null;
        this.isHost = false;
        console.log('[Network] Disconnected');
    }
}

// ==================== GLOBAL NETWORK INSTANCE ====================
const networkManager = new NetworkManager();

// Export for use in main.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NetworkManager, networkManager };
}
