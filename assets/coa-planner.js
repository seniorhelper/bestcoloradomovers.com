/* Colorado change-of-address planner (in-state moves). Pure client-side; nothing is sent anywhere
   unless the visitor presses "Send this list with my quote request", which only fills the form notes. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var run = $("coa-run");
  if (!run) { return; }
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function parse(v) { if (!v) { return null; } var p = v.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2], 12); return isNaN(d) ? null : d; }
  function plus(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function short(d) { return MONTHS[d.getMonth()] + " " + d.getDate(); }
  function nice(d) { return short(d) + ", " + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function has(v) { var b = document.querySelector('input[name="coa-has"][value="' + v + '"]'); return !!(b && b.checked); }
  var last = null;

  function build() {
    var msg = $("coa-msg"); msg.textContent = "";
    var move = parse($("coa-date").value);
    if (!move) { msg.textContent = "Enter your move date to build the list."; $("coa-date").focus(); return null; }
    var elec = parse($("coa-elec").value);
    var items = [];
    if (has("mail")) {
      items.push({ d: plus(move, -90), when: "From " + short(plus(move, -90)), title: "USPS: the earliest you can file", body: "The Postal Service accepts a change of address up to 90 days before the move. Online filing carries a $1.25 identity check fee." });
      items.push({ d: plus(move, -14), when: "By " + short(plus(move, -14)), title: "Tell the people who mail you", body: "USPS suggests telling senders at least two weeks before you move. Start with banks, cards, your employer and anything with a due date." });
      items.push({ d: plus(move, 30), when: "By " + short(plus(move, 30)), law: true, title: "USPS: the latest you can file", body: "The online change can be dated up to 30 days after the move. First-Class Mail is then forwarded for 12 months, magazines for 60 days." });
    }
    if (has("license")) {
      items.push({ d: plus(move, 30), when: "By " + short(plus(move, 30)), law: true, title: "Colorado DMV: license or ID address", body: "State law gives you 30 days to tell the DMV your old and new address (C.R.S. 42-2-119). It can be done online in myDMV; no new card is mailed, you print an address label for the back of your card." });
    }
    if (has("vehicle")) {
      items.push({ d: plus(move, 30), when: "With the license", title: "Vehicle registration address", body: "Change it online or at your county motor vehicle office. Your legal address sets which county's registration fees apply, so a move to a new county matters. The DMV says the updated registration arrives by mail in about 10 business days." + (has("county") ? " You marked a new county: confirm the new county's fees and whether it is in the emissions area before renewal." : "") });
    }
    if (has("voter")) {
      if (elec) {
        var e8 = plus(elec, -8);
        items.push({ d: e8, when: "By " + short(e8), law: true, title: "Voter record, to get a mail ballot", body: "Update your address at GoVoteColorado.gov by the 8th day before the " + nice(elec) + " election to have a mail ballot sent to the new address. After that you can still update and vote in person at a voter service and polling center through Election Day." });
      } else {
        items.push({ d: plus(move, 1), when: "Right after", title: "Voter record", body: "Update your address at GoVoteColorado.gov once you live at the new place. Before any election, the cutoff for a mail ballot at the new address is the 8th day before Election Day. Add an election date above to see it as a date." });
      }
    }
    if (has("ssa")) {
      items.push({ d: plus(move, 1), when: "Right after", title: "Social Security and Medicare", body: "Medicare takes your official address from Social Security, so change it once in your my Social Security account." });
    }
    if (has("irs")) {
      items.push({ d: plus(move, 7), when: "First week", title: "IRS", body: "Send Form 8822 to update your home mailing address with the IRS, so notices and refunds find you." });
    }
    if (has("insure")) {
      items.push({ d: plus(move, -7), when: "Before the move", title: "Auto, renters or homeowners insurance", body: "Call before moving day. Auto rates are set by where the car is kept, and a renters or homeowners policy should be in force at the new address on the day your things arrive." });
    }
    if (has("property")) {
      items.push({ d: plus(move, 7), when: "First week", title: "County treasurer and assessor", body: "If you keep property you are leaving, ask the county where it sits to send tax notices to your new mailing address." });
    }
    if (!items.length) { msg.textContent = "Tick at least one item that applies to you."; return null; }
    items.sort(function (a, b) { return a.d - b.d; });
    return { move: move, elec: elec, items: items };
  }

  function render() {
    var r = build(); if (!r) { return; }
    var out = $("coa-out"); out.textContent = ""; out.hidden = false;
    out.appendChild(el("h3", "", "Your change-of-address list"));
    out.appendChild(el("p", "tk-note", "Move date " + nice(r.move) + ". Items marked with a bar have a legal or official cutoff; the rest are good timing. Printed " + nice(new Date()) + "."));
    var ol = el("ol", "tk-list");
    r.items.forEach(function (it) {
      var li = el("li");
      var w = el("div", "tk-when", it.when); w.appendChild(el("small", "", String(it.d.getFullYear())));
      var b = el("div", it.law ? "tk-law" : ""); b.appendChild(el("strong", "", it.title)); b.appendChild(el("p", "", it.body));
      li.appendChild(w); li.appendChild(b); ol.appendChild(li);
    });
    out.appendChild(ol);
    out.appendChild(el("p", "tk-note", "General information, not legal advice. Dates count calendar days from the date you entered. Sources are listed on this page."));
    last = r;
    $("coa-actions").hidden = false;
    out.focus();
  }

  run.addEventListener("click", render);
  $("coa-print").addEventListener("click", function () { if (!last) { render(); } if (last) { window.print(); } });
  $("coa-send").addEventListener("click", function () {
    if (!last) { render(); } if (!last) { return; }
    var lic = has("license") ? "; DMV address by " + iso(plus(last.move, 30)) : "";
    var note = "In-state move on " + iso(last.move) + lic + ". Please quote my Colorado move.";
    var form = document.querySelector("form[data-lead]"); if (!form) { return; }
    var nt = form.elements.notes; if (nt) { nt.value = nt.value ? (nt.value + " | " + note).slice(0, 600) : note.slice(0, 600); }
    var md = form.elements.move_date; if (md && !md.value) { md.value = iso(last.move); }
    var card = $("quote"); if (card) { card.scrollIntoView({ behavior: "smooth", block: "start" }); }
    var nm = form.elements.name; if (nm) { setTimeout(function () { nm.focus({ preventScroll: true }); }, 400); }
    $("coa-sent").hidden = false;
  });
})();
