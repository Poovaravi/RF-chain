// Keep the navigation highlight in sync with the section currently in view.
(function () {
  "use strict";

  var navLinks = document.querySelectorAll(".nav-link");
  var sections = Array.prototype.map.call(navLinks, function (link) {
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) !== "#") {
      return null;
    }
    return document.querySelector(href);
  }).filter(Boolean);
  var scrollPending = false;

  function setCurrentSection(sectionId) {
    navLinks.forEach(function (link) {
      var isCurrent = link.getAttribute("href") === "#" + sectionId;
      link.classList.toggle("is-current", isCurrent);

      if (isCurrent) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateCurrentSection() {
    var marker = window.scrollY + window.innerHeight * 0.45;
    var currentSection = sections[0];

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) {
        currentSection = section;
      }
    });

    if (currentSection) {
      setCurrentSection(currentSection.id);
    }

    scrollPending = false;
  }

  function requestSectionUpdate() {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(updateCurrentSection);
    }
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setCurrentSection(link.getAttribute("href").slice(1));
    });
  });

  window.addEventListener("scroll", requestSectionUpdate, { passive: true });
  window.addEventListener("resize", requestSectionUpdate);
  window.addEventListener("hashchange", requestSectionUpdate);
  updateCurrentSection();
}());
