import Phaser from 'phaser';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, character) {
    super(scene, x, y, character.id + '_idle');

    this.scene = scene;
    this.character = character;
    this.characterId = character.id;
    this.stats = { ...character.stats };

    const playerData = scene.registry.get('gameData').playerData;
    this.stats.attack += playerData.equipment.weapon.attack * playerData.equipment.weapon.level;
    this.stats.defense += playerData.equipment.armor.defense * playerData.equipment.armor.level;
    this.stats.hp += playerData.equipment.accessory.hp * playerData.equipment.accessory.level;

    this.maxHp = this.stats.hp;
    this.currentHp = this.maxHp;

    this.direction = 1;
    this.isJumping = false;
    this.isAttacking = false;
    this.isUsingSkill = false;
    this.isInvincible = false;
    this.isDead = false;

    this.attackHitboxActive = false;
    this.currentAttackCombo = 0;
    this.maxComboCount = 3;
    this.lastAttackTime = 0;
    this.comboWindow = 500;

    this.skillCooldowns = new Array(character.skills.length).fill(0);

    scene.physics.add.existing(this);
    scene.add.existing(this);

    this.setCollideWorldBounds(true);
    this.setBounce(0);
    this.setGravityY(500);
    this.setScale(1.2);

    this.body.setSize(50, 100);
    this.body.setOffset(15, 20);

    this.attackHitbox = scene.physics.add.sprite(x, y, null);
    this.attackHitbox.setSize(80, 80);
    this.attackHitbox.setActive(false);
    this.attackHitbox.setVisible(false);

    this.on('animationcomplete', this.onAnimationComplete, this);
    this.on('animationstart', this.onAnimationStart, this);
  }

  update() {
    if (this.isDead) {
      return;
    }

    const now = Date.now();

    this.skillCooldowns = this.skillCooldowns.map(cd => {
      if (cd > 0 && cd <= now) {
        return 0;
      }
      return cd;
    });

    if (now - this.lastAttackTime > this.comboWindow && this.currentAttackCombo > 0) {
      this.currentAttackCombo = 0;
    }

    if (this.attackHitboxActive) {
      const offsetX = this.direction * 50;
      this.attackHitbox.setPosition(this.x + offsetX, this.y);
    }
  }

  jump() {
    if (this.isDead || this.isAttacking || this.isUsingSkill) {
      return;
    }

    if (this.body.touching.down) {
      this.setVelocityY(-500);
      this.isJumping = true;
      this.play(this.characterId + '_jump');
      this.scene.sound.play('sfx_jump');
    }
  }

  attack() {
    if (this.isDead || this.isAttacking || this.isUsingSkill) {
      return;
    }

    const now = Date.now();

    if (now - this.lastAttackTime <= this.comboWindow) {
      this.currentAttackCombo = (this.currentAttackCombo + 1) % this.maxComboCount;
    } else {
      this.currentAttackCombo = 0;
    }

    this.isAttacking = true;
    this.lastAttackTime = now;
    this.setVelocityX(0);

    this.play(this.characterId + '_attack');
    this.scene.sound.play('sfx_attack');
  }

  useSkill(skillIndex) {
    if (this.isDead || this.isAttacking || this.isUsingSkill) {
      return;
    }

    const skill = this.character.skills[skillIndex];
    if (!skill) {
      return;
    }

    const now = Date.now();
    if (this.skillCooldowns[skillIndex] > now) {
      return;
    }

    this.isUsingSkill = true;
    this.setVelocityX(0);

    this.skillCooldowns[skillIndex] = now + skill.cooldown;

    this.play(this.characterId + '_skill');
    this.scene.sound.play('sfx_skill');

    this.executeSkill(skillIndex, skill);
  }

  executeSkill(index, skill) {
    const scene = this.scene;
    const playerData = scene.registry.get('gameData').playerData;
    const skillLevel = playerData.skills[`skill${index + 1}`].level;
    const damageMultiplier = 1 + (skillLevel - 1) * 0.2;

    this.time.delayedCall(300, () => {
      const projectile = scene.physics.add.sprite(
        this.x + this.direction * 60,
        this.y,
        null
      );

      projectile.setVelocityX(this.direction * 500);
      projectile.setActive(true);
      projectile.damage = skill.damage * damageMultiplier;
      projectile.setScale(1.5);

      scene.projectiles.add(projectile);

      this.time.delayedCall(2000, () => {
        if (projectile.active) {
          projectile.destroy();
        }
      });
    });
  }

  takeDamage(damage) {
    if (this.isDead || this.isInvincible) {
      return;
    }

    this.currentHp -= damage;

    if (this.currentHp <= 0) {
      this.currentHp = 0;
      this.die();
    } else {
      this.setTint(0xff0000);
      this.isInvincible = true;

      this.time.delayedCall(200, () => {
        this.clearTint();
      });

      this.time.delayedCall(1000, () => {
        this.isInvincible = false;
      });
    }

    const uiScene = this.scene.scene.get('UIScene');
    uiScene.updateHealth(this.currentHp, this.maxHp);
  }

  die() {
    this.isDead = true;
    this.setTint(0xff0000);
    this.setActive(false);
    this.setVisible(false);

    this.scene.sound.play('sfx_death');
  }

  onAnimationStart(animation) {
    if (animation.key.includes('attack')) {
      this.attackHitboxActive = true;
      this.attackHitbox.setActive(true);
    }
  }

  onAnimationComplete(animation) {
    if (animation.key.includes('attack')) {
      this.isAttacking = false;
      this.attackHitboxActive = false;
      this.attackHitbox.setActive(false);
      this.play(this.characterId + '_idle', true);
    } else if (animation.key.includes('skill')) {
      this.isUsingSkill = false;
      this.play(this.characterId + '_idle', true);
    } else if (animation.key.includes('jump')) {
      this.isJumping = false;
    }
  }

  getStats() {
    return {
      ...this.stats,
      currentHp: this.currentHp,
      maxHp: this.maxHp
    };
  }
}