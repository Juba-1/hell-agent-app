import type { T3ZstdSocket } from "@t3tools/mobile-zstd-native";
import * as Layer from "effect/Layer";
import * as Socket from "effect/socket/Socket";
import { NitroModules } from "react-native-nitro-modules";

// Missing from binaries built before modules/t3-zstd shipped; those keep permessage-deflate.
export const zstdSocket = NitroModules.hasHybridObject("T3ZstdSocket")
  ? NitroModules.createHybridObject<T3ZstdSocket>("T3ZstdSocket")
  : undefined;

export const layer: Layer.Layer<Socket.WebSocketConstructor> =
  zstdSocket === undefined
    ? Socket.layerWebSocketConstructorGlobal
    : Layer.succeed(Socket.WebSocketConstructor, (url, options) => {
        const socket = new globalThis.WebSocket(url, options as string | Array<string>);
        // The id React Native's own blob support registers its content handler under.
        const { _socketId: socketId } = socket as unknown as { readonly _socketId: number };
        zstdSocket.attach(socketId);
        socket.addEventListener("close", () => zstdSocket.detach(socketId));
        return socket;
      });
