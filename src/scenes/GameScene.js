import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { CombatSystem } from '../systems/CombatSystem';
import { ComboSystem } from '../systems/ComboSystem';

export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    const gameData = this.registry.get('gameData');
    this.currentCharacter = gameData.currentCharacter;
    this.currentLevel = gameData.currentLevel;

    this.createBackground();
    this.createGround();
    this.createCamera();

    this.player = new Player(
      this,
      200,
      500,
      this.currentCharacter
    );

    this.combatSystem = new CombatSystem(this);
    this.comboSystem = new ComboSystem(this);

    this.enemies = this.physics.add.group();
    this.projectiles = this.physics.add.group();
    this.effects = this.physics.add.group();

    this.spawnEnemies();

    this.physics.add.collider(this.player, this.ground);
    this.physics.add.collider(this.enemies, this.ground);

    this.physics.add.overlap(
      this.player,
      this.enemies,
      this.onPlayerEnemyCollision,
      null,
      this
    );

    this.physics.add.overlap(
      this.projectiles,
      this.enemies,
      this.onProjectileHit,
      null,
      this
    );

    this.cursors = this.input.keyboard.createCursorKeys();
    this.setupInputKeys();

    this.isPaused = false;
    this.gameOver = false;

    this.scene.launch('UIScene');
  }

  createBackground() {
    const bg = this.add.tileSprite(
      600,
      350,
      1200,
      700,
      'background'
    );
    bg.setScrollFactor(0.2);

    const midBg = this.add.tileSprite(
      600,
      400,
      1200,
      500,
      'background'
    );
    midBg.setScrollFactor(0.5);
  }

  createGround() {
    this.ground = this.physics.add.staticGroup();

    this.ground.create(600, 680, 'ground').setScale(2, 1).refreshBody();

    this.platforms = this.physics.add.staticGroup();
    this.platforms.create(400, 520, 'ground').setScale(1, 0.5).refreshBody();
    this.platforms.create(800, 520, 'ground').setScale(1, 0.5).refreshBody();
    this.platforms.create(600, 400, 'ground').setScale(1, 0.5).refreshBody();
  }

  createCamera() {
    this.cameras.main.setBounds(0, 0, 2400, 700);
    this.physics.world.setBounds(0, 0, 2400, 700);
  }

  setupInputKeys() {
    this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyJ = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyK = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.keyL = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.L);
    this.keyU = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.U);
    this.keyI = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.keyO = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.O);
    this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyESC = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
  }

  spawnEnemies() {
    const enemyCount = 5 + this.currentLevel * 2;

    for (let i = 0; i < enemyCount; i++) {
      const x = 400 + i * 200 + Phaser.Math.Between(50, 100);
      const y = 500;

      const enemy = new Enemy(this, x, y, {
        id: `soldier_${i}`,
        name: '士兵',
        stats: {
          hp: 30 + this.currentLevel * 10,
          attack: 8 + this.currentLevel * 2,
          defense: 3 + this.currentLevel,
          speed: 5
        }
      });

      this.enemies.add(enemy);
    }

    if (this.currentLevel % 3 === 0) {
      const boss = new Boss(this, 2000, 480, {
        id: 'boss_' + this.currentLevel,
        name: 'BOSS',
        stats: {
          hp: 200 + this.currentLevel * 50,
          attack: 25 + this.currentLevel * 5,
          defense: 15 + this.currentLevel * 3,
          speed: 4
        }
      });

      this.enemies.add(boss);
    }
  }

  update() {
    if (this.gameOver || this.isPaused) {
      return;
    }

    this.handleInput();
    this.player.update();

    this.enemies.getChildren().forEach((enemy) => {
      if (enemy.active && enemy.update) {
        enemy.update(this.player);
      }
    });

    this.cameras.main.startFollow(this.player, false, 0.1, 0.1);

    this.comboSystem.update();
    this.checkGameState();
  }

  handleInput() {
    if (this.keyESC.isDown) {
      this.togglePause();
      this.keyESC.reset();
    }

    if (this.player.isDead || this.player.isAttacking || this.player.isUsingSkill) {
      return;
    }

    let moving = false;

    if (this.cursors.left.isDown || this.keyA.isDown) {
      this.player.setVelocityX(-this.player.stats.speed * 10);
      this.player.setFlipX(true);
      this.player.direction = -1;
      moving = true;
    } else if (this.cursors.right.isDown || this.keyD.isDown) {
      this.player.setVelocityX(this.player.stats.speed * 10);
      this.player.setFlipX(false);
      this.player.direction = 1;
      moving = true;
    } else {
      this.player.setVelocityX(0);
    }

    if (Phaser.Input.Keyboard.JustDown(this.cursors.up) || 
        Phaser.Input.Keyboard.JustDown(this.keyW) ||
        Phaser.Input.Keyboard.JustDown(this.keySpace)) {
      if (this.player.body.touching.down) {
        this.player.jump();
      }
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyJ)) {
      this.player.attack();
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyU)) {
      this.player.useSkill(0);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyI)) {
      this.player.useSkill(1);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keyO)) {
      this.player.useSkill(2);
    }

    if (moving && this.player.body.touching.down) {
      this.player.play(this.player.characterId + '_run', true);
    } else if (!this.player.isAttacking && !this.player.isUsingSkill) {
      if (this.player.body.touching.down) {
        this.player.play(this.player.characterId + '_idle', true);
      }
    }
  }

  onPlayerEnemyCollision(player, enemy) {
    if (player.isAttacking && player.attackHitboxActive) {
      const damage = this.combatSystem.calculateDamage(
        player.stats.attack,
        enemy.stats.defense
      );

      enemy.takeDamage(damage);
      this.comboSystem.addHit();

      this.sound.play('sfx_hit');

      this.createHitEffect(enemy.x, enemy.y);
    } else if (enemy.isAttacking && !player.isInvincible) {
      const damage = this.combatSystem.calculateDamage(
        enemy.stats.attack,
        player.stats.defense
      );

      player.takeDamage(damage);
    }
  }

  onProjectileHit(projectile, enemy) {
    if (projectile.active && enemy.active) {
      const damage = projectile.damage || 20;
      enemy.takeDamage(damage);
      this.createHitEffect(enemy.x, enemy.y);
      projectile.destroy();
    }
  }

  createHitEffect(x, y) {
    const effect = this.add.sprite(x, y, null);
    effect.setScale(1.5);
    effect.setAlpha(1);

    this.tweens.add({
      targets: effect,
      alpha: 0,
      scale: 2,
      duration: 300,
      onComplete: () => {
        effect.destroy();
      }
    });

    const damageText = this.add.text(x, y - 30, '伤害', {
      font: 'bold 24px Arial',
      fill: '#ff4444'
    });

    this.tweens.add({
      targets: damageText,
      y: y - 80,
      alpha: 0,
      duration: 1000,
      onComplete: () => {
        damageText.destroy();
      }
    });
  }

  checkGameState() {
    const activeEnemies = this.enemies.getChildren().filter(e => e.active && !e.isDead);

    if (this.player.isDead) {
      this.gameOver = true;
      this.showGameOver(false);
    } else if (activeEnemies.length === 0) {
      this.levelComplete();
    }
  }

  levelComplete() {
    const gameData = this.registry.get('gameData');
    gameData.currentLevel++;
    gameData.score += 1000 * this.currentLevel;
    gameData.playerData.gold += 100 * this.currentLevel;
    gameData.playerData.exp += 50 * this.currentLevel;

    this.registry.set('gameData', gameData);

    this.showLevelComplete();
  }

  showLevelComplete() {
    const panel = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      400,
      300,
      0x000000,
      0.9
    ).setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY - 80,
      '关卡完成!',
      {
        font: 'bold 48px Microsoft YaHei',
        fill: '#00ff00'
      }
    ).setOrigin(0.5);

    const nextButton = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 50,
      200,
      60,
      0x00aa00,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 50,
      '下一关',
      {
        font: 'bold 24px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    nextButton.on('pointerdown', () => {
      this.scene.restart();
    });
  }

  showGameOver(victory) {
    const panel = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      400,
      300,
      0x000000,
      0.9
    ).setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY - 80,
      '游戏结束',
      {
        font: 'bold 48px Microsoft YaHei',
        fill: victory ? '#00ff00' : '#ff0000'
      }
    ).setOrigin(0.5);

    const restartButton = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 50,
      200,
      60,
      0x00aa00,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 50,
      '重新开始',
      {
        font: 'bold 24px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    const menuButton = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 120,
      200,
      50,
      0x444444,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 120,
      '返回菜单',
      {
        font: 'bold 20px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    restartButton.on('pointerdown', () => {
      const gameData = this.registry.get('gameData');
      gameData.currentLevel = 1;
      this.registry.set('gameData', gameData);
      this.scene.restart();
    });

    menuButton.on('pointerdown', () => {
      this.scene.stop('UIScene');
      this.scene.start('MainMenuScene');
    });
  }

  togglePause() {
    this.isPaused = !this.isPaused;

    if (this.isPaused) {
      this.time.paused = true;
      this.showPauseMenu();
    } else {
      this.time.paused = false;
    }
  }

  showPauseMenu() {
    const panel = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      400,
      300,
      0x000000,
      0.9
    ).setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY - 80,
      '游戏暂停',
      {
        font: 'bold 36px Microsoft YaHei',
        fill: '#ffcc00'
      }
    ).setOrigin(0.5);

    const resumeButton = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 20,
      200,
      50,
      0x00aa00,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 20,
      '继续游戏',
      {
        font: 'bold 20px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    const menuButton = this.add.rectangle(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 90,
      200,
      50,
      0x444444,
      0.8
    ).setInteractive().setOrigin(0.5);

    this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY + 90,
      '返回菜单',
      {
        font: 'bold 20px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5);

    resumeButton.on('pointerdown', () => {
      panel.destroy();
      resumeButton.destroy();
      menuButton.destroy();
      this.togglePause();
    });

    menuButton.on('pointerdown', () => {
      this.scene.stop('UIScene');
      this.scene.start('MainMenuScene');
    });
  }
}