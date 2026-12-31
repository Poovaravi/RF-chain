(function () {
  "use strict";

  var canvas = document.getElementById("uplink-canvas");
  var zones = canvas.querySelectorAll(".uplink-zone");
  var toggle = document.getElementById("uplink-animation-toggle");
  var speedControl = document.getElementById("uplink-signal-speed");
  var speedValue = document.getElementById("uplink-signal-speed-value");

  function selectZone(zone) {
    zones.forEach(function (item) {
      var isSelected = item === zone;
      item.classList.toggle("is-selected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });

  }

  canvas.addEventListener("click", function (event) {
    var target = event.target.closest(".uplink-zone");
    if (!target) {
      target = Array.prototype.find.call(zones, function (zone) {
        var bounds = zone.getBoundingClientRect();
        return event.clientX >= bounds.left &&
          event.clientX <= bounds.right &&
          event.clientY >= bounds.top &&
          event.clientY <= bounds.bottom;
      });
    }

    if (target) {
      selectZone(target);
    }
  });

  function updateSpeed() {
    var speed = Number(speedControl.value);
    canvas.style.setProperty("--uplink-signal-duration", (1.2 / speed).toFixed(2) + "s");
    speedValue.value = parseFloat(speed.toFixed(2)).toString() + "\u00d7";
  }

  toggle.addEventListener("click", function () {
    var isPaused = canvas.classList.toggle("is-paused");
    toggle.setAttribute("aria-pressed", String(isPaused));
    toggle.textContent = isPaused ? "Resume signals" : "Pause signals";
  });

  speedControl.addEventListener("input", updateSpeed);
  updateSpeed();
}());
