const User = require("./models/User");
const Cleanup = require("./models/cleanup");

const TWELVE_HOURS = 12 * 60 * 60 * 1000;

async function cleanupMomentsOnce() {
  const now = new Date();

  // 🔒 Try to lock
  let lock = await Cleanup.findOne({ name: "moment-cleanup" });

  if (!lock) {
    lock = await Cleanup.create({
      name: "moment-cleanup",
      lastRun: new Date(0),
      running: false
    });
  }

  // 🚫 If already running, STOP
  if (lock.running) {
    return;
  }

  // ⏳ If last run was < 5 min ago, STOP
  if (lock.lastRun && now - lock.lastRun < 5 * 60 * 1000) {
    return;
  }

  // 🔐 Lock it
  lock.running = true;
  await lock.save();

  try {
    const users = await User.find({ "moments.0": { $exists: true } });

    for (const user of users) {
      user.moments = user.moments.filter(m =>
        now - new Date(m.date) < TWELVE_HOURS
      );
      await user.save();
    }

    lock.lastRun = now;
  } catch (err) {
    console.error("Cleanup error:", err);
  } finally {
    lock.running = false;
    await lock.save();
  }
}

module.exports = cleanupMomentsOnce;
