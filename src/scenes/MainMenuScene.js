import Phaser from 'phaser';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    this.add.image(0, 0, 'menu_bg').setOrigin(0).setDisplaySize(1200, 700);

    const title = this.add.text(
      this.cameras.main.centerX,
      120,
      '三国快打',
      {
        font: 'bold 72px Microsoft YaHei',
        fill: '#ff4400',
        stroke: '#000000',
        strokeThickness: 6
      }
    ).setOrigin(0.5);

    const subtitle = this.add.text(
      this.cameras.main.centerX,
      200,
      '横版动作闯关',
      {
        font: '28px Microsoft YaHei',
        fill: '#ffcc00'
      }
    ).setOrigin(0.5);

    const startButton = this.createButton(
      this.cameras.main.centerX,
      350,
      '开始游戏',
      () => {
        this.scene.start('CharacterSelectScene');
      }
    );

    const characterButton = this.createButton(
      this.cameras.main.centerX,
      450,
      '角色成长',
      () => {
        this.showCharacterPanel();
      }
    );

    const settingsButton = this.createButton(
      this.cameras.main.centerX,
      550,
      '游戏设置',
      () => {
        this.showSettingsPanel();
      }
    );

    this.versionText = this.add.text(
      1150,
      680,
      'v1.0.0',
      {
        font: '14px Arial',
        fill: '#888888'
      }
    ).setOrigin(1);

    this.tweens.add({
      targets: title,
      y: 110,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  createButton(x, y, text, callback) {
    const button = this.add.rectangle(x, y, 300, 60, 0x333333, 0.8)
      .setInteractive()
      .setOrigin(0.5);

    const buttonText = this.add.text(x, y, text, {
      font: 'bold 24px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    button.on('pointerover', () => {
      button.setFillStyle(0xff6600, 0.9);
    });

    button.on('pointerout', () => {
      button.setFillStyle(0x333333, 0.8);
    });

    button.on('pointerdown', () => {
      this.sound.play('sfx_attack');
      callback();
    });

    return button;
  }

  showCharacterPanel() {
    const panel = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      800,
      500,
      0x111111,
      0.95
    ).setOrigin(0.5);

    const title = this.add.text(
      this.cameras.main.centerX,
      200,
      '角色成长系统',
      {
        font: 'bold 32px Microsoft YaHei',
        fill: '#ff6600'
      }
    ).setOrigin(0.5);

    const gameData = this.registry.get('gameData');
    const playerData = gameData.playerData;

    const infoText = this.add.text(
      this.cameras.main.centerX - 300,
      280,
      `等级: ${playerData.level}  金币: ${playerData.gold}  经验: ${playerData.exp}`,
      {
        font: '20px Microsoft YaHei',
        fill: '#ffffff'
      }
    );

    const equipText = this.add.text(
      this.cameras.main.centerX - 300,
      330,
      `装备:
  武器: ${playerData.equipment.weapon.name} Lv.${playerData.equipment.weapon.level}
  护甲: ${playerData.equipment.armor.name} Lv.${playerData.equipment.armor.level}
  戒指: ${playerData.equipment.accessory.name} Lv.${playerData.equipment.accessory.level}`,
      {
        font: '18px Microsoft YaHei',
        fill: '#00ff00'
      }
    );

    const skillText = this.add.text(
      this.cameras.main.centerX - 300,
      430,
      `技能等级:
  技能1: Lv.${playerData.skills.skill1.level}
  技能2: Lv.${playerData.skills.skill2.level}
  技能3: Lv.${playerData.skills.skill3.level}`,
      {
        font: '18px Microsoft YaHei',
        fill: '#00ffff'
      }
    );

    const closeButton = this.add.rectangle(
      this.cameras.main.centerX,
      580,
      150,
      50,
      0xff4444,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      580,
      '关闭',
      {
        font: 'bold 20px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    closeButton.on('pointerdown', () => {
      panel.destroy();
      title.destroy();
      infoText.destroy();
      equipText.destroy();
      skillText.destroy();
      closeButton.destroy();
    });
  }

  showSettingsPanel() {
    const panel = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      600,
      400,
      0x111111,
      0.95
    ).setOrigin(0.5);

    const title = this.add.text(
      this.cameras.main.centerX,
      220,
      '游戏设置',
      {
        font: 'bold 28px Microsoft YaHei',
        fill: '#ff6600'
      }
    ).setOrigin(0.5);

    const bgmText = this.add.text(
      this.cameras.main.centerX - 200,
      300,
      '背景音乐: 开启',
      {
        font: '20px Microsoft YaHei',
        fill: '#ffffff'
      }
    );

    const sfxText = this.add.text(
      this.cameras.main.centerX - 200,
      360,
      '音效: 开启',
      {
        font: '20px Microsoft YaHei',
        fill: '#ffffff'
      }
    );

    const closeButton = this.add.rectangle(
      this.cameras.main.centerX,
      480,
      150,
      50,
      0xff4444,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      480,
      '关闭',
      {
        font: 'bold 20px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    closeButton.on('pointerdown', () => {
      panel.destroy();
      title.destroy();
      bgmText.destroy();
      sfxText.destroy();
      closeButton.destroy();
    });
  }
}