export class GrowthSystem {
  constructor(scene) {
    this.scene = scene;
  }

  upgradeEquipment(equipmentType) {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;
    const equipment = playerData.equipment[equipmentType];

    if (!equipment) {
      return { success: false, message: '装备类型无效' };
    }

    if (equipment.level >= equipment.maxLevel) {
      return { success: false, message: '装备已达到最高等级' };
    }

    const upgradeCost = this.getEquipmentUpgradeCost(equipment);

    if (playerData.gold < upgradeCost) {
      return { success: false, message: '金币不足' };
    }

    playerData.gold -= upgradeCost;
    equipment.level++;

    this.updateEquipmentStats(equipment, equipmentType);

    this.scene.registry.set('gameData', gameData);

    return {
      success: true,
      message: `${equipment.name} 升级到 Lv.${equipment.level}`,
      newLevel: equipment.level
    };
  }

  getEquipmentUpgradeCost(equipment) {
    const baseCost = 100;
    const levelMultiplier = 1.5;
    return Math.floor(baseCost * Math.pow(levelMultiplier, equipment.level));
  }

  updateEquipmentStats(equipment, type) {
    const level = equipment.level;

    switch (type) {
      case 'weapon':
        equipment.attack = 5 + level * 3;
        break;
      case 'armor':
        equipment.defense = 3 + level * 2;
        break;
      case 'accessory':
        equipment.hp = 20 + level * 10;
        break;
    }
  }

  upgradeSkill(skillIndex) {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;
    const skillKey = `skill${skillIndex + 1}`;
    const skill = playerData.skills[skillKey];

    if (!skill) {
      return { success: false, message: '技能索引无效' };
    }

    if (skill.level >= skill.maxLevel) {
      return { success: false, message: '技能已达到最高等级' };
    }

    const upgradeCost = this.getSkillUpgradeCost(skill);

    if (playerData.gold < upgradeCost) {
      return { success: false, message: '金币不足' };
    }

    playerData.gold -= upgradeCost;
    skill.level++;

    this.scene.registry.set('gameData', gameData);

    return {
      success: true,
      message: `技能升级到 Lv.${skill.level}`,
      newLevel: skill.level
    };
  }

  getSkillUpgradeCost(skill) {
    const baseCost = 200;
    const levelMultiplier = 1.8;
    return Math.floor(baseCost * Math.pow(levelMultiplier, skill.level));
  }

  upgradeSoul(soulType) {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;
    const soul = playerData.souls[soulType];

    if (!soul) {
      return { success: false, message: '战魂类型无效' };
    }

    if (soul.level >= soul.maxLevel) {
      if (!soul.awakened) {
        return this.awakenSoul(soulType);
      }
      return { success: false, message: '战魂已完全觉醒' };
    }

    const upgradeCost = this.getSoulUpgradeCost(soul);

    if (playerData.gold < upgradeCost) {
      return { success: false, message: '金币不足' };
    }

    playerData.gold -= upgradeCost;
    soul.level++;

    if (soul.level >= soul.maxLevel) {
      soul.awakened = false;
    }

    this.scene.registry.set('gameData', gameData);

    return {
      success: true,
      message: `${this.getSoulName(soulType)} 提升到 Lv.${soul.level}`,
      newLevel: soul.level,
      canAwaken: soul.level >= soul.maxLevel && !soul.awakened
    };
  }

  getSoulUpgradeCost(soul) {
    const baseCost = 500;
    const levelMultiplier = 2;
    return Math.floor(baseCost * Math.pow(levelMultiplier, soul.level));
  }

  awakenSoul(soulType) {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;
    const soul = playerData.souls[soulType];

    if (!soul) {
      return { success: false, message: '战魂类型无效' };
    }

    if (soul.awakened) {
      return { success: false, message: '战魂已经觉醒' };
    }

    if (soul.level < soul.maxLevel) {
      return { success: false, message: '战魂未达到满级，无法觉醒' };
    }

    const awakenCost = this.getSoulAwakenCost();

    if (playerData.gold < awakenCost) {
      return { success: false, message: '金币不足' };
    }

    playerData.gold -= awakenCost;
    soul.awakened = true;

    this.scene.registry.set('gameData', gameData);

    return {
      success: true,
      message: `${this.getSoulName(soulType)} 已觉醒!`,
      awakened: true
    };
  }

  getSoulAwakenCost() {
    return 5000;
  }

  getSoulName(soulType) {
    const soulNames = {
      attackSoul: '攻击战魂',
      defenseSoul: '防御战魂',
      speedSoul: '速度战魂'
    };
    return soulNames[soulType] || '战魂';
  }

  getSoulBonus(soulType, level, awakened) {
    const baseBonus = {
      attackSoul: { attack: 2 },
      defenseSoul: { defense: 1 },
      speedSoul: { speed: 1 }
    };

    const bonus = baseBonus[soulType];
    if (!bonus) return {};

    const result = {};
    Object.keys(bonus).forEach(stat => {
      result[stat] = bonus[stat] * level;
      if (awakened) {
        result[stat] *= 2;
      }
    });

    return result;
  }

  calculatePlayerStats(characterStats, playerData) {
    const stats = { ...characterStats };

    const equipment = playerData.equipment;
    stats.attack += equipment.weapon.attack * equipment.weapon.level;
    stats.defense += equipment.armor.defense * equipment.armor.level;
    stats.hp += equipment.accessory.hp * equipment.accessory.level;

    const souls = playerData.souls;
    Object.keys(souls).forEach(soulType => {
      const soul = souls[soulType];
      const bonus = this.getSoulBonus(soulType, soul.level, soul.awakened);
      Object.keys(bonus).forEach(stat => {
        if (stats[stat] !== undefined) {
          stats[stat] += bonus[stat];
        }
      });
    });

    return stats;
  }

  addExp(amount) {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;

    playerData.exp += amount;

    const expToLevelUp = this.getExpToLevelUp(playerData.level);

    if (playerData.exp >= expToLevelUp) {
      playerData.exp -= expToLevelUp;
      playerData.level++;

      const stats = {
        attack: 2,
        defense: 1,
        hp: 10,
        speed: 0.5
      };

      this.scene.registry.set('gameData', gameData);

      return {
        levelUp: true,
        newLevel: playerData.level,
        statsGained: stats
      };
    }

    this.scene.registry.set('gameData', gameData);

    return {
      levelUp: false,
      currentLevel: playerData.level,
      currentExp: playerData.exp,
      expToNext: expToLevelUp - playerData.exp
    };
  }

  getExpToLevelUp(level) {
    const baseExp = 100;
    const levelMultiplier = 1.5;
    return Math.floor(baseExp * Math.pow(levelMultiplier, level - 1));
  }

  addGold(amount) {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;

    playerData.gold += amount;

    this.scene.registry.set('gameData', gameData);

    return {
      success: true,
      gold: playerData.gold
    };
  }

  getPlayerSummary() {
    const gameData = this.scene.registry.get('gameData');
    const playerData = gameData.playerData;

    return {
      level: playerData.level,
      exp: playerData.exp,
      expToNext: this.getExpToLevelUp(playerData.level),
      gold: playerData.gold,
      equipment: {
        weapon: playerData.equipment.weapon,
        armor: playerData.equipment.armor,
        accessory: playerData.equipment.accessory
      },
      skills: playerData.skills,
      souls: playerData.souls
    };
  }
}