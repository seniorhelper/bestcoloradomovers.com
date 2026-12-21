/* Denver to Colorado Springs quote checker: puts up to three written estimates on the same footing
   and shows the most each one could reach under Colorado's 110 percent rule. Uses only the numbers entered. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var run = $("qc-run");
  if (!run) { return; }
  var last = null;
  function num(id) { var v = $(id).value.replace(/[$,\s]/g, ""); if (v === "") { return null; } var n = Number(v); return isFinite(n) && n >= 0 ? n : NaN; }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }

  function read() {
    var rows = [], bad = false;
    for (var i = 1; i <= 3; i++) {
      var name = $("qc-n" + i).value.trim() || ("Quote " + i);
      var rate = num("qc-r" + i), hrs = num("qc-h" + i), trav = num("qc-t" + i), extra = num("qc-x" + i), flat = num("qc-f" + i);
      if ([rate, hrs, trav, extra, flat].some(function (v) { return v !== null && isNaN(v); })) { bad = true; continue; }
      var est;
      if (flat !== null && flat > 0) { est = flat; }
      else if (rate !== null && hrs !== null && rate > 0 && hrs > 0) { est = rate * hrs + (trav || 0) + (extra || 0); }
      else { continue; }
      rows.push({ name: name.slice(0, 40), est: est, cap: est * 1.1, rate: rate, hrs: hrs, flat: flat !== null && flat > 0, drive: num("qc-d" + i) });
    }
    return bad ? "bad" : rows;
  }

  function render() {
    var msg = $("qc-msg"); msg.textContent = "";
    var rows = read();
    if (rows === "bad") { msg.textContent = "Use numbers only, like 165 or 4.5."; return; }
    if (!rows.length) { msg.textContent = "Enter at least one quote: an hourly rate and hours, or a total."; return; }
    var out = $("qc-out"); out.textContent = ""; out.hidden = false;
    out.appendChild(el("h3", "", "Your quotes side by side"));
    var low = rows.reduce(function (a, b) { return b.est < a.est ? b : a; });
    var ol = el("ol", "tk-list");
    rows.forEach(function (r) {
      var li = el("li");
      li.appendChild(el("div", "tk-when", r.name));
      var body = el("div", r === low ? "tk-law" : "");
      body.appendChild(el("strong", "", "Estimate " + money(r.est) + ", at most " + money(r.cap)));
      var note = r.flat ? "Written total as quoted." : (r.hrs + " hours at " + money(r.rate) + " an hour, plus travel and extras.");
      if (!r.flat && r.drive) { note += " The drive is " + r.drive + " of those hours, about " + money(r.drive * r.rate) + "."; }
      body.appendChild(el("p", "", note));
      li.appendChild(body); ol.appendChild(li);
    });
    out.appendChild(ol);
    var words = "Lowest estimate: " + low.name + " at " + money(low.est) + ". Under Colorado's rule a permitted mover can collect at most 10 percent over the written estimate unless you both sign an amendment, so " + money(low.cap) + " is the ceiling on that one.";
    if (rows.length > 1) {
      var hi = rows.reduce(function (a, b) { return b.est > a.est ? b : a; });
      var gap = hi.est - low.est;
      words += " The spread between the lowest and highest is " + money(gap) + ". Before choosing on price, check that each quote has the same crew size, the same hours for loading and unloading, and the same way of counting the I-25 drive and travel to and from the yard.";
    }
    if (rows.some(function (r) { return !r.flat && !r.drive; })) { words += " Tip: ask each company how many of its hours are the drive itself; on this route that is often the line that differs most."; }
    out.appendChild(el("p", "", words));
    last = { rows: rows, low: low };
    $("qc-actions").hidden = false;
    out.focus();
  }

  run.addEventListener("click", render);
  $("qc-send").addEventListener("click", function () {
    if (!last) { render(); } if (!last) { return; }
    var note = "Denver to Colorado Springs move. Comparing " + last.rows.length + " quote(s); lowest so far " + money(last.low.est) + ". Please send a written estimate.";
    var form = document.querySelector("form[data-lead]"); if (!form) { return; }
    var nt = form.elements.notes; if (nt) { nt.value = nt.value ? (nt.value + " | " + note).slice(0, 600) : note.slice(0, 600); }
    var card = $("quote"); if (card) { card.scrollIntoView({ behavior: "smooth", block: "start" }); }
    var nm = form.elements.name; if (nm) { setTimeout(function () { nm.focus({ preventScroll: true }); }, 400); }
    $("qc-sent").hidden = false;
  });
})();
