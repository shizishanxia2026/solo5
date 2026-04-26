import Phaser from 'phaser';

export class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, bossData) {
    super(scene, x, y, 'boss_idle');

    this.scene = scene;
    this.bossData = bossData;
    this.stats = { ...bossData.stats };

    this.maxHp = this.stats.hp;
    this.currentHp = this.maxHp;

    this.direction = -1;
    this.isJumping = false;
    this.isAttacking = false;
    this.isUsingSkill = false;
    this.isDead = false;
    this.isStunned = false;
    this.isEnraged = false;

    this.aiState = 'idle';
    this.attackRange = 120;
    this.detectionRange = 400;
    this.attackCooldown = 0;
    this.skillCooldown = 0;

    scene.physics.add.existing(this);
    scene.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setBounce(0);
    this.setGravityY(500);
    this.setScale(1.3);

    this.body.setSize(80, 120);
    this.body.setOffset(10, 20);

    this.createHealthBar();

    this.play('boss_idle');

    this.on('animationcomplete', this.onAnimationComplete, this);
  }

  createHealthBar() {
    const barWidth = 300;
    const barHeight = 20;

    this.healthBarBg = this.scene.add.rectangle(
      600, 30,
      barWidth, barHeight,
      0x333333, 0.8
    ).setOrigin(0.5).setScrollFactor(0);

    this.healthBar = this.scene.add.rectangle(
      600, 30,
      barWidth, barHeight,
      0xff4400, 0.9
    ).setOrigin(0.5).setScrollFactor(0);

    this.healthText = this.scene.add.text(
      600, 30,
      `${this.bossData.name} - ${this.currentHp}/${this.maxHp}`,
      {
        font: 'bold 14px Microsoft YaHei',
        fill: '#ffffff'
      }
    ).setOrigin(0.5).setScrollFactor(0);
  }

  updateHealthBar() {
    const percentage = this.currentHp / this.maxHp;
    this.healthBar.width = 300 * percentage;

    if (percentage < 0.3 && !this.isEnraged) {
      this.isEnraged = true;
      this.enterRageMode();
    }

    if (this.isEnraged) {
      this.healthBar.setFillStyle(0xff0000, 0.9);
    } else if (percentage > 0.5) {
      this.healthBar.setFillStyle(0x00ff00, 0.9);
    } else if (percentage > 0.25) {
      this.healthBar.setFillStyle(0xffff00, 0.9);
    } else {
      this.healthBar.setFillStyle(0xff4400, 0.9);
    }

    this.healthText.setText(
      `${this.bossData.name} - ${Math.ceil(this.currentHp)}/${this.maxHp}`
    );
  }

  enterRageMode() {
    this.stats.attack *= 1.5;
    this.stats.speed *= 1.2;
    this.attackCooldown = 0;

    this.setTint(0xff6666);

    const rageEffect = this.scene.add.sprite(this.x, this.y, null);
    rageEffect.setScale(2);
    rageEffect.setAlpha(0.5);

    this.scene.tweens.add({
      targets: rageEffect,
      alpha: 0,
      scale: 3,
      duration: 1000,
      onComplete: () => {
        rageEffect.destroy();
      }
    });
  }

  update(player) {
    if (this.isDead) {
      return;
    }

    const now = Date.now();

    if (this.attackCooldown > 0 && this.attackCooldown <= now) {
      this.attackCooldown = 0;
    }

    if (this.skillCooldown > 0 && this.skillCooldown <= now) {
      this.skillCooldown = 0;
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

    if (this.skillCooldown === 0 && distance <= this.detectionRange && Math.random() < 0.02) {
      this.aiState = 'skill';
    } else if (distance <= this.attackRange) {
      this.aiState = 'attack';
    } else if (distance <= this.detectionRange) {
      this.aiState = 'chase';
    } else {
      this.aiState = 'idle';
    }

    this.executeAI(player);
  }

  executeAI(player) {
    switch (this.aiState) {
      case 'idle':
        this.setVelocityX(0);
        if (!this.isAttacking && !this.isUsingSkill) {
          this.play('boss_idle', true);
        }
        break;

      case 'chase':
        this.chasePlayer(player);
        break;

      case 'attack':
        this.attackPlayer(player);
        break;

      case 'skill':
        this.useSkill(player);
        break;
    }
  }

  chasePlayer(player) {
    if (this.isAttacking || this.isUsingSkill) {
      return;
    }

    const dx = player.x - this.x;
    this.direction = dx > 0 ? 1 : -1;
    this.setFlipX(this.direction === 1);

    this.setVelocityX(this.direction * this.stats.speed * 8);
    this.play('enemy_run', true);
  }

  attackPlayer(player) {
    if (this.isAttacking || this.isUsingSkill || this.attackCooldown > 0) {
      return;
    }

    const dx = player.x - this.x;
    this.direction = dx > 0 ? 1 : -1;
    this.setFlipX(this.direction === 1);

    this.isAttacking = true;
    this.setVelocityX(0);
    this.play('enemy_attack');

    const now = Date.now();
    this.attackCooldown = now + (this.isEnraged ? 1000 : 2000);
  }

  useSkill(player) {
    if (this.isAttacking || this.isUsingSkill || this.skillCooldown > 0) {
      return;
    }

    const dx = player.x - this.x;
    this.direction = dx > 0 ? 1 : -1;
    this.setFlipX(this.direction === 1);

    this.isUsingSkill = true;
    this.setVelocityX(0);
    this.play('boss_idle');

    const now = Date.now();
    this.skillCooldown = now + 8000;

    this.scene.time.delayedCall(500, () => {
      if (this.isDead || !player || player.isDead) {
        return;
      }

      this.createBossSkillEffect(player);
    });
  }

  createBossSkillEffect(target) {
    const scene = this.scene;
    const damage = this.stats.attack * 2;

    if (this.isEnraged) {
      for (let i = 0; i < 3; i++) {
        scene.time.delayedCall(i * 300, () => {
          const projectile = scene.physics.add.sprite(
            this.x + this.direction * 80,
            this.y,
            null
          );

          projectile.setVelocityX(this.direction * 400);
          projectile.setActive(true);
          projectile.damage = damage;
          projectile.setScale(1.2);
          projectile.setTint(0xff4400);

          scene.projectiles.add(projectile);

          scene.time.delayedCall(3000, () => {
            if (projectile.active) {
              projectile.destroy();
            }
          });
        });
      }
    } else {
      const projectile = scene.physics.add.sprite(
        this.x + this.direction * 80,
        this.y,
        null
      );

      projectile.setVelocityX(this.direction * 450);
      projectile.setActive(true);
      projectile.damage = damage;
      projectile.setScale(1.2);

      scene.projectiles.add(projectile);

      scene.time.delayedCall(3000, () => {
        if (projectile.active) {
          projectile.destroy();
        }
      });
    }
  }

  takeDamage(damage) {
    if (this.isDead) {
      return;
    }

    this.currentHp -= damage;

    this.updateHealthBar();

    this.setTint(0xff0000);
    this.isStunned = true;

    const knockbackX = -this.direction * 80;
    this.setVelocityX(knockbackX);

    this.scene.time.delayedCall(200, () => {
      if (!this.isEnraged) {
        this.clearTint();
      }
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
    if (this.healthText) {
      this.healthText.destroy();
    }

    const gameData = this.scene.registry.get('gameData');
    gameData.score += 2000;
    gameData.playerData.gold += 200;
    gameData.playerData.exp += 100;
    this.scene.registry.set('gameData', gameData);

    this.scene.sound.play('sfx_death');

    this.destroy();
  }

  onAnimationComplete(animation) {
    if (animation.key === 'enemy_attack') {
      this.isAttacking = false;
      this.play('boss_idle');

      this.scene.time.delayedCall(100, () => {
        const player = this.scene.player;
        if (this.isDead || !player || player.isDead || player.isInvincible) {
          return;
        }

        const hitDistance = Phaser.Math.Distance.Between(
          this.x, this.y,
          player.x, player.y
        );

        if (hitDistance <= this.attackRange + 50) {
          const damage = this.scene.combatSystem.calculateDamage(
            this.stats.attack,
            player.stats.defense
          );
          player.takeDamage(damage);
        }
      });
    } else if (this.isUsingSkill) {
      this.isUsingSkill = false;
      this.play('boss_idle');
    }
  }

  getStats() {
    return {
      ...this.stats,
      currentHp: this.currentHp,
      maxHp: this.maxHp,
      isEnraged: this.isEnraged
    };
  }
}