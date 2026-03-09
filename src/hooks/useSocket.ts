"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useSession } from "next-auth/react";

let globalSocket: Socket | null = null;

export function useSocket() {
    const { data: session, status } = useSession();
    const [isConnected, setIsConnected] = useState(false);
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if (status !== "authenticated" || !session?.user?.id) return;

        if (globalSocket?.connected) {
            socketRef.current = globalSocket;
            setIsConnected(true);
            return;
        }

        const socket = io(process.env.NEXT_PUBLIC_APP_URL || "", {
            transports: ["websocket", "polling"],
            withCredentials: true,
        });

        socket.on("connect", () => {
            setIsConnected(true);
        });

        socket.on("disconnect", () => {
            setIsConnected(false);
        });

        socket.on("connect_error", (err) => {
            console.error("[Socket.IO] Connection error:", err.message);
            setIsConnected(false);
        });

        globalSocket = socket;
        socketRef.current = socket;

        return () => {
            // Don't disconnect on unmount — connection is shared across components.
            // Only disconnect when the session ends.
            if (status !== "authenticated") {
                socket.disconnect();
                globalSocket = null;
            }
        };
    }, [status, session?.user?.id]);

    const joinCase = useCallback((caseId: string) => {
        socketRef.current?.emit("join:case", caseId);
    }, []);

    const leaveCase = useCallback((caseId: string) => {
        socketRef.current?.emit("leave:case", caseId);
    }, []);

    const sendMessage = useCallback((caseId: string, message: object) => {
        socketRef.current?.emit("message:send", { caseId, message });
    }, []);

    const sendTyping = useCallback((caseId: string, typing: boolean) => {
        socketRef.current?.emit(typing ? "typing:start" : "typing:stop", { caseId });
    }, []);

    const markRead = useCallback((caseId: string, messageId: string) => {
        socketRef.current?.emit("message:read", { caseId, messageId });
    }, []);

    const on = useCallback((event: string, handler: (...args: any[]) => void) => {
        socketRef.current?.on(event, handler);
    }, []);

    const off = useCallback((event: string, handler: (...args: any[]) => void) => {
        socketRef.current?.off(event, handler);
    }, []);

    return {
        isConnected,
        socket: socketRef.current,
        joinCase,
        leaveCase,
        sendMessage,
        sendTyping,
        markRead,
        on,
        off,
    };
}
