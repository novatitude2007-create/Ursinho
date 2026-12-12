(function (global) {
  'use strict';

  var Ursinho = (global.UrsinhoGame = global.UrsinhoGame || {});

  function Renderer(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  Renderer.prototype.render = function (state) {
    var ctx = this.ctx;
    var w = state.worldWidth;
    var h = state.worldHeight;

    ctx.save();
    ctx.setTransform(state.scale * state.dpr, 0, 0, state.scale * state.dpr, 0, 0);

    this._drawSkyAndFlash(ctx, w, h, state);
    this._drawSun(ctx, w, state.time);
    this._drawClouds(ctx, state.clouds);
    this._drawHillsAndGrass(ctx, w, h, state.groundY, state.flowers, state.time);
    this._drawApples(ctx, state.apples, state.time);
    this._drawBear(ctx, state.bear, state.groundY, state.time);
    this._drawParticles(ctx, state.particles);
    this._drawHoneyPotHUD(ctx, state);

    ctx.restore();
  };

  Renderer.prototype._drawSkyAndFlash = function (ctx, w, h, state) {
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#56CCF2');
    grad.addColorStop(0.65, '#A7E6FF');
    grad.addColorStop(1, '#FEF3C7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Cheerful 0.2-second background flash when catching an apple
    if (state.flashTimer > 0) {
      var progress = state.flashTimer / state.flashDuration;
      var alpha = 0.42 * progress;
      ctx.fillStyle = state.flashColor || '#FDE047';
      ctx.globalAlpha = alpha;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  };

  Renderer.prototype._drawSun = function (ctx, w, time) {
    var sunX = w - 135;
    var sunY = 125;
    var sunR = 64;

    ctx.save();
    ctx.translate(sunX, sunY);

    // Rotating rays
    ctx.save();
    ctx.rotate(time * 0.25);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    for (var i = 0; i < 12; i++) {
      var angle = (i * Math.PI * 2) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * (sunR + 14), Math.sin(angle) * (sunR + 14));
      ctx.lineTo(Math.cos(angle) * (sunR + 34), Math.sin(angle) * (sunR + 34));
      ctx.stroke();
    }
    ctx.restore();

    // Sun body
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, 0, sunR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, sunR - 10, 0, Math.PI * 2);
    ctx.fill();

    // Cute smiling sun face
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.arc(-18, -8, 5, 0, Math.PI * 2);
    ctx.arc(18, -8, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 4, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
  };

  Renderer.prototype._drawClouds = function (ctx, clouds) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    for (var i = 0; i < clouds.length; i++) {
      var c = clouds[i];
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.beginPath();
      ctx.arc(-40, 10, 32, 0, Math.PI * 2);
      ctx.arc(0, -8, 42, 0, Math.PI * 2);
      ctx.arc(44, 8, 34, 0, Math.PI * 2);
      ctx.arc(8, 18, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  Renderer.prototype._drawHillsAndGrass = function (ctx, w, h, groundY, flowers, time) {
    // Distant soft hill
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(w * 0.25, groundY - 120, w * 0.55, groundY - 35);
    ctx.quadraticCurveTo(w * 0.82, groundY + 25, w, groundY - 85);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Closer hill
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.moveTo(0, groundY - 30);
    ctx.quadraticCurveTo(w * 0.3, groundY + 20, w * 0.62, groundY - 65);
    ctx.quadraticCurveTo(w * 0.85, groundY - 110, w, groundY - 25);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Main foreground grass meadow
    var grassGrad = ctx.createLinearGradient(0, groundY, 0, h);
    grassGrad.addColorStop(0, '#22C55E');
    grassGrad.addColorStop(1, '#15803D');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Top rounded grass rim
    ctx.fillStyle = '#4ADE80';
    ctx.fillRect(0, groundY - 8, w, 14);

    // Little flowers on the meadow
    for (var i = 0; i < flowers.length; i++) {
      var f = flowers[i];
      var sway = Math.sin(time * 2 + f.phase) * 3;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sway * 0.5, -12, sway, -22);
      ctx.stroke();

      ctx.translate(sway, -24);
      ctx.fillStyle = f.color;
      for (var p = 0; p < 5; p++) {
        var ang = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 7, Math.sin(ang) * 7, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  Renderer.prototype._drawApples = function (ctx, apples, time) {
    for (var i = 0; i < apples.length; i++) {
      var a = apples[i];
      var tilt = Math.sin(time * 3 + a.swayPhase) * 0.08;
      var r = a.radius;

      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(tilt);

      // Soft drop shadow on the apple itself
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.beginPath();
      ctx.ellipse(4, 6, r * 0.96, r * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      // Apple body (two overlapping plump lobes)
      var appleGrad = ctx.createRadialGradient(-r * 0.28, -r * 0.3, r * 0.12, 0, 0, r * 1.15);
      appleGrad.addColorStop(0, '#FCA5A5');
      appleGrad.addColorStop(0.28, '#EF4444');
      appleGrad.addColorStop(1, '#B91C1C');

      ctx.fillStyle = appleGrad;
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.05, r * 0.78, 0, Math.PI * 2);
      ctx.arc(r * 0.24, -r * 0.05, r * 0.78, 0, Math.PI * 2);
      ctx.fill();

      // Rounded bottom to unify silhouette
      ctx.beginPath();
      ctx.ellipse(0, r * 0.18, r * 0.9, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.38, -r * 0.28, r * 0.16, r * 0.28, -0.45, 0, Math.PI * 2);
      ctx.fill();

      // Stem
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = Math.max(5, r * 0.14);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.quadraticCurveTo(r * 0.1, -r * 1.05, r * 0.28, -r * 1.12);
      ctx.stroke();

      // Leaf
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.ellipse(r * 0.34, -r * 0.88, r * 0.34, r * 0.18, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#15803D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 0.08, -r * 0.78);
      ctx.lineTo(r * 0.56, -r * 0.96);
      ctx.stroke();

      ctx.restore();
    }
  };

  Renderer.prototype._drawBear = function (ctx, bear, groundY, time) {
    var isMoving = Math.abs(bear.vx) > 25;
    var walkCycle = isMoving ? Math.sin(bear.walkPhase) : 0;
    var idleBob = Math.sin(time * 3.2) * 3;
    var eatBounce = bear.eatTimer > 0 ? Math.sin((bear.eatTimer / 0.35) * Math.PI) * 20 : 0;
    var tilt = (bear.vx / bear.maxSpeed) * 0.08 + walkCycle * 0.04;

    var baseY = groundY + 4;
    var drawY = baseY - eatBounce + (isMoving ? Math.abs(walkCycle) * -6 : idleBob * 0.4);

    ctx.save();

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.beginPath();
    ctx.ellipse(bear.x, baseY + 6, 78 - eatBounce * 0.4, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(bear.x, drawY);
    ctx.rotate(tilt);

    var furMain = '#B46E34';
    var furDark = '#8C4E1F';
    var furLight = '#FDE68A';

    // Feet
    var leftFootY = -14 + (isMoving ? Math.max(0, walkCycle) * -14 : 0);
    var rightFootY = -14 + (isMoving ? Math.max(0, -walkCycle) * -14 : 0);

    ctx.fillStyle = furDark;
    ctx.beginPath();
    ctx.ellipse(-38, leftFootY, 26, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(38, rightFootY, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.ellipse(-38, leftFootY + 2, 14, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(38, rightFootY + 2, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Chubby body
    ctx.fillStyle = furMain;
    ctx.beginPath();
    ctx.ellipse(0, -78, 72, 68, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft cream tummy
    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.ellipse(0, -72, 44, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arms / Paws (raised excitedly when eating!)
    var armRaise = bear.eatTimer > 0 ? -0.7 : walkCycle * 0.25;

    ctx.save();
    ctx.translate(-62, -92);
    ctx.rotate(-0.4 + armRaise);
    ctx.fillStyle = furMain;
    ctx.beginPath();
    ctx.ellipse(0, 22, 20, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(62, -92);
    ctx.rotate(0.4 - armRaise);
    ctx.fillStyle = furMain;
    ctx.beginPath();
    ctx.ellipse(0, 22, 20, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ears
    ctx.fillStyle = furMain;
    ctx.beginPath();
    ctx.arc(-50, -196, 26, 0, Math.PI * 2);
    ctx.arc(50, -196, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.arc(-50, -196, 15, 0, Math.PI * 2);
    ctx.arc(50, -196, 15, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = furMain;
    ctx.beginPath();
    ctx.ellipse(0, -152, 68, 60, 0, 0, Math.PI * 2);
    ctx.fill();

    // Snout
    ctx.fillStyle = furLight;
    ctx.beginPath();
    ctx.ellipse(0, -136, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-42, -138, 13, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(42, -138, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (happy ^ ^ when eating, blinking occasionally, or shiny round eyes)
    var lookOffset = bear.facing * 3;
    var isBlinking = (time % 4.2) > 4.05;

    if (bear.eatTimer > 0) {
      ctx.strokeStyle = '#291708';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-25, -160, 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(25, -160, 10, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.strokeStyle = '#291708';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-34, -160);
      ctx.lineTo(-16, -160);
      ctx.moveTo(16, -160);
      ctx.lineTo(34, -160);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1F1309';
      ctx.beginPath();
      ctx.arc(-25 + lookOffset, -162, 9, 0, Math.PI * 2);
      ctx.arc(25 + lookOffset, -162, 9, 0, Math.PI * 2);
      ctx.fill();

      // Eye shine
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-28 + lookOffset, -165, 3.5, 0, Math.PI * 2);
      ctx.arc(22 + lookOffset, -165, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nose
    ctx.fillStyle = '#3B1E08';
    ctx.beginPath();
    ctx.ellipse(0, -144, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-3, -146, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#3B1E08';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (bear.eatTimer > 0) {
      // Big happy open mouth!
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(0, -132, 13, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -136);
      ctx.lineTo(0, -129);
      ctx.moveTo(-10, -128);
      ctx.quadraticCurveTo(0, -122, 10, -128);
      ctx.stroke();
    }

    ctx.restore();
  };

  Renderer.prototype._drawParticles = function (ctx, particles) {
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.kind === 'star') {
        this._drawStarShape(ctx, 0, 0, 5, p.size, p.size * 0.45, p.color);
      } else if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * (1.8 - alpha), p.size * 0.45 * (1.8 - alpha), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  Renderer.prototype._drawStarShape = function (ctx, cx, cy, spikes, outerR, innerR, color) {
    var rot = (Math.PI / 2) * 3;
    var step = Math.PI / spikes;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (var i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    ctx.fill();
  };

  // Honey Pot Score HUD ("Pote de Mel") — purely visual, zero numbers!
  Renderer.prototype._drawHoneyPotHUD = function (ctx, state) {
    var potX = 105;
    var potY = 118;
    var wobble = state.potWobble > 0 ? Math.sin(state.potWobble * 28) * 0.08 * state.potWobble : 0;
    var pulse = state.potWobble > 0 ? 1 + 0.08 * state.potWobble : 1;

    ctx.save();
    ctx.translate(potX, potY);
    ctx.rotate(wobble);
    ctx.scale(pulse, pulse);

    // Soft glowing aura behind pot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(0, 6, 86, 0, Math.PI * 2);
    ctx.fill();

    // Pot jar silhouette (for clipping the rising honey)
    var drawJarPath = function () {
      ctx.beginPath();
      ctx.moveTo(-38, -42);
      ctx.bezierCurveTo(-66, -16, -68, 56, -34, 68);
      ctx.lineTo(34, 68);
      ctx.bezierCurveTo(68, 56, 66, -16, 38, -42);
      ctx.closePath();
    };

    // Empty jar glass background
    drawJarPath();
    ctx.fillStyle = 'rgba(255, 251, 235, 0.85)';
    ctx.fill();

    // Clip to jar interior and fill with golden honey
    ctx.save();
    drawJarPath();
    ctx.clip();

    var fillRatio = Math.max(0, Math.min(1, state.displayedPotFill / 10));
    var jarBottom = 68;
    var jarTop = -40;
    var honeyTopY = jarBottom - (jarBottom - jarTop) * fillRatio;

    if (fillRatio > 0.005) {
      var honeyGrad = ctx.createLinearGradient(0, honeyTopY, 0, jarBottom);
      honeyGrad.addColorStop(0, '#FACC15');
      honeyGrad.addColorStop(0.45, '#F59E0B');
      honeyGrad.addColorStop(1, '#D97706');

      ctx.fillStyle = honeyGrad;
      ctx.beginPath();
      ctx.moveTo(-75, jarBottom + 10);
      ctx.lineTo(-75, honeyTopY);
      // Gentle wavy honey surface
      for (var hx = -75; hx <= 75; hx += 15) {
        var waveY = honeyTopY + Math.sin(state.time * 4 + hx * 0.08) * 3.5;
        ctx.lineTo(hx, waveY);
      }
      ctx.lineTo(75, jarBottom + 10);
      ctx.closePath();
      ctx.fill();

      // Golden shine on honey
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-22, Math.max(honeyTopY + 14, 15), 10, 22, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Jar outline
    drawJarPath();
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Jar rim / lid collar
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 5;
    this._roundRect(ctx, -46, -56, 92, 20, 10);
    ctx.fill();
    ctx.stroke();

    // Cute honey drip over the rim
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(-18, -36, 7, 0, Math.PI * 2);
    ctx.arc(16, -34, 9, 0, Math.PI * 2);
    ctx.fill();

    // Glass reflection
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-34, 12, 34, Math.PI * 0.78, Math.PI * 1.15);
    ctx.stroke();

    // Cute little bee flying near the honey pot!
    var beeX = 62 + Math.cos(state.time * 2.6) * 8;
    var beeY = -44 + Math.sin(state.time * 3.8) * 7;
    ctx.save();
    ctx.translate(beeX, beeY);
    // Wings
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.ellipse(-5, -10, 7, 10, -0.4, 0, Math.PI * 2);
    ctx.ellipse(5, -10, 7, 10, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Body
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-3, -8);
    ctx.lineTo(-3, 8);
    ctx.moveTo(4, -7);
    ctx.lineTo(4, 7);
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    // Visual stars for each completed full pot (no numbers!)
    var maxVisibleStars = Math.min(state.completedPots, 8);
    for (var s = 0; s < maxVisibleStars; s++) {
      var starX = 215 + s * 46;
      var starY = 82 + Math.sin(state.time * 3 + s) * 3;
      this._drawStarShape(ctx, starX, starY, 5, 19, 9, '#FACC15');
      ctx.strokeStyle = '#B45309';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  };

  Renderer.prototype._roundRect = function (ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  Ursinho.Renderer = Renderer;
})(window);
