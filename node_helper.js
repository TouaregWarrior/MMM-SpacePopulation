const NodeHelper = require("node_helper");
const fetchCrew = require("./crew");

module.exports = NodeHelper.create({
  async socketNotificationReceived(type, id) {
    if (type !== "SPACE_POP_GET") return;
    if (!this.pending) {
      this.pending = fetchCrew().then(people => {
        this.last = { people, time: Date.now() };
        return this.last;
      }).catch(error => {
        console.warn("[MMM-SpacePopulation]", error.message);
        return { ...this.last, stale: true };
      }).finally(() => { this.pending = null; });
    }
    this.sendSocketNotification("SPACE_POP_DATA", { id, ...await this.pending });
  }
});
