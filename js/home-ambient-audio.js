(function () {
  "use strict";

  var video = document.querySelector(".hero-video-player video");
  var ambience = document.getElementById("space-ambience");
  if (!video || !ambience) {
    return;
  }

  function syncSoundSettings() {
    ambience.volume = video.volume;
    ambience.muted = video.muted;
  }

  function playAmbience() {
    syncSoundSettings();
    if (video.muted || video.volume === 0) {
      ambience.pause();
      return;
    }

    var playRequest = ambience.play();
    if (playRequest) {
      playRequest.catch(function (error) {
        console.error("The supplied space sound could not start.", error);
      });
    }
  }

  video.addEventListener("play", playAmbience);
  video.addEventListener("pause", function () {
    ambience.pause();
  });
  video.addEventListener("volumechange", function () {
    syncSoundSettings();
    if (video.muted || video.volume === 0) {
      ambience.pause();
    } else if (!video.paused) {
      playAmbience();
    }
  });

  syncSoundSettings();
}());
