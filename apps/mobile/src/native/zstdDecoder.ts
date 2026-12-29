import { SocketZstdDecoder } from "@t3tools/client-runtime/rpc";
import type { OpenSocketFrameDecoder } from "@t3tools/shared/socketFrameCodec";
import * as Layer from "effect/Layer";

import { zstdSocket } from "./nativeWebSocket";

// The native socket decodes every frame it can, so a binary one here is one it could not.
const open: OpenSocketFrameDecoder = () => ({
  decode: () => {
    throw new Error("zstd socket frame is corrupt");
  },
  close: () => undefined,
});

export const layer = Layer.succeed(SocketZstdDecoder, zstdSocket === undefined ? undefined : open);
