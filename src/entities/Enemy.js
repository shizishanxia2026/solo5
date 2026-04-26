import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, enemyData) {
    super(scene, x, y, 'enemy_idle');

    this.scene = scene;
    this.enemyData = enemyData;
    this.stats = { ...enemyData.stats };

    this.maxHp = this.stats.hp;
    this.currentHp = this.maxHp;

    this.direction = -1;
    this.isJumping = false;
    this.isAttacking = false;
    this.isDead = false;
    this.isStunned = false;

    this.aiState = 'idle';
    this.attackRange = 80;
    this.detectionRange = 300;
    this.attackCooldown = 0;

    scene.physics.add.existing(this);
    scene.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setBounce(0);
    this.setGravityY(500);
    this.setScale(1);

    this.body.setSize(50, 80);
    this.body.setOffset(10, 20);

    this.createHealthBar();

    this.play('enemy_idle');
  }

  createHealthBar() {
    const barWidth = 60;
    const barHeight = 6;

    this.healthBarBg = this.scene.add.rectangle(
      0, 0,
      barWidth, barHeight,
      0x333333, 0.8
    ).setOrigin(0.5);

    this.healthBar = this.scene.add.rectangle(
      0, 0,
      barWidth, barHeight,
      0xff0000, 0.9
    ).setOrigin(0.5);

    this.updateHealthBarPosition();
  }

  updateHealthBarPosition() {
    if (this.healthBarBg && this.healthBar) {
      const offsetY = -50;
      this.healthBarBg.setPosition(this.x, this.y + offsetY);
      this.healthBar.setPosition(this.x, this.y + offsetY);
    }
  }

  updateHealthBar() {
    const percentage = this.currentHp / this.maxHp;
    this.healthBar.width = 60 * percentage;

    if (percentage > 0.5) {
      this.healthBar.setFillStyle(0x00ff00, 0.9);
    } else if (percentage > 0.25) {
      this.healthBar.setFillStyle(0xffff00, 0.9);
    } else {
      this.healthBar.setFillStyle(0xff0000, 0.9);
    }
  }

  update(player) {
    if (this.isDead) {
      return;
    }

    this.updateHealthBarPosition();

    const now = Date.now();

    if (this.attackCooldown > 0 && this.attackCooldown <= now) {
      this.attackCooldown = 0;
    }

    if (this.isStunned) {
      return;
    }

    if (!player || player.isDead) {
      this.aiState = 'idle';
      return;
    }

    const distance = Phaser.Math.Distance.Between(
      this.x, this.y,
      player.x, player.y
    );

    if (distance <= this.attackRange) {
      this.aiState = 'attack';
    } else if (distance <= this.detectionRange) {
      this.aiState = 'chase';
    } else {
      this.aiState = 'patrol';
    }

    this.executeAI(player);
  }

  executeAI(player) {
    switch (this.aiState) {
      case 'idle':
        this.setVelocityX(0);
        if (!this.isAttacking) {
          this.play('enemy_idle', true);
        }
        break;

      case 'patrol':
        this.patrol();
        break;

      case 'chase':
        this.chasePlayer(player);
        break;

      case 'attack':
        this.attackPlayer(player);
        break;
    }
  }

  patrol() {
    if (Math.random() < 0.02) {
      this.direction *= -1;
      this.setFlipX(this.direction === 1);
    }

    if (!this.isAttacking) {
      this.setVelocityX(this.direction * 30);
      this.play('enemy_run', true);
    }
  }

  chasePlayer(player) {
    if (this.isAttacking) {
      return;
    }

    const dx = player.x - this.x;
    this.direction = dx > 0 ? 1 : -1;
    this.setFlipX(this.direction === 1);

    this.setVelocityX(this.direction * this.stats.speed * 8);
    this.play('enemy_run', true);
  }

  attackPlayer(player) {
    if (this.isAttacking || this.attackCooldown > 0) {
      return;
    }

    const dx = player.x - this.x;
    this.direction = dx > 0 ? 1 : -1;
    this.setFlipX(this.direction === 1);

    this.isAttacking = true;
    this.setVelocityX(0);
    this.play('enemy_attack');

    const now = Date.now();
    this.attackCooldown = now + 2000;

    this.scene.time.delayedCall(300, () => {
      if (this.isDead || !player || player.isDead) {
        return;
      }

      const hitDistance = Phaser.Math.Distance.Between(
        this.x, this.y,
        player.x, player.y
      );

      if (hitDistance <= this.attackRange + 30) {
        this.scene.onPlayerEnemyCollision(player, this);
      }
    });

    this.once('animationcomplete', (animation) => {
      if (animation.key === 'enemy_attack') {
        this.isAttacking = false;
        this.play('enemy_idle');
      }
    });
  }

  takeDamage(damage) {
    if (this.isDead) {
      return;
    }

    this.currentHp -= damage;

    this.updateHealthBar();

    this.setTint(0xff0000);
    this.isStunned = true;

    const knockbackX = -this.direction * 100;
    this.setVelocityX(knockbackX);

    this.scene.time.delayedCall(300, () => {
      this.clearTint();
      this.isStunned = false;
    });

    if (this.currentHp <= 0) {
      this.die();
    }
  }

  die() {
    this.isDead = true;
    this.setActive(false);
    this.setVisible(false);

    if (this.healthBarBg) {
      this.healthBarBg.destroy();
    }
    if (this.healthBar) {
      this.healthBar.destroy();
    }

    const gameData = this.scene.registry.get('gameData');
    gameData.score += 100;
    gameData.playerData.gold += 10;
    gameData.playerData.exp += 5;
    this.scene.registry.set('gameData', gameData);

    this.destroy();
  }

  getStats() {
    return {
      ...this.stats,
      currentHp: this.currentHp,
      maxHp: this.maxHp
    };
  }
}