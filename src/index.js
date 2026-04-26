import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { CharacterSelectScene } from './scenes/CharacterSelectScene';
import { GameScene } from './scenes/GameScene';
import { UIScene } from './scenes/UIScene';

const config = {
  type: Phaser.AUTO,
  width: 1200,
  height: 700,
  parent: 'game-container',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 500 },
      debug: false
    }
  },
  scene: [
    BootScene,
    PreloadScene,
    MainMenuScene,
    CharacterSelectScene,
    GameScene,
    UIScene
  ],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    pixelArt: false,
    antialias: true
  }
};

const game = new Phaser.Game(config);

game.registry.set('gameData', {
  currentCharacter: null,
  characters: [
    {
      id: 'guanyu',
      name: '关羽',
      description: '武圣，擅长近战，攻击力极高',
      stats: {
        hp: 120,
        attack: 25,
        defense: 18,
        speed: 8
      },
      skills: [
        { id: 'dragon_strike', name: '龙斩', damage: 40, cooldown: 3000, cost: 10 },
        { id: 'whirlwind', name: '旋风斩', damage: 30, cooldown: 5000, cost: 15 },
        { id: 'ultimate', name: '武圣降临', damage: 100, cooldown: 15000, cost: 30 }
      ]
    },
    {
      id: 'zhangfei',
      name: '张飞',
      description: '猛将，生命值高，耐打型角色',
      stats: {
        hp: 150,
        attack: 20,
        defense: 25,
        speed: 6
      },
      skills: [
        { id: 'roar', name: '虎啸', damage: 35, cooldown: 4000, cost: 12 },
        { id: 'charge', name: '冲锋', damage: 45, cooldown: 6000, cost: 18 },
        { id: 'ultimate', name: '燕人咆哮', damage: 90, cooldown: 15000, cost: 35 }
      ]
    },
    {
      id: 'zhaoyun',
      name: '赵云',
      description: '常胜将军，速度快，连招灵活',
      stats: {
        hp: 100,
        attack: 22,
        defense: 15,
        speed: 12
      },
      skills: [
        { id: 'spear_thrust', name: '银枪突刺', damage: 38, cooldown: 2500, cost: 8 },
        { id: 'dragon_spin', name: '龙回旋转', damage: 28, cooldown: 4500, cost: 14 },
        { id: 'ultimate', name: '七进七出', damage: 110, cooldown: 15000, cost: 28 }
      ]
    }
  ],
  playerData: {
    level: 1,
    exp: 0,
    gold: 500,
    equipment: {
      weapon: { id: 'basic_sword', name: '基础武器', attack: 5, level: 1, maxLevel: 10 },
      armor: { id: 'basic_armor', name: '基础护甲', defense: 3, level: 1, maxLevel: 10 },
      accessory: { id: 'basic_ring', name: '基础戒指', hp: 20, level: 1, maxLevel: 10 }
    },
    skills: {
      skill1: { level: 1, maxLevel: 5 },
      skill2: { level: 1, maxLevel: 5 },
      skill3: { level: 1, maxLevel: 5 }
    },
    souls: {
      attackSoul: { level: 0, maxLevel: 10, awakened: false },
      defenseSoul: { level: 0, maxLevel: 10, awakened: false },
      speedSoul: { level: 0, maxLevel: 10, awakened: false }
    }
  },
  currentLevel: 1,
  score: 0
});