Module.register("MMM-SpacePopulation", {
  defaults: {
    stationMappings: {},
    title: "Space population", width: "450px", showUpdateTime: true, showFlags: true,
    updateInterval: 3600000, rotationInterval: 15000, rowsPerPage: 5
  },
  getStyles() { return ["MMM-SpacePopulation.css"]; },
  start() {
    this.page = 0;
    this.size = Math.max(1, Math.floor(Number(this.config.rowsPerPage) || 5));
    this.resume();
  },
  suspend() {
    this.paused = true;
    clearTimeout(this.refresh);
    clearInterval(this.rotation);
  },
  resume() {
    this.suspend();
    this.paused = false;
    this.refresh = setTimeout(() => this.requestCrew(), 1000);
    this.rotation = setInterval(() => {
      if (this.pages > 1) {
        this.page = (this.page + 1) % this.pages;
        this.updateDom(0);
      }
    }, Math.max(3000, Number(this.config.rotationInterval) || 15000));
  },
  requestCrew() {
    if (this.paused) return;
    clearTimeout(this.refresh);
    this.refresh = setTimeout(() => {
      this.roster = { ...this.roster, stale: true, timeout: true };
      this.refresh = setTimeout(() => this.requestCrew(), 30000);
      this.updateDom(0);
    }, 20000);
    this.sendSocketNotification("SPACE_POP_GET", this.identifier);
  },
  socketNotificationReceived(type, data) {
    if (type !== "SPACE_POP_DATA" || data.id !== this.identifier) return;
    clearTimeout(this.refresh);
    const delay = data.stale ? 30000 : Math.max(300000, Number(this.config.updateInterval) || 3600000);
    if (!this.paused) this.refresh = setTimeout(() => this.requestCrew(), delay);
    this.roster = data;
    this.pages = Math.ceil((data.people?.length || 0) / this.size);
    if (this.page >= this.pages) this.page = 0;
    this.updateDom(0);
  },
  stationCounts(people) {
    const mappings = new Map();
    for (const [craft, label] of Object.entries(this.config.stationMappings || {})) {
      if (craft.trim() && typeof label === "string" && label.trim())
        mappings.set(craft.trim().toLowerCase(), label.trim());
    }
    const counts = new Map();
    for (const person of people) {
      const craft = (person.spacecraft || "").trim().toLowerCase();
      let label = person.station || (person.iss === true ? "ISS" : mappings.get(craft));
      if (!label) label = /^shenzhou(?:[ \-]|[0-9]|$)/.test(craft) ? "Tiangong" : "Other";
      if (/^(iss|international space station)$/i.test(label)) label = "ISS";
      if (/^(tiangong|tiangong space station|chinese space station)$/i.test(label)) label = "Tiangong";
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    const rank = label => ({ISS: 0, Tiangong: 1, Other: 3})[label] ?? 2;
    return [...counts].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b));
  },
  getDom() {
    const root = document.createElement("div");
    root.className = "spop";
    root.style.width = typeof this.config.width === "number" ? this.config.width + "px" : this.config.width;
    const add = (parent, cls, value = "", tag = "div") => {
      const el = document.createElement(tag);
      el.className = cls;
      el.textContent = value;
      parent.appendChild(el);
      return el;
    };
    const { people, time, stale } = this.roster || {};
    const head = add(root, "sp-head", "", "header");
    const stamp = time && this.config.showUpdateTime
      ? " (" + new Date(time).toLocaleTimeString("en-GB", {hourCycle:"h23"}) + ")" : "";
    add(head, "", this.config.title + stamp);
    if (this.pages > 1) add(head, "", (this.page + 1) + "/" + this.pages);
    if (!people) {
      add(root, "", this.roster?.timeout ? "No reply from helper · retrying in 30s" : stale ? "Crew feed unavailable · retrying in 30s" : "Loading crew…");
      return root;
    }
    if (stale) add(root, "sp-warning", "Update failed · showing saved crew");
    const summary = add(root, "sp-summary");
    add(summary, "sp-total", people.length);
    add(summary, "", people.length === 1 ? "person in space" : "people in space");
    if (!people.length) return root;
    const counts = this.stationCounts(people);
    const breakdown = add(summary, "sp-count");
    for (const [station, count] of counts) {
      add(breakdown, "", station + " " + count, "span");
    }
    const row = (values, cls) => {
      const line = add(root, "sp-row " + cls);
      for (const value of values) add(line, "", value);
      return line.firstChild;
    };
    row(["Crew", "Agency", "Spacecraft", "Days"], "sp-label");
    const start = this.page * this.size;
    for (const p of people.slice(start, start + this.size)) {
      const days = Math.floor((Date.now() / 1000 - p.launched) / 86400);
      const name = row([p.name, p.agency, p.spacecraft, p.launched > 0 && days >= 0 ? days : "—"], "");
      if (this.config.showFlags && /^[a-z]{2}$/.test(p.flag || "")) {
        const flag = document.createElement("img");
        flag.className = "sp-flag";
        flag.alt = flag.title = p.country || p.flag.toUpperCase();
        flag.onerror = () => flag.remove();
        flag.src = this.file("flags/" + p.flag + ".svg");
        name.prepend(flag);
      }
    }
    for (let i = people.length - start; i < Math.min(this.size, people.length); i++)
      add(root, "sp-row");
    return root;
  }
});
