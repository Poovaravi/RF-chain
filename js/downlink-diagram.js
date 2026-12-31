(function () {
  "use strict";

  var canvas = document.getElementById("downlink-canvas");
  var zones = canvas.querySelectorAll(".downlink-zone");
  var toggle = document.getElementById("downlink-animation-toggle");
  var speedControl = document.getElementById("downlink-signal-speed");
  var speedValue = document.getElementById("downlink-signal-speed-value");

  zones.forEach(function (zone) {
    zone.addEventListener("click", function () {
      zones.forEach(function (item) {
        var isSelected = item === zone;
        item.classList.toggle("is-selected", isSelected);
        if (item.tagName === "BUTTON") {
          item.setAttribute("aria-pressed", String(isSelected));
        }
      });

    });
  });

  function updateSpeed() {
    var speed = Number(speedControl.value);
    canvas.style.setProperty("--downlink-signal-duration", (1.25 / speed).toFixed(2) + "s");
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
