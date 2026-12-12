(function (global) {
  'use strict';

  var Ursinho = (global.UrsinhoGame = global.UrsinhoGame || {});

  function InputHandler(canvas, soundEngine) {
    this.canvas = canvas;
    this.soundEngine = soundEngine;
    this.keys = {
      left: false,
      right: false
    };
    this.pointer = {
      active: false,
      side: 0 // -1 left, 1 right, 0 none
    };
    this.gamepadDir = 0;

    this._bindEvents();
  }

  InputHandler.prototype._bindEvents = function () {
    var self = this;

    global.addEventListener('keydown', function (e) {
      self.soundEngine.unlock();

      var code = e.code || '';
      var keyCode = e.keyCode || e.which || 0;

      if (code === 'ArrowLeft' || code === 'KeyA' || keyCode === 37 || keyCode === 65) {
        self.keys.left = true;
        e.preventDefault();
      } else if (code === 'ArrowRight' || code === 'KeyD' || keyCode === 39 || keyCode === 68) {
        self.keys.right = true;
        e.preventDefault();
      } else if (keyCode === 10009 || keyCode === 10182) {
        // Samsung Tizen TV Return (10009) or Exit (10182)
        try {
          if (global.tizen && global.tizen.application) {
            global.tizen.application.getCurrentApplication().exit();
          }
        } catch (err) {
          // Ignore outside Tizen environment
        }
      }
    });

    global.addEventListener('keyup', function (e) {
      var code = e.code || '';
      var keyCode = e.keyCode || e.which || 0;

      if (code === 'ArrowLeft' || code === 'KeyA' || keyCode === 37 || keyCode === 65) {
        self.keys.left = false;
      } else if (code === 'ArrowRight' || code === 'KeyD' || keyCode === 39 || keyCode === 68) {
        self.keys.right = false;
      }
    });

    global.addEventListener('blur', function () {
      self.keys.left = false;
      self.keys.right = false;
      self.pointer.active = false;
      self.pointer.side = 0;
    });

    function updatePointerSide(clientX) {
      var rect = self.canvas.getBoundingClientRect();
      var mid = rect.left + rect.width / 2;
      self.pointer.side = clientX < mid ? -1 : 1;
    }

    this.canvas.addEventListener('pointerdown', function (e) {
      self.soundEngine.unlock();
      self.pointer.active = true;
      updatePointerSide(e.clientX);
    });

    this.canvas.addEventListener('pointermove', function (e) {
      if (self.pointer.active) {
        updatePointerSide(e.clientX);
      }
    });

    function clearPointer() {
      self.pointer.active = false;
      self.pointer.side = 0;
    }

    global.addEventListener('pointerup', clearPointer);
    global.addEventListener('pointercancel', clearPointer);
  };

  InputHandler.prototype._pollGamepad = function () {
    this.gamepadDir = 0;
    if (!global.navigator || typeof global.navigator.getGamepads !== 'function') {
      return;
    }

    var gamepads;
    try {
      gamepads = global.navigator.getGamepads();
    } catch (e) {
      return;
    }
    if (!gamepads) {
      return;
    }

    for (var i = 0; i < gamepads.length; i++) {
      var gp = gamepads[i];
      if (!gp) {
        continue;
      }

      var axisX = gp.axes && gp.axes.length > 0 ? gp.axes[0] : 0;
      var dpadLeft = gp.buttons && gp.buttons[14] && gp.buttons[14].pressed;
      var dpadRight = gp.buttons && gp.buttons[15] && gp.buttons[15].pressed;

      if (dpadLeft || axisX < -0.25) {
        this.gamepadDir = -1;
        this.soundEngine.unlock();
        return;
      }
      if (dpadRight || axisX > 0.25) {
        this.gamepadDir = 1;
        this.soundEngine.unlock();
        return;
      }
    }
  };

  // Returns -1 (left), 0 (idle), or 1 (right)
  InputHandler.prototype.getDirection = function () {
    this._pollGamepad();

    var dir = 0;
    if (this.keys.left) {
      dir -= 1;
    }
    if (this.keys.right) {
      dir += 1;
    }
    if (dir === 0 && this.gamepadDir !== 0) {
      dir = this.gamepadDir;
    }
    if (dir === 0 && this.pointer.active) {
      dir = this.pointer.side;
    }
    return dir;
  };

  Ursinho.InputHandler = InputHandler;
})(window);
