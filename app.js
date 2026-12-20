/* Gator's Taxi Dispatch — Enid, OK — By Julissa and Ronnie Harvey
   Demo Mode only. All data is fictional and stored in this browser (localStorage). */
(function () {
  "use strict";
  var KEY = "gatorsDispatchDemo.v1";
  var SENIOR_KEY = "gatorsDispatchSenior";
  var FLOW = ["Quote", "Reserved", "Confirmed", "Assigned", "Dispatched", "En Route", "On Board", "Complete"];
  var SOURCES = ["Phone call", "Website booking link", "Hotel front desk", "Corporate account", "Partner company"];
  var DAY_START = 5 * 60, DAY_END = 24 * 60;
  var PUBLIC_BOOKING_LINK = "https://htmlpreview.github.io/?https://github.com/wayneharvey3899-maker/gators-taxi-dispatch-demo/blob/main/index.html#booking";

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function addDays(s, n) { var p = s.split("-").map(Number); var d = new Date(p[0], p[1] - 1, p[2] + n); return iso(d); }
  function todayISO() { return iso(new Date()); }
  function fmtDate(s) { var p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }); }
  function toMin(t) { var p = (t || "00:00").split(":").map(Number); return p[0] * 60 + p[1]; }
  function fmtTime(m) { var h = Math.floor(m / 60) % 24, mm = m % 60, ap = h >= 12 ? "PM" : "AM", hh = h % 12 || 12; return hh + ":" + pad(mm) + " " + ap; }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toFixed(2); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function pillClass(st) { return st.toLowerCase().replace(/[^a-z]/g, ""); }

  var RATES = {
    hourly: 55, hourlyMin: 2,
    transferBase: 12, transferPerMile: 2.25,
    zones: [
      { id: "core", name: "Enid city core", fee: 10 },
      { id: "enid", name: "Greater Enid", fee: 16 },
      { id: "vance", name: "Vance AFB area", fee: 20 },
      { id: "county", name: "Garfield County towns", fee: 38 },
      { id: "okc", name: "Oklahoma City / OKC airport", fee: 145 },
      { id: "tul", name: "Tulsa / Tulsa airport", fee: 175 }
    ],
    sources: { "Phone call": 1.0, "Website booking link": 0.95, "Hotel front desk": 1.0, "Corporate account": 0.9, "Partner company": 1.1 },
    sourceLabels: { "Phone call": "Standard rate", "Website booking link": "5% online booking discount", "Hotel front desk": "Standard rate (hotel billed monthly)", "Corporate account": "10% corporate account discount", "Partner company": "10% partner handling fee" }
  };

  function seed() {
    var t = todayISO(), tm = addDays(t, 1);
    return {
      role: "admin",
      seq: 1012,
      vehicles: [
        { id: "V1", name: "Sedan 1", type: "Sedan", seats: 4 },
        { id: "V2", name: "SUV 2", type: "SUV", seats: 6 },
        { id: "V3", name: "Van 3 (accessible)", type: "Van (wheelchair accessible)", seats: 5 }
      ],
      team: [
        { name: "Demo Admin Jordan", role: "Admin" },
        { name: "Demo Driver Ray", role: "Driver" },
        { name: "Demo Driver Casey", role: "Driver" },
        { name: "Demo Driver Morgan", role: "Driver" },
        { name: "Demo Viewer Sam", role: "Viewer" }
      ],
      trips: [
        { id: "GT-1001", client: "Sample Rider Alice", phone: "580-555-0101", pickup: "2100 block W Owen K Garriott Rd, Enid", dropoff: "Integris Bass Baptist Health Center, Enid", date: t, start: "08:00", dur: 30, pax: 1, status: "Complete", vehicle: "V1", driver: "Demo Driver Ray", pricing: "transfer", source: "Phone call", miles: 4, paid: true },
        { id: "GT-1002", client: "Sample Rider Ben", phone: "580-555-0102", pickup: "Downtown Enid", dropoff: "Will Rogers World Airport (OKC)", date: t, start: "09:30", dur: 150, pax: 2, status: "On Board", vehicle: "V2", driver: "Demo Driver Casey", pricing: "zone", source: "Website booking link", zone: "okc", airport: { flight: "SM 412", airline: "Sample Air", airport: "OKC", dir: "Drop-off for departure", sched: "12:40 PM", status: "On time", terminal: "Main Terminal", gate: "B7", bags: "—" } },
        { id: "GT-1003", client: "Sample Rider Carla", phone: "580-555-0103", pickup: "Will Rogers World Airport (OKC)", dropoff: "Hotel near I-35 & W Garriott Rd, Enid", date: t, start: "13:00", dur: 150, pax: 1, status: "Confirmed", vehicle: "V2", driver: "Demo Driver Casey", pricing: "zone", source: "Hotel front desk", zone: "okc", airport: { flight: "SM 587", airline: "Sample Air", airport: "OKC", dir: "Pickup on arrival", sched: "1:15 PM", status: "Delayed 20 min (sample)", terminal: "Main Terminal", gate: "A12", bags: "Carousel 3" } },
        { id: "GT-1004", client: "Sample Business Dana", phone: "580-555-0104", pickup: "Enid Event Center", dropoff: "Hourly: Enid & Vance AFB stops", date: t, start: "14:00", dur: 180, pax: 3, status: "Assigned", vehicle: "V3", driver: "Demo Driver Morgan", pricing: "hourly", source: "Corporate account", hours: 3 },
        { id: "GT-1005", client: "Sample Rider Eli", phone: "580-555-0105", pickup: "Chisholm Trail Expo area, Enid", dropoff: "Enid Woodring Regional Airport area", date: t, start: "16:30", dur: 30, pax: 2, status: "Quote", vehicle: "", driver: "", pricing: "transfer", source: "Phone call", miles: 6 },
        { id: "GT-1006", client: "Sample Rider Fay", phone: "580-555-0106", pickup: "Northern Oklahoma College, Enid", dropoff: "Vance AFB Visitor Center", date: tm, start: "07:30", dur: 45, pax: 1, status: "Reserved", vehicle: "", driver: "", pricing: "zone", source: "Website booking link", zone: "vance" },
        { id: "GT-1007", client: "Sample Rider Gus", phone: "580-555-0107", pickup: "Tulsa International Airport (TUL)", dropoff: "Enid", date: tm, start: "11:00", dur: 180, pax: 2, status: "Quote", vehicle: "", driver: "", pricing: "zone", source: "Partner company", zone: "tul", airport: { flight: "DM 233", airline: "Demo Air", airport: "TUL", dir: "Pickup on arrival", sched: "11:20 AM", status: "Scheduled (sample)", terminal: "Main Terminal", gate: "14", bags: "Carousel 2" } },
        { id: "GT-1008", client: "Sample Rider Hana", phone: "580-555-0108", pickup: "Enid", dropoff: "Waukomis, OK", date: tm, start: "15:00", dur: 60, pax: 1, status: "Confirmed", vehicle: "V1", driver: "Demo Driver Ray", pricing: "zone", source: "Phone call", zone: "county" }
      ],
      partners: [
        { id: "P1", name: "Sample Partner Rides (Enid)", area: "Enid & Garfield County", system: "Dispatch system A" },
        { id: "P2", name: "Sample Metro Cars (Oklahoma City)", area: "OKC airport transfers", system: "Dispatch system B" },
        { id: "P3", name: "Sample Plains Shuttle (Tulsa)", area: "Tulsa airport transfers", system: "Dispatch system C" }
      ],
      sent: [],
      inbox: [
        { id: "PT-501", from: "Sample Metro Cars (Oklahoma City)", client: "Sample Guest Ira", pickup: "Will Rogers World Airport (OKC)", dropoff: "Enid", date: tm, start: "18:00", dur: 150, offer: 120, state: "pending" },
        { id: "PT-502", from: "Sample Partner Rides (Enid)", client: "Sample Guest Jo", pickup: "Enid", dropoff: "Ponca City, OK", date: addDays(t, 2), start: "10:00", dur: 120, offer: 85, state: "pending" }
      ]
    };
  }

  var state;
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.trips && s.vehicles) return s; } catch (e) {}
    return seed();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  state = load();

  var ui = { tripDate: todayISO(), fleetDate: todayISO(), priceMode: "hourly", calMonth: null, calDay: todayISO(), docTrip: null, docType: "confirmation" };

  function toast(msg, err) {
    var t = $("toast"); t.textContent = msg; t.className = "toast show" + (err ? " err" : "");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.className = "toast"; t.textContent = ""; }, 4500);
  }
  function role() { return state.role || "admin"; }
  function isAdmin() { return role() === "admin"; }
  function canDrive(trip) { return role() === "driver" && trip.driver === "Demo Driver Ray"; }
  function vehicle(id) { for (var i = 0; i < state.vehicles.length; i++) if (state.vehicles[i].id === id) return state.vehicles[i]; return null; }
  function tripById(id) { for (var i = 0; i < state.trips.length; i++) if (state.trips[i].id === id) return state.trips[i]; return null; }
  function activeTrip(t) { return t.status !== "Cancelled" && t.status !== "No Show" && t.status !== "Farmed Out"; }

  // ---------- pricing ----------
  function priceTrip(t) {
    var lines = [], total = 0;
    if (t.pricing === "hourly") {
      var h = Math.max(RATES.hourlyMin, t.hours || Math.ceil(t.dur / 60));
      total = h * RATES.hourly; lines.push(h + " hr x " + money(RATES.hourly) + "/hr (hourly, " + RATES.hourlyMin + " hr minimum)");
    } else if (t.pricing === "zone") {
      var z = RATES.zones.filter(function (x) { return x.id === (t.zone || "enid"); })[0] || RATES.zones[1];
      total = z.fee; lines.push("Geo-fenced zone: " + z.name + " flat " + money(z.fee));
    } else {
      var mi = t.miles || 5;
      total = RATES.transferBase + mi * RATES.transferPerMile; lines.push("Transfer: " + money(RATES.transferBase) + " base + " + mi + " mi x " + money(RATES.transferPerMile));
    }
    var mult = RATES.sources[t.source] == null ? 1 : RATES.sources[t.source];
    if (t.pricing === "source" || mult !== 1) { lines.push("Source: " + t.source + " (" + (RATES.sourceLabels[t.source] || "Standard rate") + ")"); total = total * mult; }
    return { total: Math.round(total * 100) / 100, lines: lines };
  }

  // ---------- fleet / double-booking ----------
  function conflicts(vehicleId, date, start, dur, ignoreTripId) {
    var s = toMin(start), e = s + Number(dur);
    return state.trips.filter(function (t) {
      if (t.vehicle !== vehicleId || t.date !== date || t.id === ignoreTripId || !activeTrip(t)) return false;
      var ts = toMin(t.start), te = ts + Number(t.dur);
      return s < te && ts < e;
    });
  }
  function assignVehicle(tripId, vehicleId) {
    var t = tripById(tripId); if (!t) return { ok: false, msg: "Trip not found." };
    if (!isAdmin()) return { ok: false, msg: "Only Admin can assign vehicles." };
    if (!vehicleId) { t.vehicle = ""; t.driver = ""; save(); return { ok: true, msg: "Vehicle cleared from " + t.id + "." }; }
    var c = conflicts(vehicleId, t.date, t.start, t.dur, t.id);
    if (c.length) {
      var v = vehicle(vehicleId), o = c[0];
      return { ok: false, msg: "Double-booking blocked: " + v.name + " already has " + o.id + " from " + fmtTime(toMin(o.start)) + " to " + fmtTime(toMin(o.start) + Number(o.dur)) + " on " + fmtDate(t.date) + "." };
    }
    t.vehicle = vehicleId;
    var idx = state.vehicles.indexOf(vehicle(vehicleId));
    t.driver = ["Demo Driver Ray", "Demo Driver Casey", "Demo Driver Morgan"][idx] || "Demo Driver (unassigned pool)";
    if (FLOW.indexOf(t.status) > -1 && FLOW.indexOf(t.status) < FLOW.indexOf("Assigned")) t.status = "Assigned";
    save();
    return { ok: true, msg: vehicle(vehicleId).name + " assigned to " + t.id + "." };
  }

  // ---------- status ----------
  function nextStatus(t) { var i = FLOW.indexOf(t.status); return i > -1 && i < FLOW.length - 1 ? FLOW[i + 1] : null; }
  function advance(tripId) {
    var t = tripById(tripId); if (!t) return;
    if (!(isAdmin() || canDrive(t))) { toast(role() === "viewer" ? "Viewer role is read-only." : "Drivers can only update their own trips.", true); return; }
    var n = nextStatus(t); if (!n) return;
    if (n === "Assigned" && !t.vehicle) { toast("Assign a vehicle to " + t.id + " before marking it Assigned.", true); return; }
    t.status = n; if (n === "Complete") t.completedAt = new Date().toISOString();
    save(); renderAll(); toast(t.id + " moved to " + n + ".");
  }
  function cancelTrip(tripId) {
    var t = tripById(tripId); if (!t) return;
    if (!isAdmin()) { toast("Only Admin can cancel trips.", true); return; }
    t.status = "Cancelled"; save(); renderAll(); toast(t.id + " cancelled. Its vehicle time is free again.");
  }

  // ---------- render helpers ----------
  function flowHtml(t) {
    var i = FLOW.indexOf(t.status), ended = t.status === "Cancelled" || t.status === "No Show" || t.status === "Farmed Out";
    return '<div class="flow" aria-label="Status flow">' + FLOW.map(function (s, k) {
      var c = ended ? "" : (k < i ? "done" : (k === i ? "cur" : ""));
      return '<span class="' + c + '">' + s + "</span>";
    }).join("") + (ended ? '<span class="skip">' + esc(t.status) + "</span>" : "") + "</div>";
  }
  function airportHtml(a) {
    return '<div class="airport-box"><b>Airport mode &bull; ' + esc(a.dir) + '</b> <span class="hint">(sample flight data)</span><div class="airport-grid">' +
      "<div><small>Flight</small><b>" + esc(a.flight) + "</b><br><span class='hint'>" + esc(a.airline) + " &bull; " + esc(a.airport) + "</span></div>" +
      "<div><small>Flight status</small><b>" + esc(a.status) + "</b><br><span class='hint'>Sched. " + esc(a.sched) + "</span></div>" +
      "<div><small>Terminal</small><b>" + esc(a.terminal) + "</b></div>" +
      "<div><small>Gate</small><b>" + esc(a.gate) + "</b></div>" +
      "<div><small>Baggage claim</small><b>" + esc(a.bags) + "</b></div>" +
      "</div></div>";
  }
  function dateOptions(sel) {
    var ds = {}; state.trips.forEach(function (t) { ds[t.date] = 1; }); ds[todayISO()] = 1; ds[addDays(todayISO(), 1)] = 1;
    var keys = Object.keys(ds).sort();
    return '<option value="">All dates</option>' + keys.map(function (d) { return '<option value="' + d + '"' + (d === sel ? " selected" : "") + ">" + fmtDate(d) + (d === todayISO() ? " (today)" : "") + "</option>"; }).join("");
  }

  // ---------- tabs ----------
  function showTab(name) {
    var btns = document.querySelectorAll("#tabs button");
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", btns[i].getAttribute("data-tab") === name);
    var secs = document.querySelectorAll("main .tab");
    for (var j = 0; j < secs.length; j++) secs[j].classList.toggle("active", secs[j].id === "tab-" + name);
    try { history.replaceState(null, "", "#" + name); } catch (e) {}
    window.scrollTo(0, 0);
  }

  // ---------- role ----------
  function applyRole() {
    var r = role();
    $("roleSelect").value = r;
    $("roleNote").textContent = r === "admin" ? "Full access to every screen." : r === "driver" ? "Sees own trips; can move own trip status forward." : "Read-only view of everything.";
    var forms = ["newTripCard", "addVehicleCard"];
    forms.forEach(function (id) { var el = $(id); if (el) el.style.display = r === "admin" ? "" : "none"; });
    $("addMemberForm").style.display = r === "admin" ? "" : "none";
    $("resetDemo").style.display = r === "admin" ? "" : "none";
    $("docPaid").style.display = r === "admin" ? "" : "none";
  }

  // ---------- home ----------
  function renderHome() {
    var t = todayISO();
    var todays = state.trips.filter(function (x) { return x.date === t && activeTrip(x); });
    var open = state.trips.filter(function (x) { return activeTrip(x) && x.status !== "Complete"; });
    var quotes = state.trips.filter(function (x) { return x.status === "Quote"; });
    var done = state.trips.filter(function (x) { return x.status === "Complete"; });
    var k = [[todays.length, "Trips today"], [open.length, "Open trips"], [quotes.length, "Quotes waiting"], [state.vehicles.length, "Vehicles"], [done.length, "Completed"]];
    $("homeKpis").innerHTML = k.map(function (x) { return '<div class="kpi"><b>' + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("");
  }

  // ---------- trips ----------
  function renderTrips() {
    $("flowLegend").textContent = FLOW.join("  >  ");
    $("tripDate").innerHTML = dateOptions(ui.tripDate);
    var sf = $("tripStatusFilter");
    if (!sf.options.length || sf.options.length === 1) sf.innerHTML = '<option value="">All statuses</option>' + FLOW.concat(["Cancelled", "Farmed Out"]).map(function (s) { return "<option>" + s + "</option>"; }).join("");
    var stF = sf.value;
    var list = state.trips.filter(function (t) {
      if (ui.tripDate && t.date !== ui.tripDate) return false;
      if (stF && t.status !== stF) return false;
      if (role() === "driver" && t.driver !== "Demo Driver Ray") return false;
      return true;
    }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    if (role() === "driver") list.length || 0;
    var html = "";
    if (role() === "driver") html += '<p class="hint">Driver view: showing only trips assigned to Demo Driver Ray.</p>';
    if (!list.length) html += '<div class="card"><p>No trips match this view.</p></div>';
    list.forEach(function (t) {
      var v = vehicle(t.vehicle);
      var p = priceTrip(t);
      var n = nextStatus(t);
      var canAdv = (isAdmin() || canDrive(t)) && n && activeTrip(t);
      var vehOpts = '<option value="">— Unassigned —</option>' + state.vehicles.map(function (vv) {
        var c = conflicts(vv.id, t.date, t.start, t.dur, t.id);
        return '<option value="' + vv.id + '"' + (vv.id === t.vehicle ? " selected" : "") + ">" + esc(vv.name) + (c.length && vv.id !== t.vehicle ? " (busy " + fmtTime(toMin(c[0].start)) + ")" : "") + "</option>";
      }).join("");
      html += '<div class="ride trip" data-trip="' + t.id + '"><div class="top"><span class="title">' + t.id + " &bull; " + esc(t.client) + '</span><span class="pill ' + pillClass(t.status) + '">' + esc(t.status) + "</span></div>" +
        '<div class="meta">' + fmtDate(t.date) + " &bull; " + fmtTime(toMin(t.start)) + " – " + fmtTime(toMin(t.start) + Number(t.dur)) + " &bull; " + t.pax + " passenger" + (t.pax > 1 ? "s" : "") + "</div>" +
        '<div class="meta"><b>From:</b> ' + esc(t.pickup) + "<br><b>To:</b> " + esc(t.dropoff) + "</div>" +
        '<div class="meta"><b>Vehicle:</b> ' + (v ? esc(v.name) : "Unassigned") + " &bull; <b>Driver:</b> " + esc(t.driver || "—") + " &bull; <b>Fare:</b> " + money(p.total) + " &bull; <b>Source:</b> " + esc(t.source) + (t.partner ? " &bull; <b>Partner:</b> " + esc(t.partner) : "") + "</div>" +
        flowHtml(t) + (t.airport ? airportHtml(t.airport) : "") +
        '<div class="acts">' +
        (canAdv ? '<button class="sm go" data-advance="' + t.id + '">Move to ' + n + "</button>" : "") +
        (isAdmin() && activeTrip(t) && t.status !== "Complete" ? '<label class="hint">Vehicle <select data-assign="' + t.id + '" aria-label="Assign vehicle for ' + t.id + '">' + vehOpts + "</select></label>" : "") +
        (isAdmin() && activeTrip(t) && t.status !== "Complete" ? '<button class="sm bad" data-cancel="' + t.id + '">Cancel</button>' : "") +
        '<button class="sm" data-doc="' + t.id + '">Documents</button>' +
        "</div></div>";
    });
    $("tripList").innerHTML = html;
  }

  // ---------- airport ----------
  function renderAirport() {
    var list = state.trips.filter(function (t) { return t.airport; }).sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    $("airportList").innerHTML = list.length ? list.map(function (t) {
      var v = vehicle(t.vehicle);
      return '<div class="card"><div class="head-row"><b>' + t.id + " &bull; " + esc(t.client) + '</b><span class="pill ' + pillClass(t.status) + '">' + esc(t.status) + "</span></div>" +
        '<div class="meta">' + fmtDate(t.date) + " &bull; Pickup " + fmtTime(toMin(t.start)) + " &bull; " + esc(t.pickup) + " &rarr; " + esc(t.dropoff) + "</div>" +
        '<div class="meta">Vehicle: ' + (v ? esc(v.name) : "Unassigned") + " &bull; Driver: " + esc(t.driver || "—") + "</div>" + airportHtml(t.airport) + "</div>";
    }).join("") : '<div class="card"><p>No airport trips yet.</p></div>';
  }

  // ---------- fleet ----------
  function renderFleet() {
    $("fleetDate").innerHTML = dateOptions(ui.fleetDate).replace('<option value="">All dates</option>', "");
    if (!ui.fleetDate) ui.fleetDate = todayISO();
    $("fleetDate").value = ui.fleetDate;
    $("fleetDateLabel").textContent = fmtDate(ui.fleetDate);
    $("fleetList").innerHTML = state.vehicles.map(function (v, vi) {
      var ts = state.trips.filter(function (t) { return t.vehicle === v.id && t.date === ui.fleetDate && activeTrip(t); }).sort(function (a, b) { return toMin(a.start) - toMin(b.start); });
      var span = DAY_END - DAY_START;
      var blocks = ts.map(function (t) {
        var s = Math.max(DAY_START, toMin(t.start)), e = Math.min(DAY_END, toMin(t.start) + Number(t.dur));
        return '<div class="blk' + (vi % 2 ? " alt" : "") + '" style="left:' + ((s - DAY_START) / span * 100) + "%;width:" + Math.max(2, (e - s) / span * 100) + '%" title="' + t.id + '">' + t.id + "</div>";
      }).join("");
      var booked = ts.reduce(function (a, t) { return a + Number(t.dur); }, 0);
      return '<div class="veh"><div class="head-row"><b>' + esc(v.name) + '</b><span class="hint">' + esc(v.type) + " &bull; " + v.seats + " seats &bull; " + ts.length + " trip" + (ts.length === 1 ? "" : "s") + " &bull; " + (booked / 60).toFixed(1) + " hrs booked</span></div>" +
        '<div class="timeline" aria-label="Schedule for ' + esc(v.name) + '">' + blocks + "</div>" +
        (ts.length ? "<ul>" + ts.map(function (t) { return "<li>" + fmtTime(toMin(t.start)) + " – " + fmtTime(toMin(t.start) + Number(t.dur)) + " &bull; " + t.id + " &bull; " + esc(t.client) + " &bull; " + esc(t.status) + "</li>"; }).join("") + "</ul>" : '<p class="hint">No trips scheduled. Available all day.</p>') + "</div>";
    }).join("");
  }

  // ---------- team ----------
  function renderTeam() {
    $("teamList").innerHTML = state.team.map(function (m) {
      return '<div class="drv"><b>' + esc(m.name) + '</b> <span class="pill role-' + m.role.toLowerCase() + '">' + esc(m.role) + "</span></div>";
    }).join("");
    $("teamList").className = "fleet";
  }

  // ---------- pricing ----------
  var priceInputs = { hourly: { hours: 3 }, transfer: { miles: 6 }, zone: { zone: "okc" }, source: { base: "transfer", miles: 6, hours: 2, zone: "enid", source: "Website booking link" } };
  function renderPricing() {
    var m = ui.priceMode, f = "", r = priceInputs[m];
    var zoneOpts = function (sel) { return RATES.zones.map(function (z) { return '<option value="' + z.id + '"' + (z.id === sel ? " selected" : "") + ">" + esc(z.name) + " — " + money(z.fee) + "</option>"; }).join(""); };
    var srcOpts = function (sel) { return SOURCES.map(function (s) { return "<option" + (s === sel ? " selected" : "") + ">" + s + "</option>"; }).join(""); };
    if (m === "hourly") f = '<label>Hours booked<input id="pHours" type="number" min="1" max="24" step="0.5" value="' + r.hours + '"></label><p class="hint">' + money(RATES.hourly) + " per hour, " + RATES.hourlyMin + "-hour minimum.</p>";
    if (m === "transfer") f = '<label>Trip distance (miles)<input id="pMiles" type="number" min="0" max="500" step="0.5" value="' + r.miles + '"></label><p class="hint">' + money(RATES.transferBase) + " base + " + money(RATES.transferPerMile) + " per mile.</p>";
    if (m === "zone") f = '<label>Pickup / drop-off zone (geo-fence)<select id="pZone">' + zoneOpts(r.zone) + '</select></label><p class="hint">Each zone on the map has its own flat rate.</p>';
    if (m === "source") f = '<div class="grid2"><label>Base method<select id="pBase"><option value="transfer"' + (r.base === "transfer" ? " selected" : "") + '>Transfer</option><option value="hourly"' + (r.base === "hourly" ? " selected" : "") + '>Hourly</option><option value="zone"' + (r.base === "zone" ? " selected" : "") + '>Geo-fenced</option></select></label>' +
      '<label>Booking source<select id="pSource">' + srcOpts(r.source) + "</select></label>" +
      '<label>Miles (transfer)<input id="pMiles" type="number" min="0" step="0.5" value="' + r.miles + '"></label>' +
      '<label>Hours (hourly)<input id="pHours" type="number" min="1" step="0.5" value="' + r.hours + '"></label>' +
      '<label>Zone (geo-fenced)<select id="pZone">' + zoneOpts(r.zone) + "</select></label></div>";
    $("priceFields").innerHTML = f;
    var seg = document.querySelectorAll("#priceMode button");
    for (var i = 0; i < seg.length; i++) seg[i].classList.toggle("active", seg[i].getAttribute("data-mode") === m);
    calcPrice();
    $("rateTable").innerHTML = '<div class="table-wrap"><table><tr><th>Method</th><th>Sample rate</th></tr>' +
      "<tr><td>Hourly</td><td>" + money(RATES.hourly) + "/hr, " + RATES.hourlyMin + " hr minimum</td></tr>" +
      "<tr><td>Transfer</td><td>" + money(RATES.transferBase) + " base + " + money(RATES.transferPerMile) + "/mile</td></tr>" +
      RATES.zones.map(function (z) { return "<tr><td>Geo-fenced: " + esc(z.name) + "</td><td>" + money(z.fee) + " flat</td></tr>"; }).join("") +
      SOURCES.map(function (s) { return "<tr><td>Source: " + s + "</td><td>" + esc(RATES.sourceLabels[s]) + "</td></tr>"; }).join("") + "</table></div>";
  }
  function num(id, d) { var el = $(id); var v = el ? parseFloat(el.value) : NaN; return isNaN(v) ? d : v; }
  function calcPrice() {
    var m = ui.priceMode, t;
    if (m === "hourly") { priceInputs.hourly.hours = num("pHours", 3); t = { pricing: "hourly", hours: priceInputs.hourly.hours, source: "Phone call" }; }
    else if (m === "transfer") { priceInputs.transfer.miles = num("pMiles", 6); t = { pricing: "transfer", miles: priceInputs.transfer.miles, source: "Phone call" }; }
    else if (m === "zone") { priceInputs.zone.zone = $("pZone").value; t = { pricing: "zone", zone: priceInputs.zone.zone, source: "Phone call" }; }
    else {
      var r = priceInputs.source; r.base = $("pBase").value; r.source = $("pSource").value; r.miles = num("pMiles", 6); r.hours = num("pHours", 2); r.zone = $("pZone").value;
      t = { pricing: r.base, miles: r.miles, hours: r.hours, zone: r.zone, source: r.source };
    }
    var p = priceTrip(t);
    $("priceResult").innerHTML = '<div class="hint">Estimated fare</div><div class="total" id="priceTotal">' + money(p.total) + "</div><ul>" + p.lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul><div class='hint'>Sample demo rates only.</div>";
  }

  // ---------- documents ----------
  function renderDocs() {
    var sel = $("docTrip");
    if (!ui.docTrip || !tripById(ui.docTrip)) ui.docTrip = state.trips[0] && state.trips[0].id;
    sel.innerHTML = state.trips.map(function (t) { return '<option value="' + t.id + '"' + (t.id === ui.docTrip ? " selected" : "") + ">" + t.id + " — " + esc(t.client) + " (" + esc(t.status) + ")</option>"; }).join("");
    $("docType").value = ui.docType;
    var t = tripById(ui.docTrip); if (!t) { $("docPreview").innerHTML = "<p>No trips.</p>"; return; }
    var p = priceTrip(t), v = vehicle(t.vehicle);
    var type = ui.docType;
    var title = type === "confirmation" ? "Booking Confirmation" : type === "invoice" ? "Invoice" : "Receipt";
    var paid = !!t.paid || (type === "receipt");
    var rows = '<tr><td>' + (t.pricing === "hourly" ? "Hourly service" : t.pricing === "zone" ? "Zone transfer" : "Transfer") + " &bull; " + esc(t.pickup) + " to " + esc(t.dropoff) + "</td><td class='num'>" + money(p.total / (t.pricing === "source" ? 1 : (RATES.sources[t.source] || 1))) + "</td></tr>";
    var mult = RATES.sources[t.source] == null ? 1 : RATES.sources[t.source];
    if (mult !== 1) rows += "<tr><td>" + esc(RATES.sourceLabels[t.source]) + " (" + esc(t.source) + ")</td><td class='num'>" + money(p.total - p.total / mult) + "</td></tr>";
    var html = '<div class="doc-head"><img src="https://raw.githubusercontent.com/wayneharvey3899-maker/gators-taxi-enid-demo/main/emblem.jpg" alt="Gator\'s Taxi emblem"><div><h2>Gator\'s Taxi</h2><div>Enid, Oklahoma</div><div class="doc-type">' + title + "</div></div></div>";
    html += '<div class="doc-grid"><div><b>' + (type === "invoice" ? "Invoice" : type === "receipt" ? "Receipt" : "Confirmation") + ' #:</b> ' + t.id + (type === "invoice" ? "-INV" : type === "receipt" ? "-RCT" : "") + "</div><div><b>Status:</b> " + esc(t.status) + "</div>" +
      "<div><b>Client:</b> " + esc(t.client) + "</div><div><b>Phone:</b> " + esc(t.phone || "—") + "</div>" +
      "<div><b>Date:</b> " + fmtDate(t.date) + "</div><div><b>Pickup time:</b> " + fmtTime(toMin(t.start)) + "</div>" +
      "<div><b>Pickup:</b> " + esc(t.pickup) + "</div><div><b>Drop-off:</b> " + esc(t.dropoff) + "</div>" +
      "<div><b>Passengers:</b> " + t.pax + "</div><div><b>Vehicle:</b> " + (v ? esc(v.name) : "To be assigned") + "</div></div>";
    if (t.airport) html += airportHtml(t.airport);
    if (type === "confirmation") {
      html += '<p>Thank you for choosing Gator\'s Taxi. Your ride is ' + (FLOW.indexOf(t.status) >= FLOW.indexOf("Confirmed") && activeTrip(t) ? "confirmed" : "noted as " + esc(t.status.toLowerCase())) + ". Please be ready at the pickup address 5 minutes before your pickup time.</p>";
      html += '<p><b>Estimated fare:</b> ' + money(p.total) + "</p>";
    } else {
      html += '<div class="table-wrap"><table><tr><th>Description</th><th class="num">Amount</th></tr>' + rows + '<tr><th>Total</th><th class="num" id="docTotal">' + money(p.total) + "</th></tr></table></div>";
      if (type === "invoice") html += '<p><span class="stamp ' + (t.paid ? "" : "due") + '">' + (t.paid ? "PAID" : "AMOUNT DUE") + "</span></p><p class='hint'>" + (t.paid ? "Paid in full. " : "Payment is due on receipt. ") + "Thank you for riding with Gator's Taxi.</p>";
      if (type === "receipt") html += '<p><span class="stamp">PAID</span></p><p>Payment received. Thank you for riding with Gator\'s Taxi.</p>';
    }
    html += '<p class="demo-wm">Demo document &bull; sample data only &bull; Gator\'s Taxi &bull; By Julissa and Ronnie Harvey</p>';
    $("docPreview").innerHTML = html;
    void paid;
  }

  // ---------- booking calendar ----------
  function renderBooking() {
    var link = PUBLIC_BOOKING_LINK;
    $("bookingLink").value = link;
    var base = ui.calMonth || todayISO().slice(0, 7);
    var y = Number(base.slice(0, 4)), m = Number(base.slice(5, 7)) - 1;
    var first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
    $("calTitle").textContent = first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    var h = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(function (d) { return '<div class="dow">' + d + "</div>"; }).join("");
    for (var i = 0; i < first.getDay(); i++) h += '<button class="empty" tabindex="-1" aria-hidden="true"></button>';
    for (var d = 1; d <= days; d++) {
      var ds = y + "-" + pad(m + 1) + "-" + pad(d);
      var n = state.trips.filter(function (t) { return t.date === ds && activeTrip(t); }).length;
      h += '<button type="button" data-day="' + ds + '" class="' + (ds === ui.calDay ? "sel " : "") + (ds === todayISO() ? "today" : "") + '" aria-label="' + fmtDate(ds) + ", " + n + ' trips">' + d + (n ? '<span class="n">' + n + " trip" + (n > 1 ? "s" : "") + "</span>" : "") + "</button>";
    }
    $("cal").innerHTML = h;
    var day = state.trips.filter(function (t) { return t.date === ui.calDay && activeTrip(t); }).sort(function (a, b) { return toMin(a.start) - toMin(b.start); });
    $("calDay").innerHTML = "<h3>" + fmtDate(ui.calDay) + "</h3>" + (day.length ? day.map(function (t) {
      var v = vehicle(t.vehicle);
      return '<div class="meta">' + fmtTime(toMin(t.start)) + " – " + fmtTime(toMin(t.start) + Number(t.dur)) + " &bull; " + t.id + " &bull; " + esc(t.status) + " &bull; " + (v ? esc(v.name) : "Unassigned") + "</div>";
    }).join("") : '<p class="hint">No trips booked. All vehicles open for booking requests.</p>');
  }
  function shiftMonth(n) {
    var base = ui.calMonth || todayISO().slice(0, 7);
    var d = new Date(Number(base.slice(0, 4)), Number(base.slice(5, 7)) - 1 + n, 1);
    ui.calMonth = d.getFullYear() + "-" + pad(d.getMonth() + 1); renderBooking();
  }

  // ---------- partners ----------
  function renderPartners() {
    var open = state.trips.filter(function (t) { return activeTrip(t) && t.status !== "Complete"; });
    $("farmTrip").innerHTML = open.map(function (t) { return '<option value="' + t.id + '">' + t.id + " — " + esc(t.client) + " — " + fmtDate(t.date) + " " + fmtTime(toMin(t.start)) + "</option>"; }).join("");
    $("farmPartner").innerHTML = state.partners.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + "</option>"; }).join("");
    $("farmSend").disabled = !isAdmin(); $("farmSend").classList.toggle("locked", !isAdmin());
    $("farmSent").innerHTML = state.sent.length ? "<h3>Sent to partners</h3>" + state.sent.map(function (s) { return '<div class="partner"><b>' + s.trip + "</b> &rarr; " + esc(s.partner) + '<br><span class="hint">Sent ' + esc(s.when) + " &bull; Status: " + esc(s.state) + " (demo)</span></div>"; }).join("") : "";
    $("farmInbox").innerHTML = state.inbox.map(function (x) {
      return '<div class="partner" data-inbox="' + x.id + '"><b>' + x.id + "</b> from " + esc(x.from) + ' <span class="pill ' + (x.state === "pending" ? "quote" : x.state === "accepted" ? "complete" : "cancelled") + '">' + esc(x.state) + "</span>" +
        '<div class="meta">' + esc(x.client) + " &bull; " + fmtDate(x.date) + " " + fmtTime(toMin(x.start)) + "<br>" + esc(x.pickup) + " &rarr; " + esc(x.dropoff) + "<br>Partner offer: " + money(x.offer) + "</div>" +
        (x.state === "pending" ? '<div class="acts"><button class="sm go" data-accept="' + x.id + '"' + (isAdmin() ? "" : " disabled") + '>Accept</button><button class="sm bad" data-decline="' + x.id + '"' + (isAdmin() ? "" : " disabled") + ">Decline</button></div>" : "") +
        (x.trip ? '<div class="hint">Added to Trips as ' + x.trip + "</div>" : "") + "</div>";
    }).join("");
    $("partnerList").innerHTML = state.partners.map(function (p) { return '<div class="partner"><b>' + esc(p.name) + '</b><br><span class="hint">' + esc(p.area) + " &bull; " + esc(p.system) + " (sample)</span></div>"; }).join("");
  }
  function sendToPartner() {
    if (!isAdmin()) { toast("Only Admin can send trips to partners.", true); return; }
    var t = tripById($("farmTrip").value), p = state.partners.filter(function (x) { return x.id === $("farmPartner").value; })[0];
    if (!t || !p) { $("farmMsg").textContent = "Pick a trip and a partner."; return; }
    t.status = "Farmed Out"; t.partner = p.name; t.vehicle = ""; t.driver = "";
    state.sent.push({ trip: t.id, partner: p.name, when: new Date().toLocaleString("en-US"), state: "Waiting for partner to accept" });
    save(); renderAll();
    $("farmMsg").className = "msg ok"; $("farmMsg").textContent = t.id + " sent to " + p.name + " (demo). Its vehicle time is released.";
  }
  function answerInbox(id, accept) {
    if (!isAdmin()) { toast("Only Admin can accept or decline partner trips.", true); return; }
    var x = state.inbox.filter(function (i) { return i.id === id; })[0]; if (!x) return;
    if (accept) {
      var nid = "GT-" + (state.seq++);
      state.trips.push({ id: nid, client: x.client, phone: "", pickup: x.pickup, dropoff: x.dropoff, date: x.date, start: x.start, dur: x.dur, pax: 1, status: "Confirmed", vehicle: "", driver: "", pricing: "transfer", source: "Partner company", miles: 8, partner: x.from });
      x.state = "accepted"; x.trip = nid;
    } else x.state = "declined";
    save(); renderAll(); toast(accept ? id + " accepted and added to Trips as " + x.trip + "." : id + " declined.");
  }

  // ---------- directory ----------
  function renderDirectory() {
    var q = ($("dirSearch").value || "").toLowerCase();
    var items = [
      { ours: true, name: "Gator's Taxi", area: "Enid, Oklahoma", desc: "Local rides, airport transfers to OKC and Tulsa, hourly service, and senior-friendly booking.", tags: "Admin-managed dispatch &bull; Online booking link &bull; Enid" },
      { ours: false, name: "Sample Ride Co. (example listing)", area: "Enid, Oklahoma", desc: "Placeholder listing to show how other companies appear.", tags: "Example only" },
      { ours: false, name: "Sample Shuttle LLC (example listing)", area: "Enid & nearby towns", desc: "Placeholder listing to show how other companies appear.", tags: "Example only" }
    ].filter(function (i) { return !q || (i.name + " " + i.area + " " + i.desc + " enid").toLowerCase().indexOf(q) > -1; });
    $("dirResults").innerHTML = items.length ? items.map(function (i) {
      return '<div class="dir-item' + (i.ours ? " ours" : "") + '">' + (i.ours ? '<img src="https://raw.githubusercontent.com/wayneharvey3899-maker/gators-taxi-enid-demo/main/emblem.jpg" alt="Gator\'s Taxi emblem">' : '<div style="width:72px;height:72px;border-radius:50%;background:#e4e4e4;flex:none"></div>') +
        "<div><b>" + esc(i.name) + "</b>" + (i.ours ? ' <span class="pill complete">Your listing (demo)</span>' : "") + "<br>" + esc(i.area) + "<br>" + esc(i.desc) + '<br><span class="hint">' + i.tags + "</span>" +
        (i.ours ? '<div class="acts" style="margin-top:6px"><button class="sm go" data-goto="booking">Open Booking Calendar</button></div>' : "") + "</div></div>";
    }).join("") : '<p class="hint">No listings match.</p>';
  }

  function renderAll() { applyRole(); renderHome(); renderTrips(); renderAirport(); renderFleet(); renderTeam(); renderPricing(); renderDocs(); renderBooking(); renderPartners(); renderDirectory(); }

  // ---------- new trips ----------
  function newTrip(d, status) {
    var id = "GT-" + (state.seq++);
    var t = { id: id, client: d.client, phone: d.phone || "", pickup: d.pickup || "Pickup to be confirmed", dropoff: d.dropoff || "Drop-off to be confirmed", date: d.date || todayISO(), start: d.start || "10:00", dur: Number(d.dur) || 45, pax: Number(d.pax) || 1, status: status || "Quote", vehicle: "", driver: "", pricing: d.pricing || "transfer", source: d.source || "Phone call", miles: 5, zone: "enid", hours: Math.max(2, Math.ceil((Number(d.dur) || 45) / 60)) };
    if (t.pricing === "source") t.pricing = "transfer";
    if (d.airport) t.airport = { flight: "SM 000", airline: "Sample Air", airport: "OKC", dir: "Pickup on arrival", sched: "TBD", status: "Scheduled (sample)", terminal: "Main Terminal", gate: "TBD", bags: "TBD" };
    state.trips.push(t); save(); return t;
  }

  // ---------- events ----------
  function init() {
    // senior mode
    var sb = document.body, st = $("seniorToggle");
    function setSenior(on) { sb.classList.toggle("senior-mode", on); st.setAttribute("aria-pressed", on ? "true" : "false"); st.innerHTML = "&#128083; Senior / Jitterbug Mode: " + (on ? "ON" : "OFF"); try { localStorage.setItem(SENIOR_KEY, on ? "1" : "0"); } catch (e) {} }
    var s0 = false; try { s0 = localStorage.getItem(SENIOR_KEY) === "1"; } catch (e) {}
    setSenior(s0);
    st.addEventListener("click", function () { setSenior(!sb.classList.contains("senior-mode")); });

    $("tabs").addEventListener("click", function (e) { var b = e.target.closest("button[data-tab]"); if (b) showTab(b.getAttribute("data-tab")); });
    document.body.addEventListener("click", function (e) {
      var g = e.target.closest("[data-goto]"); if (g) { showTab(g.getAttribute("data-goto")); return; }
      var a = e.target.closest("[data-advance]"); if (a) { advance(a.getAttribute("data-advance")); return; }
      var c = e.target.closest("[data-cancel]"); if (c) { cancelTrip(c.getAttribute("data-cancel")); return; }
      var dc = e.target.closest("[data-doc]"); if (dc) { ui.docTrip = dc.getAttribute("data-doc"); renderDocs(); showTab("docs"); return; }
      var day = e.target.closest("[data-day]"); if (day) { ui.calDay = day.getAttribute("data-day"); renderBooking(); return; }
      var ac = e.target.closest("[data-accept]"); if (ac) { answerInbox(ac.getAttribute("data-accept"), true); return; }
      var de = e.target.closest("[data-decline]"); if (de) { answerInbox(de.getAttribute("data-decline"), false); return; }
    });
    document.body.addEventListener("change", function (e) {
      var as = e.target.closest("[data-assign]");
      if (as) { var r = assignVehicle(as.getAttribute("data-assign"), as.value); renderAll(); toast(r.msg, !r.ok); }
    });

    $("roleSelect").addEventListener("change", function () { state.role = this.value; save(); renderAll(); toast("Now viewing as " + this.options[this.selectedIndex].text + "."); });
    $("tripDate").addEventListener("change", function () { ui.tripDate = this.value; renderTrips(); });
    $("tripStatusFilter").addEventListener("change", function () { renderTrips(); });
    $("fleetDate").addEventListener("change", function () { ui.fleetDate = this.value; renderFleet(); });
    $("resetDemo").addEventListener("click", function () { if (!isAdmin()) return; var r = role(); state = seed(); state.role = r; save(); ui.tripDate = todayISO(); ui.fleetDate = todayISO(); renderAll(); toast("Demo data reset."); });

    var ntf = $("newTripForm");
    ntf.elements.source.innerHTML = SOURCES.map(function (s) { return "<option>" + s + "</option>"; }).join("");
    ntf.elements.date.value = todayISO();
    ntf.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!isAdmin()) { toast("Only Admin can create trips.", true); return; }
      var f = ntf.elements, msg = $("newTripMsg");
      if (!f.client.value.trim() || !f.pickup.value.trim() || !f.dropoff.value.trim()) { msg.className = "msg err"; msg.textContent = "Please fill in client name, pickup, and drop-off."; return; }
      var t = newTrip({ client: f.client.value.trim(), phone: f.phone.value.trim(), pickup: f.pickup.value.trim(), dropoff: f.dropoff.value.trim(), date: f.date.value, start: f.start.value, dur: f.dur.value, pax: f.pax.value, pricing: f.pricing.value, source: f.source.value, airport: f.airport.checked });
      ui.tripDate = t.date; ntf.reset(); f.date.value = todayISO(); f.start.value = "10:00";
      renderAll(); msg.className = "msg ok"; msg.textContent = "Quote " + t.id + " saved.";
    });

    $("addVehicleForm").addEventListener("submit", function (e) {
      e.preventDefault(); var f = this.elements, msg = $("addVehicleMsg");
      if (!isAdmin()) { toast("Only Admin can add vehicles.", true); return; }
      if (!f.name.value.trim()) { msg.className = "msg err"; msg.textContent = "Enter a vehicle name."; return; }
      state.vehicles.push({ id: "V" + (state.vehicles.length + 1) + "-" + Date.now().toString(36), name: f.name.value.trim(), type: f.type.value, seats: Number(f.seats.value) || 4 });
      save(); this.reset(); renderAll(); msg.className = "msg ok"; msg.textContent = "Vehicle added. Fleet now has " + state.vehicles.length + " vehicles.";
    });
    $("chkBtn").addEventListener("click", function () {
      var s = $("chkStart").value || "09:00", d = Number($("chkDur").value) || 60, date = ui.fleetDate || todayISO();
      var free = state.vehicles.filter(function (v) { return !conflicts(v.id, date, s, d).length; });
      var busy = state.vehicles.filter(function (v) { return conflicts(v.id, date, s, d).length; });
      $("chkResult").className = "msg " + (free.length ? "ok" : "err");
      $("chkResult").innerHTML = fmtDate(date) + ", " + fmtTime(toMin(s)) + " – " + fmtTime(toMin(s) + d) + ": <b>" + (free.length ? "Free: " + free.map(function (v) { return esc(v.name); }).join(", ") : "No vehicles free") + "</b>" + (busy.length ? "<br>Busy: " + busy.map(function (v) { return esc(v.name); }).join(", ") : "");
    });

    $("addMemberForm").addEventListener("submit", function (e) {
      e.preventDefault(); var f = this.elements, msg = $("addMemberMsg");
      if (!isAdmin()) { toast("Only Admin can add team members.", true); return; }
      if (!f.name.value.trim()) { msg.className = "msg err"; msg.textContent = "Enter a name."; return; }
      state.team.push({ name: f.name.value.trim(), role: f.role.value }); save(); this.reset(); renderTeam();
      msg.className = "msg ok"; msg.textContent = "Team member added.";
    });

    $("priceMode").addEventListener("click", function (e) { var b = e.target.closest("button[data-mode]"); if (b) { ui.priceMode = b.getAttribute("data-mode"); renderPricing(); } });
    $("priceFields").addEventListener("input", calcPrice);
    $("priceFields").addEventListener("change", calcPrice);

    $("docTrip").addEventListener("change", function () { ui.docTrip = this.value; renderDocs(); });
    $("docType").addEventListener("change", function () { ui.docType = this.value; renderDocs(); });
    $("docPrint").addEventListener("click", function () { window.print(); });
    $("docPaid").addEventListener("click", function () { var t = tripById(ui.docTrip); if (!t || !isAdmin()) return; t.paid = true; save(); renderDocs(); toast(t.id + " marked paid (demo)."); });

    $("calPrev").addEventListener("click", function () { shiftMonth(-1); });
    $("calNext").addEventListener("click", function () { shiftMonth(1); });
    $("copyLink").addEventListener("click", function () {
      var inp = $("bookingLink"), msg = $("copyMsg");
      inp.select();
      var ok = false;
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(inp.value).catch(function () {}); ok = true; }
      else { try { ok = document.execCommand("copy"); } catch (err) {} }
      msg.className = "msg ok"; msg.textContent = ok ? "Booking link copied (demo link)." : "Select the link and copy it.";
    });
    $("bookReqForm").addEventListener("submit", function (e) {
      e.preventDefault(); var f = this.elements, msg = $("bookReqMsg");
      if (!f.client.value.trim() || !f.phone.value.trim()) { msg.className = "msg err"; msg.textContent = "Please enter name and phone number."; return; }
      var t = newTrip({ client: f.client.value.trim(), phone: f.phone.value.trim(), pickup: f.pickup.value.trim(), dropoff: f.dropoff.value.trim(), date: f.date.value || todayISO(), start: f.start.value, source: "Website booking link" });
      ui.calDay = t.date; this.reset(); f.start.value = "09:00"; renderAll();
      msg.className = "msg ok"; msg.textContent = "Request received. Quote " + t.id + " was added to Trips (demo).";
    });

    $("farmSend").addEventListener("click", sendToPartner);
    $("dirSearch").addEventListener("input", renderDirectory);

    renderAll();
    var h = (location.hash || "").replace("#", "");
    if (h && $("tab-" + h)) showTab(h);
  }

  // expose small API for testing
  window.GatorsDispatch = { assignVehicle: assignVehicle, conflicts: conflicts, getState: function () { return state; }, priceTrip: priceTrip };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
