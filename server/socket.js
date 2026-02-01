import { io } from "socket.io-client";

const socket = io("http://YOUR_SERVER_IP:PORT", {
  transports: ["websocket"]
});

export default socket;
