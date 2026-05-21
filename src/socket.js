import { io } from "socket.io-client";

let socket;

export const initSocket = (userId) => {
  if (!socket) {
    socket = io("https://api.mediscript.in", {
      transports: ["polling", "websocket"],
      withCredentials: true,
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      socket.emit("addUser", userId); // doctor ko online map me add karega
    });
  }
  return socket;
};

export const getSocket = () => socket;
