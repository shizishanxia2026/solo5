import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    this.load.baseURL = './assets/';
  }

  create() {
    this.scene.start('PreloadScene');
  }
}