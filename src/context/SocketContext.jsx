/* eslint-disable react-hooks/set-state-in-effect -- socket.io connects in effect; state mirrors connection */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { addNotification } from "../store/slices/notificationSlice";
import { SocketContext } from "./socket-context";

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const dispatch = useDispatch();
  const { user, isLoggedIn, token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!isLoggedIn || !user) {
      return undefined;
    }

    const base = import.meta.env.VITE_SOCKET_URL || "http://localhost:5001";
    const s = io(base, {
      auth: { token },
    });

    s.emit("join", user.id);

    s.on("notification", (notification) => {
      dispatch(addNotification(notification));
    });

    s.on("connect_error", (err) => console.log(err.message));

    setSocket(s);

    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [isLoggedIn, user, token, dispatch]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
}
