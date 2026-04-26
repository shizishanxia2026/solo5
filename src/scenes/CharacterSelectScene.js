import Phaser from 'phaser';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CharacterSelectScene' });
    this.selectedIndex = 0;
  }

  create() {
    this.add.image(0, 0, 'menu_bg').setOrigin(0).setDisplaySize(1200, 700);

    const title = this.add.text(
      this.cameras.main.centerX,
      80,
      '选择武将',
      {
        font: 'bold 48px Microsoft YaHei',
        fill: '#ff4400',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5);

    const gameData = this.registry.get('gameData');
    this.characters = gameData.characters;

    this.createCharacterCards();
    this.createNavigationButtons();
    this.createConfirmButton();

    this.updateCharacterDisplay();
  }

  createCharacterCards() {
    const cardWidth = 300;
    const cardHeight = 400;
    const spacing = 50;
    const startX = (1200 - (cardWidth * 3 + spacing * 2)) / 2;

    this.cards = [];

    this.characters.forEach((char, index) => {
      const x = startX + index * (cardWidth + spacing) + cardWidth / 2;
      const y = 320;

      const card = this.add.rectangle(x, y, cardWidth, cardHeight, 0x222222, 0.8)
        .setInteractive()
        .setOrigin(0.5);

      const border = this.add.rectangle(x, y, cardWidth + 4, cardHeight + 4, 0x444444, 0)
        .setStrokeStyle(4, 0xff6600, 0);

      const name = this.add.text(x, y - 160, char.name, {
        font: 'bold 28px Microsoft YaHei',
        fill: '#ffcc00'
      }).setOrigin(0.5);

      const stats = this.add.text(
        x - 120,
        y - 100,
        `生命: ${char.stats.hp}
攻击: ${char.stats.attack}
防御: ${char.stats.defense}
速度: ${char.stats.speed}`,
        {
          font: '16px Microsoft YaHei',
          fill: '#00ff00'
        }
      );

      const description = this.add.text(
        x - 120,
        y + 20,
        char.description,
        {
          font: '14px Microsoft YaHei',
          fill: '#aaaaaa',
          wordWrap: { width: 240 }
        }
      );

      card.on('pointerdown', () => {
        this.selectedIndex = index;
        this.updateCharacterDisplay();
      });

      this.cards.push({ card, border, name, stats, description });
    });
  }

  createNavigationButtons() {
    const leftButton = this.add.rectangle(100, 320, 60, 80, 0x333333, 0.8)
      .setInteractive()
      .setOrigin(0.5);

    const leftArrow = this.add.text(100, 320, '◀', {
      font: 'bold 36px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const rightButton = this.add.rectangle(1100, 320, 60, 80, 0x333333, 0.8)
      .setInteractive()
      .setOrigin(0.5);

    const rightArrow = this.add.text(1100, 320, '▶', {
      font: 'bold 36px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    leftButton.on('pointerdown', () => {
      this.selectedIndex = (this.selectedIndex - 1 + this.characters.length) % this.characters.length;
      this.updateCharacterDisplay();
    });

    rightButton.on('pointerdown', () => {
      this.selectedIndex = (this.selectedIndex + 1) % this.characters.length;
      this.updateCharacterDisplay();
    });
  }

  createConfirmButton() {
    const confirmButton = this.add.rectangle(
      this.cameras.main.centerX,
      620,
      200,
      60,
      0x00aa00,
      0.8
    ).setInteractive().setOrigin(0.5);

    const confirmText = this.add.text(
      this.cameras.main.centerX,
      620,
      '进入战斗',
      {
        font: 'bold 24px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    const backButton = this.add.rectangle(
      150,
      620,
      150,
      50,
      0x444444,
      0.8
    ).setInteractive().setOrigin(0.5);

    const backText = this.add.text(150, 620, '返回菜单', {
      font: 'bold 18px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0.5);

    confirmButton.on('pointerdown', () => {
      const gameData = this.registry.get('gameData');
      gameData.currentCharacter = this.characters[this.selectedIndex];
      this.registry.set('gameData', gameData);
      this.scene.start('GameScene');
    });

    backButton.on('pointerdown', () => {
      this.scene.start('MainMenuScene');
    });
  }

  updateCharacterDisplay() {
    this.cards.forEach((cardData, index) => {
      if (index === this.selectedIndex) {
        cardData.card.setFillStyle(0x333355, 0.9);
        cardData.border.setStrokeStyle(4, 0xff6600, 1);
      } else {
        cardData.card.setFillStyle(0x222222, 0.8);
        cardData.border.setStrokeStyle(4, 0x444444, 0);
      }
    });
  }
}