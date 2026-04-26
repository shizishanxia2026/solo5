export class MultiplayerSystem {
  constructor(scene) {
    this.scene = scene;
    
    this.isConnected = false;
    this.playerId = null;
    this.currentRoom = null;
    this.players = new Map();
    
    this.isHost = false;
    this.isPvPMode = false;
    
    this.serverUrl = 'ws://localhost:8080';
    
    this.onPlayerJoin = null;
    this.onPlayerLeave = null;
    this.onPlayerUpdate = null;
    this.onChatMessage = null;
    this.onBattleStart = null;
    this.onBattleEnd = null;
  }

  async connect(playerName) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        this.isConnected = true;
        this.playerId = this.generatePlayerId();
        this.localPlayer = {
          id: this.playerId,
          name: playerName || '玩家',
          character: null,
          ready: false,
          isHost: false
        };
        resolve({ success: true, playerId: this.playerId });
      }, 500);
    });
  }

  disconnect() {
    this.isConnected = false;
    this.leaveRoom();
    this.players.clear();
  }

  generatePlayerId() {
    return 'player_' + Math.random().toString(36).substr(2, 9);
  }

  async createRoom(roomName, maxPlayers = 4, isPvPMode = false) {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject({ success: false, message: '未连接到服务器' });
        return;
      }

      setTimeout(() => {
        this.currentRoom = {
          id: 'room_' + Math.random().toString(36).substr(2, 6),
          name: roomName,
          maxPlayers: maxPlayers,
          currentPlayers: 1,
          isPvPMode: isPvPMode,
          players: [this.localPlayer]
        };
        
        this.isHost = true;
        this.isPvPMode = isPvPMode;
        this.localPlayer.isHost = true;
        this.players.set(this.playerId, this.localPlayer);
        
        resolve({
          success: true,
          room: this.currentRoom
        });
      }, 300);
    });
  }

  async joinRoom(roomId) {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject({ success: false, message: '未连接到服务器' });
        return;
      }

      setTimeout(() => {
        this.currentRoom = {
          id: roomId,
          name: '房间_' + roomId.substr(-4),
          maxPlayers: 4,
          currentPlayers: 2,
          isPvPMode: false,
          players: [
            { id: 'host_player', name: '房主', character: null, ready: true, isHost: true },
            this.localPlayer
          ]
        };
        
        this.isHost = false;
        this.players.set('host_player', { id: 'host_player', name: '房主', character: null, ready: true, isHost: true });
        this.players.set(this.playerId, this.localPlayer);
        
        resolve({
          success: true,
          room: this.currentRoom
        });
      }, 300);
    });
  }

  leaveRoom() {
    this.currentRoom = null;
    this.isHost = false;
    this.isPvPMode = false;
    this.players.clear();
  }

  async getRoomList() {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject({ success: false, message: '未连接到服务器' });
        return;
      }

      setTimeout(() => {
        const rooms = [
          {
            id: 'room_abc123',
            name: '组队刷BOSS',
            players: 2,
            maxPlayers: 4,
            isPvPMode: false
          },
          {
            id: 'room_def456',
            name: '求带过副本',
            players: 1,
            maxPlayers: 4,
            isPvPMode: false
          },
          {
            id: 'room_ghi789',
            name: 'PVP约战',
            players: 3,
            maxPlayers: 4,
            isPvPMode: true
          }
        ];
        
        resolve({
          success: true,
          rooms: rooms
        });
      }, 500);
    });
  }

  selectCharacter(characterId) {
    if (!this.localPlayer) return;
    
    this.localPlayer.character = characterId;
    this.broadcastPlayerUpdate();
  }

  toggleReady() {
    if (!this.localPlayer) return;
    
    this.localPlayer.ready = !this.localPlayer.ready;
    this.broadcastPlayerUpdate();
    
    return this.localPlayer.ready;
  }

  broadcastPlayerUpdate() {
    if (this.onPlayerUpdate) {
      this.onPlayerUpdate(this.localPlayer);
    }
  }

  canStartBattle() {
    if (!this.currentRoom || !this.isHost) return false;
    
    const allReady = Array.from(this.players.values()).every(p => p.ready && p.character);
    
    return allReady && this.currentRoom.currentPlayers >= 1;
  }

  async startBattle(battleType = 'coop', levelId = 1) {
    return new Promise((resolve, reject) => {
      if (!this.isHost) {
        reject({ success: false, message: '只有房主可以开始战斗' });
        return;
      }

      if (!this.canStartBattle()) {
        reject({ success: false, message: '不是所有玩家都已准备' });
        return;
      }

      setTimeout(() => {
        const battleConfig = {
          battleType: battleType,
          levelId: levelId,
          isPvPMode: this.isPvPMode,
          players: Array.from(this.players.values())
        };
        
        if (this.onBattleStart) {
          this.onBattleStart(battleConfig);
        }
        
        resolve({
          success: true,
          config: battleConfig
        });
      }, 500);
    });
  }

  sendChatMessage(message) {
    const chatMessage = {
      playerId: this.playerId,
      playerName: this.localPlayer.name,
      message: message,
      timestamp: Date.now()
    };
    
    if (this.onChatMessage) {
      this.onChatMessage(chatMessage);
    }
    
    return chatMessage;
  }

  updatePlayerPosition(x, y, state) {
    if (!this.localPlayer) return;
    
    this.localPlayer.position = { x, y };
    this.localPlayer.state = state;
    
    this.broadcastPlayerUpdate();
  }

  syncEnemyData(enemies) {
    if (!this.isHost) return;
    
    this.enemyData = enemies;
  }

  getLocalPlayer() {
    return this.localPlayer;
  }

  getOtherPlayers() {
    return Array.from(this.players.values()).filter(p => p.id !== this.playerId);
  }

  isInRoom() {
    return this.currentRoom !== null;
  }

  getCurrentRoom() {
    return this.currentRoom;
  }

  async getCrossServerRanking() {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const rankings = [
          { rank: 1, name: '三国战神', level: 50, wins: 1200 },
          { rank: 2, name: '武圣关羽', level: 48, wins: 1050 },
          { rank: 3, name: '张飞再世', level: 47, wins: 980 },
          { rank: 4, name: '常山赵子龙', level: 45, wins: 920 },
          { rank: 5, name: '一代枭雄', level: 44, wins: 850 }
        ];
        
        resolve({
          success: true,
          rankings: rankings,
          myRank: { rank: 156, name: this.localPlayer?.name || '我', level: 1, wins: 0 }
        });
      }, 500);
    });
  }

  async matchPVP() {
    return new Promise((resolve, reject) => {
      if (!this.isConnected) {
        reject({ success: false, message: '未连接到服务器' });
        return;
      }

      setTimeout(() => {
        resolve({
          success: true,
          matched: true,
          opponent: {
            id: 'opponent_' + Math.random().toString(36).substr(2, 6),
            name: '对手_' + Math.floor(Math.random() * 100),
            level: 10 + Math.floor(Math.random() * 20),
            character: 'zhaoyun'
          }
        });
      }, 2000);
    });
  }

  async createBossRoom(bossId, difficulty = 'normal') {
    const difficulties = {
      easy: { name: '简单', hpMultiplier: 0.8, rewardMultiplier: 0.8 },
      normal: { name: '普通', hpMultiplier: 1, rewardMultiplier: 1 },
      hard: { name: '困难', hpMultiplier: 1.5, rewardMultiplier: 1.5 },
      nightmare: { name: '噩梦', hpMultiplier: 2.5, rewardMultiplier: 2.5 }
    };

    const bossNames = {
      boss_dongzhuo: '董卓',
      boss_lvbu: '吕布',
      boss_caocao: '曹操'
    };

    return this.createRoom(
      `挑战${bossNames[bossId] || 'BOSS'}(${difficulties[difficulty].name})`,
      4,
      false
    );
  }
}