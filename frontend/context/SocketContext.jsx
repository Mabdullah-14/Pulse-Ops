import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "./AuthContext";
import { getAccessToken } from "../src/services/api";

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const { user } = useAuth();
    const token = getAccessToken();
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!user?.id || !token) return;

        const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

        const newSocket = io(baseUrl, {
            transports: ["websocket"],
            auth: { token },
            withCredentials: true,
        });

        newSocket.on("connect", () => {
            console.log(" Socket connected:", newSocket.id);
        });

        newSocket.on("NOTIFICATION_NEW", (notification) => {
            toast.info(notification?.message || "You have a new notification");

            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        });

        newSocket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });

        newSocket.on("socket_error", (err) => {
            console.error("Server socket error:", err);
        });

        setSocket(newSocket);

        return () => {
            newSocket.off("NOTIFICATION_NEW");
            newSocket.disconnect();
            setSocket(null);
        };
    }, [user?.id, token, queryClient]);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};
