import Phaser from 'phaser';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload() {
    const loadingText = this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY - 50,
      '加载中...',
      {
        font: '32px Microsoft YaHei',
        fill: '#ff6600'
      }
    ).setOrigin(0.5);

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(
      this.cameras.main.centerX - 200,
      this.cameras.main.centerY,
      400,
      50
    );

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0xff6600, 1);
      progressBar.fillRect(
        width / 2 - 190,
        height / 2 + 10,
        380 * value,
        30
      );
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    this.load.image('background', 'images/background.jpg');
    this.load.image('ground', 'images/ground.png');
    this.load.image('menu_bg', 'images/menu_bg.jpg');
    this.load.image('btn_normal', 'images/btn_normal.png');
    this.load.image('btn_hover', 'images/btn_hover.png');
    
    this.load.image('guanyu_portrait', 'images/characters/guanyu_portrait.png');
    this.load.image('zhangfei_portrait', 'images/characters/zhangfei_portrait.png');
    this.load.image('zhaoyun_portrait', 'images/characters/zhaoyun_portrait.png');
    
    this.load.spritesheet('guanyu_idle', 'images/characters/guanyu_idle.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('guanyu_run', 'images/characters/guanyu_run.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('guanyu_attack', 'images/characters/guanyu_attack.png', {
      frameWidth: 100,
      frameHeight: 120
    });
    this.load.spritesheet('guanyu_jump', 'images/characters/guanyu_jump.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('guanyu_skill', 'images/characters/guanyu_skill.png', {
      frameWidth: 120,
      frameHeight: 120
    });

    this.load.spritesheet('zhangfei_idle', 'images/characters/zhangfei_idle.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('zhangfei_run', 'images/characters/zhangfei_run.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('zhangfei_attack', 'images/characters/zhangfei_attack.png', {
      frameWidth: 100,
      frameHeight: 120
    });
    this.load.spritesheet('zhangfei_jump', 'images/characters/zhangfei_jump.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('zhangfei_skill', 'images/characters/zhangfei_skill.png', {
      frameWidth: 120,
      frameHeight: 120
    });

    this.load.spritesheet('zhaoyun_idle', 'images/characters/zhaoyun_idle.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('zhaoyun_run', 'images/characters/zhaoyun_run.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('zhaoyun_attack', 'images/characters/zhaoyun_attack.png', {
      frameWidth: 100,
      frameHeight: 120
    });
    this.load.spritesheet('zhaoyun_jump', 'images/characters/zhaoyun_jump.png', {
      frameWidth: 80,
      frameHeight: 120
    });
    this.load.spritesheet('zhaoyun_skill', 'images/characters/zhaoyun_skill.png', {
      frameWidth: 120,
      frameHeight: 120
    });

    this.load.spritesheet('enemy_soldier', 'images/enemies/soldier.png', {
      frameWidth: 70,
      frameHeight: 100
    });
    this.load.spritesheet('enemy_boss', 'images/enemies/boss.png', {
      frameWidth: 100,
      frameHeight: 140
    });

    this.load.audio('bgm_menu', 'audio/bgm_menu.mp3');
    this.load.audio('bgm_battle', 'audio/bgm_battle.mp3');
    this.load.audio('sfx_attack', 'audio/sfx_attack.wav');
    this.load.audio('sfx_skill', 'audio/sfx_skill.wav');
    this.load.audio('sfx_hit', 'audio/sfx_hit.wav');
    this.load.audio('sfx_jump', 'audio/sfx_jump.wav');
    this.load.audio('sfx_death', 'audio/sfx_death.wav');
  }

  create() {
    this.anims.create({
      key: 'guanyu_idle',
      frames: this.anims.generateFrameNumbers('guanyu_idle', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'guanyu_run',
      frames: this.anims.generateFrameNumbers('guanyu_run', { start: 0, end: 5 }),
      frameRate: 12,
      repeat: -1
    });

    this.anims.create({
      key: 'guanyu_attack',
      frames: this.anims.generateFrameNumbers('guanyu_attack', { start: 0, end: 4 }),
      frameRate: 15
    });

    this.anims.create({
      key: 'guanyu_jump',
      frames: this.anims.generateFrameNumbers('guanyu_jump', { start: 0, end: 3 }),
      frameRate: 10
    });

    this.anims.create({
      key: 'guanyu_skill',
      frames: this.anims.generateFrameNumbers('guanyu_skill', { start: 0, end: 6 }),
      frameRate: 12
    });

    this.anims.create({
      key: 'zhangfei_idle',
      frames: this.anims.generateFrameNumbers('zhangfei_idle', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'zhangfei_run',
      frames: this.anims.generateFrameNumbers('zhangfei_run', { start: 0, end: 5 }),
      frameRate: 12,
      repeat: -1
    });

    this.anims.create({
      key: 'zhangfei_attack',
      frames: this.anims.generateFrameNumbers('zhangfei_attack', { start: 0, end: 4 }),
      frameRate: 15
    });

    this.anims.create({
      key: 'zhangfei_jump',
      frames: this.anims.generateFrameNumbers('zhangfei_jump', { start: 0, end: 3 }),
      frameRate: 10
    });

    this.anims.create({
      key: 'zhangfei_skill',
      frames: this.anims.generateFrameNumbers('zhangfei_skill', { start: 0, end: 6 }),
      frameRate: 12
    });

    this.anims.create({
      key: 'zhaoyun_idle',
      frames: this.anims.generateFrameNumbers('zhaoyun_idle', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'zhaoyun_run',
      frames: this.anims.generateFrameNumbers('zhaoyun_run', { start: 0, end: 5 }),
      frameRate: 12,
      repeat: -1
    });

    this.anims.create({
      key: 'zhaoyun_attack',
      frames: this.anims.generateFrameNumbers('zhaoyun_attack', { start: 0, end: 4 }),
      frameRate: 15
    });

    this.anims.create({
      key: 'zhaoyun_jump',
      frames: this.anims.generateFrameNumbers('zhaoyun_jump', { start: 0, end: 3 }),
      frameRate: 10
    });

    this.anims.create({
      key: 'zhaoyun_skill',
      frames: this.anims.generateFrameNumbers('zhaoyun_skill', { start: 0, end: 6 }),
      frameRate: 12
    });

    this.anims.create({
      key: 'enemy_idle',
      frames: this.anims.generateFrameNumbers('enemy_soldier', { start: 0, end: 3 }),
      frameRate: 6,
      repeat: -1
    });

    this.anims.create({
      key: 'enemy_run',
      frames: this.anims.generateFrameNumbers('enemy_soldier', { start: 4, end: 9 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'enemy_attack',
      frames: this.anims.generateFrameNumbers('enemy_soldier', { start: 10, end: 13 }),
      frameRate: 10
    });

    this.anims.create({
      key: 'boss_idle',
      frames: this.anims.generateFrameNumbers('enemy_boss', { start: 0, end: 3 }),
      frameRate: 5,
      repeat: -1
    });

    this.scene.start('MainMenuScene');
  }
}