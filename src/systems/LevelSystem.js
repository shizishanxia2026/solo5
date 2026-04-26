export class LevelSystem {
  constructor(scene) {
    this.scene = scene;
    
    this.currentLevel = 1;
    this.maxUnlockedLevel = 1;
    
    this.levels = this.generateLevels();
    
    this.onLevelStart = null;
    this.onLevelComplete = null;
    this.onLevelFailed = null;
  }

  generateLevels() {
    const levels = [];
    
    for (let i = 1; i <= 20; i++) {
      const isBossLevel = i % 3 === 0;
      
      levels.push({
        id: i,
        name: this.getLevelName(i),
        description: this.getLevelDescription(i),
        isBossLevel: isBossLevel,
        bossId: isBossLevel ? this.getBossId(i) : null,
        enemies: {
          count: 5 + i,
          types: this.getEnemyTypes(i)
        },
        rewards: {
          exp: 50 * i,
          gold: 100 * i,
          score: 1000 * i
        },
        difficulty: this.getDifficulty(i),
        unlocked: i <= this.maxUnlockedLevel
      });
    }
    
    return levels;
  }

  getLevelName(levelId) {
    const stageNames = [
      '黄巾之乱', '虎牢关前', '讨伐董卓', '界桥之战',
      '徐州之战', '下邳城', '官渡之战', '仓亭之战',
      '赤壁之战', '华容道', '合肥之战', '濡须口',
      '定军山', '樊城之战', '夷陵之战', '白帝城',
      '五丈原', '剑阁道', '成都之战', '天下统一'
    ];
    
    return stageNames[levelId - 1] || `第${levelId}关`;
  }

  getLevelDescription(levelId) {
    const descriptions = [
      '平定黄巾军叛乱，拯救百姓于水火之中',
      '前往虎牢关，挑战三国第一猛将吕布',
      '讨伐国贼董卓，还汉室于清平',
      '袁绍与公孙瓒的决战，你将改变河北局势',
      '解救徐州，击退吕布的大军',
      '攻克下邳城，活捉吕布',
      '曹操与袁绍的决战，北方霸主的争夺',
      '仓亭之战，彻底击溃袁绍残部',
      '赤壁之战，火烧连环船',
      '华容道，曹操败走',
      '张辽威震逍遥津',
      '濡须口，孙权与曹操的对峙',
      '定军山，黄忠斩夏侯渊',
      '关羽水淹七军',
      '刘备伐吴，夷陵大火',
      '白帝城托孤',
      '诸葛亮北伐，五丈原归天',
      '姜维北伐，剑阁道',
      '邓艾偷渡阴平，蜀汉灭亡',
      '天下三分归晋，天下统一'
    ];
    
    return descriptions[levelId - 1] || '未知关卡';
  }

  getBossId(levelId) {
    const bosses = [
      'boss_zhangjiao', 'boss_lvbu', 'boss_dongzhuo',
      'boss_yuanshao', 'boss_lubu', 'boss_caocao',
      'boss_zhouyu', 'boss_caocao', 'boss_zhangliao',
      'boss_ganling', 'boss_huzhuo', 'boss_liubei',
      'boss_guanyu', 'boss_luxun', 'boss_zhugeliang',
      'boss_jiangwei', 'boss_dengai', 'boss_liushan',
      'boss_simayi', 'boss_sunhao'
    ];
    
    return bosses[levelId - 1] || 'boss_generic';
  }

  getEnemyTypes(levelId) {
    if (levelId <= 5) {
      return ['soldier'];
    } else if (levelId <= 10) {
      return ['soldier', 'archer'];
    } else if (levelId <= 15) {
      return ['soldier', 'archer', 'cavalry'];
    } else {
      return ['soldier', 'archer', 'cavalry', 'elite'];
    }
  }

  getDifficulty(levelId) {
    if (levelId <= 5) {
      return 'easy';
    } else if (levelId <= 10) {
      return 'normal';
    } else if (levelId <= 15) {
      return 'hard';
    } else {
      return 'nightmare';
    }
  }

  getLevelInfo(levelId) {
    return this.levels[levelId - 1] || null;
  }

  getUnlockedLevels() {
    return this.levels.filter(l => l.unlocked);
  }

  canPlayLevel(levelId) {
    const level = this.getLevelInfo(levelId);
    return level && level.unlocked;
  }

  startLevel(levelId) {
    if (!this.canPlayLevel(levelId)) {
      return { success: false, message: '关卡未解锁' };
    }

    this.currentLevel = levelId;
    
    const levelInfo = this.getLevelInfo(levelId);
    
    if (this.onLevelStart) {
      this.onLevelStart(levelInfo);
    }
    
    return {
      success: true,
      level: levelInfo
    };
  }

  completeLevel(levelId, stars = 3) {
    const level = this.getLevelInfo(levelId);
    
    if (!level) {
      return { success: false, message: '无效关卡' };
    }
    
    const nextLevel = levelId + 1;
    if (nextLevel <= this.levels.length) {
      this.levels[nextLevel - 1].unlocked = true;
      if (nextLevel > this.maxUnlockedLevel) {
        this.maxUnlockedLevel = nextLevel;
      }
    }
    
    if (this.onLevelComplete) {
      this.onLevelComplete(level, stars);
    }
    
    return {
      success: true,
      nextLevelUnlocked: nextLevel <= this.levels.length,
      rewards: level.rewards
    };
  }

  failLevel(levelId) {
    const level = this.getLevelInfo(levelId);
    
    if (this.onLevelFailed) {
      this.onLevelFailed(level);
    }
    
    return {
      success: true,
      level: level
    };
  }

  getLevelProgress() {
    return {
      currentLevel: this.currentLevel,
      maxUnlockedLevel: this.maxUnlockedLevel,
      totalLevels: this.levels.length,
      progress: (this.maxUnlockedLevel / this.levels.length) * 100
    };
  }

  getStarsEarned(levelId) {
    return 3;
  }

  canChallengeBoss(levelId) {
    const level = this.getLevelInfo(levelId);
    return level && level.isBossLevel;
  }

  getBossInfo(levelId) {
    const level = this.getLevelInfo(levelId);
    if (!level || !level.isBossLevel) {
      return null;
    }
    
    return {
      id: level.bossId,
      name: this.getBossName(level.bossId),
      difficulty: level.difficulty,
      rewards: {
        exp: level.rewards.exp * 2,
        gold: level.rewards.gold * 2,
        score: level.rewards.score * 2
      }
    };
  }

  getBossName(bossId) {
    const bossNames = {
      'boss_zhangjiao': '张角',
      'boss_lvbu': '吕布',
      'boss_dongzhuo': '董卓',
      'boss_yuanshao': '袁绍',
      'boss_caocao': '曹操',
      'boss_zhouyu': '周瑜',
      'boss_zhangliao': '张辽',
      'boss_ganling': '甘宁',
      'boss_huzhuo': '许褚',
      'boss_liubei': '刘备',
      'boss_guanyu': '关羽',
      'boss_luxun': '陆逊',
      'boss_zhugeliang': '诸葛亮',
      'boss_jiangwei': '姜维',
      'boss_dengai': '邓艾',
      'boss_liushan': '刘禅',
      'boss_simayi': '司马懿',
      'boss_sunhao': '孙皓',
      'boss_generic': 'BOSS'
    };
    
    return bossNames[bossId] || 'BOSS';
  }

  getEnemyConfig(levelId) {
    const level = this.getLevelInfo(levelId);
    if (!level) return [];
    
    const enemies = [];
    const count = level.enemies.count;
    
    for (let i = 0; i < count; i++) {
      const type = level.enemies.types[Math.floor(Math.random() * level.enemies.types.length)];
      
      enemies.push({
        id: `enemy_${i}`,
        type: type,
        position: {
          x: 400 + i * 200 + Phaser.Math.Between(50, 100),
          y: 500
        },
        stats: this.getEnemyStats(type, levelId)
      });
    }
    
    return enemies;
  }

  getEnemyStats(type, levelId) {
    const baseStats = {
      soldier: { hp: 30, attack: 8, defense: 3, speed: 5 },
      archer: { hp: 25, attack: 10, defense: 2, speed: 6 },
      cavalry: { hp: 40, attack: 12, defense: 5, speed: 8 },
      elite: { hp: 50, attack: 15, defense: 8, speed: 7 }
    };
    
    const base = baseStats[type] || baseStats.soldier;
    const levelMultiplier = 1 + (levelId - 1) * 0.2;
    
    return {
      hp: Math.floor(base.hp * levelMultiplier),
      attack: Math.floor(base.attack * levelMultiplier),
      defense: Math.floor(base.defense * levelMultiplier),
      speed: base.speed
    };
  }
}