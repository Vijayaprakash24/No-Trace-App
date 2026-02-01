const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

// 🔹 create http server
const server = http.createServer(app);

// 🔹 socket.io setup
const { Server } = require("socket.io");
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 🔹 make io available in routes
app.set("io", io);

// // 🔹 socket events
// io.on("connection", (socket) => {
//   console.log("🟢 Socket connected:", socket.id);

//   socket.on("join", (userid) => {
//     socket.join(userid); // join user-specific room
//   });

//   socket.on("sendMessage", (data) => {
//     // send to the receiver’s room
//     io.to(data.chatpersonid).emit("newMessage", data);
//   });

//   socket.on("disconnect", () => {
//     console.log("🔴 Socket disconnected:", socket.id);
//   });
// });


// 🔹 database
mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => console.log("database is connected"))
  .catch((err) => console.log(err));

// 🔹 routes (unchanged)
require("./auth")(app);
require("./user")(app);
require("./chat")(app);
require("./moments")(app);
require("./clean")(app);

app.get("/", (req, res) => {
  res.send("OTP Login Server Running");
});

// 🔹 IMPORTANT: use server.listen (not app.listen)
server.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
