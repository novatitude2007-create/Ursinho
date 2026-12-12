(function (global) {
  'use strict';

  var Ursinho = (global.UrsinhoGame = global.UrsinhoGame || {});

  function Game() {
    this.canvas = document.getElementById('gameCanvas');
    this.sound = new Ursinho.SoundEngine();
    this.input = new Ursinho.InputHandler(this.canvas, this.sound);
    this.renderer = new Ursinho.Renderer(this.canvas);

    this.state = {
      worldWidth: 1920,
      worldHeight: 1080,
      groundY: 935,
      scale: 1,
      dpr: 1,
      time: 0,

      // Background flash on catch (0.2s)
      flashTimer: 0,
      flashDuration: 0.2,
      flashColor: '#FDE047',

      // Score & Honey Pot progress (no numbers displayed!)
      applesEaten: 0,
      potFill: 0,
      displayedPotFill: 0,
      completedPots: 0,
      potWobble: 0,
      potResetDelay: 0,

      // Bear fixed on Y axis, moves only on X
      bear: {
        x: 960,
        vx: 0,
        maxSpeed: 740,
        accel: 4600,
        friction: 3800,
        facing: 1,
        walkPhase: 0,
        eatTimer: 0
      },

      apples: [],
      spawnTimer: 0.5,
      lastSpawnX: 960,

      particles: [],
      clouds: [],
      flowers: []
    };

    this._lastTimestamp = 0;
    this._bindResize();
    this._resize();
    this._initScenery();
    this._spawnApple();
    this._startLoop();
  }

  Game.prototype._bindResize = function () {
    var self = this;
    global.addEventListener('resize', function () {
      self._resize();
    });
  };

  Game.prototype._resize = function () {
    var vw = Math.max(320, global.innerWidth || 1920);
    var vh = Math.max(240, global.innerHeight || 1080);
    var dpr = Math.min(2, global.devicePixelRatio || 1);

    this.canvas.width = Math.round(vw * dpr);
    this.canvas.height = Math.round(vh * dpr);

    var logicalHeight = 1080;
    var scale = vh / logicalHeight;
    var logicalWidth = Math.max(960, Math.round(vw / scale));

    this.state.dpr = dpr;
    this.state.scale = scale;
    this.state.worldHeight = logicalHeight;
    this.state.worldWidth = logicalWidth;
    this.state.groundY = 935;

    // Keep bear safely inside bounds after resize
    this.state.bear.x = Math.max(100, Math.min(logicalWidth - 100, this.state.bear.x));
  };

  Game.prototype._initScenery = function () {
    var w = this.state.worldWidth;
    var i;

    this.state.clouds = [];
    for (i = 0; i < 5; i++) {
      this.state.clouds.push({
        x: (w / 5) * i + Math.random() * 140,
        y: 110 + (i % 3) * 85 + Math.random() * 35,
        speed: 18 + (i % 3) * 8,
        scale: 0.9 + (i % 3) * 0.25
      });
    }

    var flowerColors = ['#FFFFFF', '#F472B6', '#FB923C', '#C084FC', '#FDE047'];
    this.state.flowers = [];
    for (i = 0; i < 16; i++) {
      this.state.flowers.push({
        x: 70 + (w / 16) * i + Math.random() * 45,
        y: this.state.groundY + 35 + Math.random() * 85,
        color: flowerColors[i % flowerColors.length],
        phase: Math.random() * Math.PI * 2
      });
    }
  };

  Game.prototype._getSpeedLevel = function () {
    return Math.floor(this.state.applesEaten / 10);
  };

  Game.prototype._getAppleFallSpeed = function () {
    var level = this._getSpeedLevel();
    // Gentle progression every 10 apples, capped so 4-year-olds always have fun
    var multiplier = Math.min(2.2, 1 + level * 0.14);
    return 225 * multiplier;
  };

  Game.prototype._getSpawnInterval = function () {
    var level = this._getSpeedLevel();
    return Math.max(1.05, 1.8 - level * 0.08);
  };

  Game.prototype._spawnApple = function () {
    var margin = 110;
    var minX = margin;
    var maxX = Math.max(minX + 10, this.state.worldWidth - margin);

    // Pick a random X that isn't right on top of the previous apple
    var x = minX + Math.random() * (maxX - minX);
    if (Math.abs(x - this.state.lastSpawnX) < 180 && maxX - minX > 400) {
      x = x < (minX + maxX) / 2 ? x + 220 : x - 220;
      x = Math.max(minX, Math.min(maxX, x));
    }
    this.state.lastSpawnX = x;

    this.state.apples.push({
      x: x,
      y: -50,
      radius: 40,
      speed: this._getAppleFallSpeed(),
      swayPhase: Math.random() * Math.PI * 2
    });
  };

  Game.prototype._spawnEatParticles = function (x, y, isPotFull) {
    var colors = ['#FACC15', '#FB7185', '#4ADE80', '#38BDF8', '#FDE047'];
    var count = isPotFull ? 36 : 14;
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = (isPotFull ? 220 : 120) + Math.random() * 240;
      this.state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 140,
        size: isPotFull ? 14 + Math.random() * 10 : 10 + Math.random() * 8,
        color: colors[i % colors.length],
        kind: i % 3 === 0 ? 'circle' : 'star',
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
        life: isPotFull ? 1.1 : 0.65,
        maxLife: isPotFull ? 1.1 : 0.65,
        gravity: 340
      });
    }
  };

  Game.prototype._spawnPlopParticles = function (x, y) {
    this.state.particles.push({
      x: x,
      y: y - 4,
      vx: 0,
      vy: 0,
      size: 26,
      color: 'rgba(255, 255, 255, 0.85)',
      kind: 'ring',
      rotation: 0,
      rotSpeed: 0,
      life: 0.35,
      maxLife: 0.35,
      gravity: 0
    });
  };

  Game.prototype._update = function (dt) {
    var s = this.state;
    s.time += dt;

    // Flash timer (0.2s)
    if (s.flashTimer > 0) {
      s.flashTimer = Math.max(0, s.flashTimer - dt);
    }

    // Pot wobble & smooth fill easing
    if (s.potWobble > 0) {
      s.potWobble = Math.max(0, s.potWobble - dt * 2.2);
    }
    if (s.potResetDelay > 0) {
      s.potResetDelay -= dt;
      if (s.potResetDelay <= 0) {
        s.potFill = 0;
      }
    }
    s.displayedPotFill += (s.potFill - s.displayedPotFill) * Math.min(1, dt * 8);

    // Clouds drift
    for (var c = 0; c < s.clouds.length; c++) {
      var cloud = s.clouds[c];
      cloud.x += cloud.speed * dt;
      if (cloud.x > s.worldWidth + 140) {
        cloud.x = -140;
      }
    }

    // Bear movement (X axis only)
    var bear = s.bear;
    var dir = this.input.getDirection();

    if (dir !== 0) {
      bear.vx += dir * bear.accel * dt;
      if (bear.vx > bear.maxSpeed) {
        bear.vx = bear.maxSpeed;
      } else if (bear.vx < -bear.maxSpeed) {
        bear.vx = -bear.maxSpeed;
      }
      bear.facing = dir;
    } else {
      if (bear.vx > 0) {
        bear.vx = Math.max(0, bear.vx - bear.friction * dt);
      } else if (bear.vx < 0) {
        bear.vx = Math.min(0, bear.vx + bear.friction * dt);
      }
    }

    bear.x += bear.vx * dt;
    var bearMargin = 95;
    if (bear.x < bearMargin) {
      bear.x = bearMargin;
      bear.vx = 0;
    } else if (bear.x > s.worldWidth - bearMargin) {
      bear.x = s.worldWidth - bearMargin;
      bear.vx = 0;
    }

    if (Math.abs(bear.vx) > 25) {
      bear.walkPhase += dt * 13;
    }
    if (bear.eatTimer > 0) {
      bear.eatTimer = Math.max(0, bear.eatTimer - dt);
    }

    // Apple spawning
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      this._spawnApple();
      s.spawnTimer = this._getSpawnInterval();
    }

    // Bear generous collision box (forgiving for 4-year-olds)
    var bearLeft = bear.x - 82;
    var bearRight = bear.x + 82;
    var bearTop = s.groundY - 210;
    var bearBottom = s.groundY;

    // Apples update & collision
    for (var i = s.apples.length - 1; i >= 0; i--) {
      var apple = s.apples[i];
      apple.y += apple.speed * dt;

      // Check collision with Bear
      var closestX = Math.max(bearLeft, Math.min(apple.x, bearRight));
      var closestY = Math.max(bearTop, Math.min(apple.y, bearBottom));
      var dx = apple.x - closestX;
      var dy = apple.y - closestY;

      if (dx * dx + dy * dy <= apple.radius * apple.radius) {
        // Caught!
        s.apples.splice(i, 1);
        s.applesEaten += 1;
        bear.eatTimer = 0.35;
        s.flashTimer = s.flashDuration;
        s.potWobble = 1;

        var flashPalette = ['#FDE047', '#F9A8D4', '#86EFAC', '#93C5FD'];
        s.flashColor = flashPalette[s.applesEaten % flashPalette.length];

        if (s.applesEaten % 10 === 0) {
          s.potFill = 10;
          s.completedPots += 1;
          s.potResetDelay = 0.75;
          this.sound.playPotFull();
          this._spawnEatParticles(apple.x, apple.y, true);
          this._spawnEatParticles(105, 118, true);
        } else {
          s.potFill = s.applesEaten % 10;
          s.potResetDelay = 0;
          this.sound.playEat();
          this._spawnEatParticles(apple.x, apple.y, false);
        }
        continue;
      }

      // Check ground hit (no penalty, soft plop!)
      if (apple.y + apple.radius >= s.groundY + 6) {
        s.apples.splice(i, 1);
        this.sound.playPlop();
        this._spawnPlopParticles(apple.x, s.groundY);
      }
    }

    // Particles update
    for (var p = s.particles.length - 1; p >= 0; p--) {
      var part = s.particles[p];
      part.life -= dt;
      if (part.life <= 0) {
        s.particles.splice(p, 1);
        continue;
      }
      part.vy += part.gravity * dt;
      part.x += part.vx * dt;
      part.y += part.vy * dt;
      part.rotation += part.rotSpeed * dt;
    }
  };

  Game.prototype._startLoop = function () {
    var self = this;

    function frame(timestamp) {
      if (!self._lastTimestamp) {
        self._lastTimestamp = timestamp;
      }
      var dt = Math.min(0.05, Math.max(0, (timestamp - self._lastTimestamp) / 1000));
      self._lastTimestamp = timestamp;

      self._update(dt);
      self.renderer.render(self.state);

      global.requestAnimationFrame(frame);
    }

    global.requestAnimationFrame(frame);
  };

  global.addEventListener('DOMContentLoaded', function () {
    Ursinho.instance = new Game();
  });
})(window);
