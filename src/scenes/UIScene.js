import Phaser from 'phaser';

export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    this.gameScene = this.scene.get('GameScene');

    this.createHealthBar();
    this.createSkillBars();
    this.createComboDisplay();
    this.createScoreDisplay();
    this.createSkillHotkeys();

    this.events.on('updateHealth', this.updateHealth, this);
    this.events.on('updateCombo', this.updateCombo, this);
    this.events.on('updateScore', this.updateScore, this);
  }

  createHealthBar() {
    const player = this.gameScene.player;

    const healthBg = this.add.rectangle(150, 50, 250, 30, 0x333333, 0.8)
      .setOrigin(0, 0.5);

    this.healthBar = this.add.rectangle(150, 50, 250, 30, 0x00ff00, 0.9)
      .setOrigin(0, 0.5);

    this.healthText = this.add.text(
      275,
      50,
      `${player.currentHp} / ${player.maxHp}`,
      {
        font: 'bold 16px Arial',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    this.add.text(160, 50, 'HP', {
      font: 'bold 14px Arial',
      fill: '#ff4444'
    }).setOrigin(0, 0.5);
  }

  createSkillBars() {
    const player = this.gameScene.player;
    const skills = player.character.skills;

    this.skillCooldowns = [];
    this.skillButtons = [];

    skills.forEach((skill, index) => {
      const x = 100 + index * 110;
      const y = 630;

      const skillBg = this.add.rectangle(x, y, 100, 60, 0x222222, 0.8)
        .setOrigin(0.5);

      const skillName = this.add.text(x, y - 15, skill.name, {
        font: 'bold 14px Microsoft YaHei',
        fill: '#ffcc00'
      }).setOrigin(0.5);

      const hotkey = this.add.text(x, y + 10, `[${'UIO'.charAt(index)}]`, {
        font: '12px Arial',
        fill: '#aaaaaa'
      }).setOrigin(0.5);

      const cooldownOverlay = this.add.rectangle(x, y, 100, 60, 0x000000, 0.6)
        .setOrigin(0.5);
      cooldownOverlay.visible = false;

      const cooldownText = this.add.text(x, y, '', {
        font: 'bold 20px Arial',
        fill: '#ffffff'
      }).setOrigin(0.5);
      cooldownText.visible = false;

      this.skillCooldowns.push({
        overlay: cooldownOverlay,
        text: cooldownText,
        duration: skill.cooldown,
        lastUsed: 0
      });

      this.skillButtons.push({
        bg: skillBg,
        name: skillName,
        hotkey: hotkey
      });
    });
  }

  createComboDisplay() {
    this.comboBackground = this.add.rectangle(
      1000,
      100,
      150,
      80,
      0x000000,
      0.7
    ).setOrigin(0.5);

    this.comboCount = this.add.text(
      1000,
      90,
      '0',
      {
        font: 'bold 48px Arial',
        fill: '#ff4400',
        stroke: '#000000',
        strokeThickness: 4
      }
    ).setOrigin(0.5);

    this.comboText = this.add.text(
      1000,
      130,
      '连击',
      {
        font: 'bold 18px Microsoft YaHei',
        fill: '#ffcc00'
      }
    ).setOrigin(0.5);
  }

  createScoreDisplay() {
    const gameData = this.registry.get('gameData');

    this.add.text(
      1000,
      200,
      `关卡: ${gameData.currentLevel}`,
      {
        font: 'bold 18px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    this.scoreText = this.add.text(
      1000,
      230,
      `分数: ${gameData.score}`,
      {
        font: 'bold 16px Microsoft YaHei',
        fill: '#ffcc00'
      }
    ).setOrigin(0.5);

    this.goldText = this.add.text(
      1000,
      260,
      `金币: ${gameData.playerData.gold}`,
      {
        font: 'bold 16px Microsoft YaHei',
        fill: '#ffff00'
      }
    ).setOrigin(0.5);
  }

  createSkillHotkeys() {
    this.add.text(50, 630, '攻击: [J]', {
      font: 'bold 14px Microsoft YaHei',
      fill: '#ffffff'
    }).setOrigin(0, 0.5);

    this.add.text(50, 660, '跳跃: [空格]', {
      font: '12px Microsoft YaHei',
      fill: '#aaaaaa'
    }).setOrigin(0, 0.5);

    this.add.text(50, 680, '移动: [WASD/方向键]', {
      font: '12px Microsoft YaHei',
      fill: '#aaaaaa'
    }).setOrigin(0, 0.5);
  }

  updateHealth(currentHp, maxHp) {
    const percentage = currentHp / maxHp;
    this.healthBar.width = 250 * percentage;

    if (percentage > 0.5) {
      this.healthBar.setFillStyle(0x00ff00, 0.9);
    } else if (percentage > 0.25) {
      this.healthBar.setFillStyle(0xffff00, 0.9);
    } else {
      this.healthBar.setFillStyle(0xff0000, 0.9);
    }

    this.healthText.setText(`${Math.ceil(currentHp)} / ${maxHp}`);
  }

  updateCombo(count) {
    this.comboCount.setText(count);

    if (count >= 10) {
      this.comboCount.setStyle({
        font: 'bold 48px Arial',
        fill: '#ff00ff',
        stroke: '#000000',
        strokeThickness: 4
      });
    } else if (count >= 5) {
      this.comboCount.setStyle({
        font: 'bold 48px Arial',
        fill: '#ff4400',
        stroke: '#000000',
        strokeThickness: 4
      });
    }
  }

  updateScore(score) {
    this.scoreText.setText(`分数: ${score}`);
  }

  updateSkillCooldown(index, remaining) {
    if (index < this.skillCooldowns.length) {
      const cooldown = this.skillCooldowns[index];

      if (remaining > 0) {
        cooldown.overlay.visible = true;
        cooldown.text.visible = true;
        cooldown.text.setText(Math.ceil(remaining / 1000));
      } else {
        cooldown.overlay.visible = false;
        cooldown.text.visible = false;
      }
    }
  }

  update() {
    if (this.gameScene.player) {
      this.updateHealth(
        this.gameScene.player.currentHp,
        this.gameScene.player.maxHp
      );
    }
  }
}