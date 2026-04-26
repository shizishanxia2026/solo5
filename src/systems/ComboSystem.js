export class ComboSystem {
  constructor(scene) {
    this.scene = scene;
    
    this.currentCombo = 0;
    this.maxCombo = 0;
    this.comboStartTime = 0;
    this.lastHitTime = 0;
    this.comboWindow = 2000;
    
    this.comboMultiplier = 1;
    
    this.isComboActive = false;
    
    this.onComboStart = null;
    this.onComboEnd = null;
    this.onComboHit = null;
  }

  addHit() {
    const now = Date.now();
    
    if (!this.isComboActive) {
      this.startCombo();
    }
    
    const timeSinceLastHit = now - this.lastHitTime;
    
    if (timeSinceLastHit <= this.comboWindow) {
      this.currentCombo++;
      this.lastHitTime = now;
      
      this.updateComboMultiplier();
      
      if (this.onComboHit) {
        this.onComboHit(this.currentCombo, this.comboMultiplier);
      }
      
      this.updateUI();
      
      if (this.currentCombo > this.maxCombo) {
        this.maxCombo = this.currentCombo;
      }
      
      return true;
    } else {
      this.endCombo();
      this.startCombo();
      return false;
    }
  }

  startCombo() {
    this.isComboActive = true;
    this.currentCombo = 1;
    this.comboStartTime = Date.now();
    this.lastHitTime = Date.now();
    this.comboMultiplier = 1;
    
    if (this.onComboStart) {
      this.onComboStart();
    }
  }

  endCombo() {
    if (!this.isComboActive) {
      return;
    }
    
    this.isComboActive = false;
    this.currentCombo = 0;
    this.comboMultiplier = 1;
    
    if (this.onComboEnd) {
      this.onComboEnd(this.maxCombo);
    }
  }

  updateComboMultiplier() {
    if (this.currentCombo >= 20) {
      this.comboMultiplier = 3.0;
    } else if (this.currentCombo >= 15) {
      this.comboMultiplier = 2.5;
    } else if (this.currentCombo >= 10) {
      this.comboMultiplier = 2.0;
    } else if (this.currentCombo >= 5) {
      this.comboMultiplier = 1.5;
    } else if (this.currentCombo >= 3) {
      this.comboMultiplier = 1.2;
    } else {
      this.comboMultiplier = 1.0;
    }
  }

  getComboDamage(baseDamage) {
    return Math.floor(baseDamage * this.comboMultiplier);
  }

  update() {
    if (!this.isComboActive) {
      return;
    }
    
    const now = Date.now();
    const timeSinceLastHit = now - this.lastHitTime;
    
    if (timeSinceLastHit > this.comboWindow) {
      this.endCombo();
    }
  }

  updateUI() {
    const uiScene = this.scene.scene.get('UIScene');
    if (uiScene && uiScene.updateCombo) {
      uiScene.updateCombo(this.currentCombo);
    }
  }

  getCurrentCombo() {
    return this.currentCombo;
  }

  getMaxCombo() {
    return this.maxCombo;
  }

  getComboMultiplier() {
    return this.comboMultiplier;
  }

  isActive() {
    return this.isComboActive;
  }

  reset() {
    this.currentCombo = 0;
    this.maxCombo = 0;
    this.comboStartTime = 0;
    this.lastHitTime = 0;
    this.isComboActive = false;
    this.comboMultiplier = 1;
  }

  setCallbacks(onStart, onEnd, onHit) {
    this.onComboStart = onStart;
    this.onComboEnd = onEnd;
    this.onComboHit = onHit;
  }

  getComboTier() {
    if (this.currentCombo >= 20) {
      return 'legendary';
    } else if (this.currentCombo >= 15) {
      return 'epic';
    } else if (this.currentCombo >= 10) {
      return 'rare';
    } else if (this.currentCombo >= 5) {
      return 'uncommon';
    } else {
      return 'common';
    }
  }

  getComboName() {
    const tier = this.getComboTier();
    
    switch (tier) {
      case 'legendary':
        return '无双连击';
      case 'epic':
        return '史诗连击';
      case 'rare':
        return '完美连击';
      case 'uncommon':
        return '精彩连击';
      default:
        return '连击';
    }
  }

  getComboColor() {
    const tier = this.getComboTier();
    
    switch (tier) {
      case 'legendary':
        return 0xff00ff;
      case 'epic':
        return 0x9933ff;
      case 'rare':
        return 0x00ffff;
      case 'uncommon':
        return 0x00ff00;
      default:
        return 0xffffff;
    }
  }
}