const cleanupMomentsOnce = require("./momentCleanup");
const User=require("./models/User")

module.exports=function (app){
app.get("/cleanmoments", async (req, res) => {
  try {
      await cleanupMomentsOnce(); // run cleanup safely
      res.json({ success: true, message: "Cleanup executed" });
    } catch (err) {
      console.error("Cleanup error:", err);
      res.status(500).json({ error: "Cleanup failed" });
    }
});
}