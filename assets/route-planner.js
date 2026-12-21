/* Coloroute: Denver-to-mountain-town move planner.
   Pass elevations from CDOT's published pass list; chain and traction seasons from CDOT
   (Sept 1 to May 31); Independence Pass seasonal closure per CDOT. No network calls. */
(function () {
  "use strict";
  var root = document.getElementById("route-planner");
  if (!root) { return; }
  var SVGNS = "http://www.w3.org/2000/svg";
  var DENVER = 5280;

  /* points: [name, elevation or null for a named grade, note] */
  var FLOYD = ["Floyd Hill", null, "steep grade CDOT flags for trucks"];
  var GEORGE = ["Georgetown Hill", null, "steep grade CDOT flags for trucks"];
  var EJMT = ["Eisenhower-Johnson Tunnel", 11158, "tunnel approaches, Continental Divide"];
  var VAIL = ["Vail Pass", 10666, "I-70 summit"];
  var BERTHOUD = ["Berthoud Pass", 11315, "US 40 over the Divide"];
  var RABBIT = ["Rabbit Ears Pass", 9426, "US 40 into the Yampa Valley"];
  var INDEP = ["Independence Pass", 12095, "CO 82, seasonal"];

  var DEST = {
    summit: { name: "Summit County (Frisco, Dillon, Silverthorne, Breckenridge)", way: "I-70 west through the tunnel; CO 9 south from Frisco for Breckenridge.", pts: [FLOYD, GEORGE, EJMT], corridors: ["I-70", "CO 9"] },
    vail: { name: "Vail Valley (Vail, Avon, Edwards)", way: "I-70 west through the tunnel and over Vail Pass.", pts: [FLOYD, GEORGE, EJMT, VAIL], corridors: ["I-70"] },
    aspen: { name: "Aspen and Snowmass", way: "I-70 west over Vail Pass and through Glenwood Canyon to Glenwood Springs, then CO 82 south. Independence Pass is a summer-only shortcut.", pts: [FLOYD, GEORGE, EJMT, VAIL, ["Glenwood Canyon", null, "I-70 canyon; check COtrip for closures"]], corridors: ["I-70"], aspen: true },
    winterpark: { name: "Winter Park, Fraser and Granby", way: "I-70 west to Empire, then US 40 north over Berthoud Pass.", pts: [FLOYD, BERTHOUD], corridors: ["I-70", "US 40"] },
    steamboat: { name: "Steamboat Springs", way: "Either US 40 over Berthoud Pass, or I-70 through the tunnel and CO 9 north toward Kremmling; both finish over Rabbit Ears Pass on US 40.", pts: [FLOYD, BERTHOUD, RABBIT], corridors: ["I-70", "US 40"] }
  };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function svg(tag, attrs, text) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) { e.setAttribute(k, attrs[k]); } if (text !== undefined) { e.textContent = text; } return e; }
  function clear(n) { while (n.firstChild) { n.removeChild(n.firstChild); } }
  function fmt(n) { return n.toLocaleString("en-US"); }
  function day(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function nice(d) { return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); }
  function memorialDay(y) { var d = new Date(y, 5, 0); while (d.getDay() !== 1) { d.setDate(d.getDate() - 1); } return d; }

  function season(d) {
    var m = d.getMonth() + 1;
    return (m >= 9 || m <= 5) ? "winter" : "summer";
  }
  function independence(d) {
    var y = d.getFullYear(), md = memorialDay(y), m = d.getMonth() + 1;
    if (m >= 11 || d < day(md, -7)) { return "closed"; }
    if (d < day(md, 7) || (m === 10)) { return "edge"; }
    return "open";
  }

  function profile(box, pts) {
    clear(box);
    var real = pts.filter(function (p) { return p[1]; });
    var W = Math.round(Math.max(300, Math.min(640, box.clientWidth || 640))), H = 230, pad = 34;
    var top = 12500, base = 5000;
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-labelledby": "rp-svg-t" });
    s.appendChild(svg("title", { id: "rp-svg-t" }, "Elevation profile: Denver at " + fmt(DENVER) + " feet, highest point " + fmt(Math.max.apply(null, real.map(function (p) { return p[1]; }))) + " feet."));
    function y(v) { return H - pad - (v - base) / (top - base) * (H - pad * 2); }
    [6000, 8000, 10000, 12000].forEach(function (g) {
      s.appendChild(svg("line", { x1: 44, x2: W - 10, y1: y(g), y2: y(g), stroke: "#dbe8d8", "stroke-width": 1 }));
      s.appendChild(svg("text", { x: 2, y: y(g) + 4, "font-size": 11, fill: "#4f5d51" }, fmt(g)));
    });
    var xs = [], vals = [DENVER].concat(real.map(function (p) { return p[1]; }));
    var labels = ["Denver"].concat(real.map(function (p) { return p[0].replace(" Pass", "").replace("Eisenhower-Johnson Tunnel", "Tunnel"); }));
    for (var i = 0; i < vals.length; i++) { xs.push(60 + i * ((W - 100) / Math.max(vals.length - 1, 1))); }
    var d = "M" + xs[0] + " " + y(vals[0]);
    for (var j = 1; j < vals.length; j++) { var mx = (xs[j - 1] + xs[j]) / 2; d += " C" + mx + " " + y(vals[j - 1]) + " " + mx + " " + y(vals[j]) + " " + xs[j] + " " + y(vals[j]); }
    var area = d + " L" + xs[xs.length - 1] + " " + (H - pad) + " L" + xs[0] + " " + (H - pad) + " Z";
    s.appendChild(svg("path", { d: area, fill: "#eef6ec" }));
    s.appendChild(svg("path", { d: d, fill: "none", stroke: "#2f6b3a", "stroke-width": 3 }));
    for (var k = 0; k < vals.length; k++) {
      s.appendChild(svg("circle", { cx: xs[k], cy: y(vals[k]), r: 5, fill: k ? "#2f6b3a" : "#18241a" }));
      s.appendChild(svg("text", { x: xs[k], y: y(vals[k]) - 10, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#18241a" }, fmt(vals[k])));
      s.appendChild(svg("text", { x: xs[k], y: H - 12, "text-anchor": "middle", "font-size": 11, fill: "#4f5d51" }, labels[k]));
    }
    box.appendChild(s);
  }

  var last = null;
  function run() {
    var msg = $("rp-msg"); msg.textContent = "";
    var key = $("rp-dest").value, dv = $("rp-date").value;
    if (!key) { msg.textContent = "Pick where you are moving."; $("rp-dest").focus(); return; }
    if (!dv) { msg.textContent = "Add your move date, even a rough one."; $("rp-date").focus(); return; }
    var dest = DEST[key], date = new Date(dv + "T12:00:00");
    var access = Array.prototype.map.call(root.querySelectorAll("input[name=rp-access]:checked"), function (c) { return c.value; });
    var out = $("rp-out"); clear(out); out.hidden = false;

    out.appendChild(el("h3", "", "Denver to " + dest.name.replace(/ \(.*\)$/, "")));
    out.appendChild(el("p", "rp-way", dest.way));
    var fig = el("div", "rp-profile"); out.appendChild(fig); out.hidden = false; profile(fig, dest.pts);

    var ol = el("ol", "rp-stops");
    dest.pts.forEach(function (p) {
      var li = el("li"); li.appendChild(el("strong", "", p[0]));
      li.appendChild(document.createTextNode(p[1] ? ": " + fmt(p[1]) + " ft, " + p[2] : ": " + p[2]));
      ol.appendChild(li);
    });
    out.appendChild(ol);

    var cards = el("div", "rp-cards");
    function card(cls, h, lines) { var c = el("div", "rp-card " + cls); c.appendChild(el("h4", "", h)); lines.forEach(function (t) { c.appendChild(el("p", "", t)); }); cards.appendChild(c); }
    var sea = season(date);
    if (sea === "winter") {
      card("rp-cold", "Chain season on " + nice(date), [
        "Your date falls between September 1 and May 31. Commercial trucks must carry chains on " + dest.corridors.join(" and ") + ", and put them on when CDOT activates the chain law.",
        "Your own car: the Traction Law is in effect on I-70 between Dotsero and Morrison. Tires need 3/16-inch tread and a winter, all-weather or M+S rating, or carry chains or an approved traction device. All-wheel drive does not exempt you."
      ]);
    } else {
      card("rp-warm", "Outside chain season on " + nice(date), [
        "June through August sits outside CDOT's September 1 to May 31 chain and Traction Law season. Mountain weather still changes quickly, so check COtrip the night before and the morning of the move.",
        "Book early: summer is the easiest season on the passes and a busy one for movers."
      ]);
    }
    if (dest.aspen) {
      var ind = independence(date);
      card(ind === "closed" ? "rp-cold" : "rp-warm", "Independence Pass (" + fmt(12095) + " ft)", [
        ind === "closed" ? "Closed for the winter on your date. CDOT typically reopens it around Memorial Day weekend, weather permitting, and sends Denver traffic to Aspen by way of I-70 and Glenwood Springs." :
        ind === "edge" ? "Your date is close to the seasonal closing or opening. Do not plan around it; CDOT closed it for the 2026-27 winter on November 3, 2026." :
        "Usually open in summer, but it is a narrow, high road. Ask the moving company which route its truck will take; most estimates assume Glenwood Springs."
      ]);
    }
    var flags = access.length;
    card(flags >= 2 ? "rp-cold" : "rp-warm", "Last mile: " + (flags >= 2 ? "expect a shuttle conversation" : flags === 1 ? "mention it in your request" : "no obvious shuttle signs"), [
      flags >= 2 ? "Two or more of the road signs you ticked usually mean at least one company will plan a smaller shuttle vehicle for the last stretch. Get it itemized on the estimate." :
      flags === 1 ? "One sign on its own may be fine for a moving truck, but say so up front and send a photo of the approach." :
      "Still send one photo of the approach and one of the top. Descriptions that are too optimistic cause most moving-day surprises."
    ]);
    out.appendChild(cards);

    var plan = el("ul", "rp-plan");
    [[day(date, -21), "Get the HOA or building move rules in writing: truck parking, move hours, elevator, certificate of insurance."],
     [day(date, -14), "Pick a backup date and ask each company what a weather delay does to the schedule and the price."],
     [day(date, -7), "Check your car's tire tread" + (sea === "winter" ? " against the Traction Law" : "") + " and pack a car bag: medications, documents, chargers, pet supplies."],
     [day(date, -1), "Evening: check COtrip for the corridor, closures and chain or traction law status."],
     [date, "Morning: check COtrip again before the truck leaves, and keep your phone on for the crew."]
    ].forEach(function (r) { var li = el("li"); li.appendChild(el("b", "", nice(r[0]))); li.appendChild(document.createTextNode(" " + r[1])); plan.appendChild(li); });
    out.appendChild(el("h4", "", "Your dated plan"));
    out.appendChild(plan);

    last = { dest: dest.name.replace(/ \(.*\)$/, ""), date: dv, top: Math.max.apply(null, dest.pts.filter(function (p) { return p[1]; }).map(function (p) { return p[1]; })), season: sea, access: access };
    $("rp-actions").hidden = false;
    out.focus();
  }
  $("rp-run").addEventListener("click", run);

  var ACC = { switchbacks: "switchbacks", gravel: "gravel or unplowed road", steep: "steep grade", turn: "no truck turnaround", low: "low branches, wires or weight-limited bridge", hoa: "HOA limits big trucks" };
  $("rp-send").addEventListener("click", function () {
    if (!last) { run(); } if (!last) { return; }
    var note = "Mountain move planner: Denver to " + last.dest + " on " + last.date + "; highest point " + fmt(last.top) + " ft; " +
      (last.season === "winter" ? "chain season" : "summer") + "; access: " + (last.access.length ? last.access.map(function (a) { return ACC[a]; }).join(", ") : "nothing flagged") + ".";
    var form = document.querySelector("form[data-lead]"); if (!form) { return; }
    var n = form.elements.notes; if (n) { n.value = n.value ? (n.value + " | " + note).slice(0, 600) : note.slice(0, 600); }
    var md = form.elements.move_date; if (md && !md.value) { md.value = last.date; }
    var card = document.getElementById("quote"); if (card) { card.scrollIntoView({ behavior: "smooth", block: "start" }); }
    var nm = form.elements.name; if (nm) { setTimeout(function () { nm.focus({ preventScroll: true }); }, 400); }
    $("rp-sent").hidden = false;
  });
  $("rp-print").addEventListener("click", function () { window.print(); });
})();
