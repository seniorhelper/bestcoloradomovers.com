/* On phones and tablets, show the page's tool before the quote form: the form card moves into
   the slot placed right after the tool, and moves back beside the hero on wide screens. */
(function () {
  "use strict";
  var q = document.getElementById("quote"), s = document.getElementById("quote-slot");
  if (!q || !s || !window.matchMedia) { return; }
  var home = q.parentNode, mark = document.createComment("quote-home");
  home.insertBefore(mark, q);
  var mq = window.matchMedia("(max-width:980px)");
  function place() {
    if (mq.matches) { if (q.parentNode !== s) { s.appendChild(q); s.hidden = false; } }
    else if (q.parentNode !== home) { home.insertBefore(q, mark); s.hidden = true; }
  }
  place();
  if (mq.addEventListener) { mq.addEventListener("change", place); } else if (mq.addListener) { mq.addListener(place); }
})();
