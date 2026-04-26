export class CombatSystem {
  constructor(scene) {
    this.scene = scene;
  }

  calculateDamage(attack, defense) {
    const baseDamage = attack - defense * 0.5;
    const randomFactor = 0.9 + Math.random() * 0.2;
    const criticalChance = 0.1;
    const isCritical = Math.random() < criticalChance;

    let damage = Math.max(1, Math.floor(baseDamage * randomFactor));

    if (isCritical) {
      damage = Math.floor(damage * 1.5);
    }

    return damage;
  }

  calculateComboDamage(baseDamage, comboCount) {
    const comboBonus = 1 + (comboCount * 0.1);
    return Math.floor(baseDamage * comboBonus);
  }

  checkCollision(attacker, target) {
    if (!attacker || !target) {
      return false;
    }

    const distance = Phaser.Math.Distance.Between(
      attacker.x, attacker.y,
      target.x, target.y
    );

    const attackRange = attacker.direction > 0 
      ? attacker.attackRange || 80 
      : attacker.attackRange || 80;

    const directionMatch = this.checkDirection(attacker, target);

    return distance <= attackRange && directionMatch;
  }

  checkDirection(attacker, target) {
    if (!attacker || !target) {
      return false;
    }

    const dx = target.x - attacker.x;
    const targetDirection = dx > 0 ? 1 : -1;

    return attacker.direction === targetDirection;
  }

  applyKnockback(target, direction, force = 200) {
    if (!target || !target.setVelocity) {
      return;
    }

    target.setVelocityX(direction * force);
    target.setVelocityY(-100);
  }

  applyStun(target, duration = 500) {
    if (!target) {
      return;
    }

    target.isStunned = true;

    this.scene.time.delayedCall(duration, () => {
      if (target && !target.isDead) {
        target.isStunned = false;
      }
    });
  }

  createHitEffect(scene, x, y, color = 0xff4400) {
    const particles = scene.add.particles(x, y, null, {
      speed: { min: -100, max: 100 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.5, end: 0 },
      blendMode: 'ADD',
      lifespan: 300,
      gravityY: 100,
      quantity: 10
    });

    scene.time.delayedCall(400, () => {
      particles.destroy();
    });

    return particles;
  }

  createDamageText(scene, x, y, damage, isCritical = false) {
    const text = scene.add.text(
      x + Phaser.Math.Between(-20, 20),
      y - 40,
      isCritical ? `暴击! ${damage}` : `${damage}`,
      {
        font: isCritical ? 'bold 28px Arial' : 'bold 24px Arial',
        fill: isCritical ? '#ff00ff' : '#ff4444',
        stroke: '#000000',
        strokeThickness: 3
      }
    ).setOrigin(0.5);

    scene.tweens.add({
      targets: text,
      y: y - 100,
      alpha: 0,
      duration: 1000,
      ease: 'Cubic.Out',
      onComplete: () => {
        text.destroy();
      }
    });

    return text;
  }

  checkSkillHit(skill, caster, targets) {
    const hits = [];

    targets.forEach(target => {
      if (target.isDead || !target.active) {
        return;
      }

      const distance = Phaser.Math.Distance.Between(
        caster.x, caster.y,
        target.x, target.y
      );

      const directionMatch = this.checkDirection(caster, target);

      if (distance <= skill.range && directionMatch) {
        hits.push(target);
      }
    });

    return hits;
  }

  executeAreaAttack(scene, centerX, centerY, radius, damage, ignoreList = []) {
    const enemies = scene.enemies.getChildren();
    const hits = [];

    enemies.forEach(enemy => {
      if (enemy.isDead || !enemy.active) {
        return;
      }

      if (ignoreList.includes(enemy)) {
        return;
      }

      const distance = Phaser.Math.Distance.Between(
        centerX, centerY,
        enemy.x, enemy.y
      );

      if (distance <= radius) {
        enemy.takeDamage(damage);
        hits.push(enemy);

        this.createHitEffect(scene, enemy.x, enemy.y);
        this.createDamageText(scene, enemy.x, enemy.y, damage);
      }
    });

    return hits;
  }
}