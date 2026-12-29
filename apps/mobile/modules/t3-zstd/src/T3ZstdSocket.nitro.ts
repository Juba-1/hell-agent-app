import type { HybridObject } from "react-native-nitro-modules";

/**
 * Decodes the zstd frames of a React Native WebSocket on Android before they reach JavaScript.
 * React Native hands JavaScript a binary frame as base64, which costs the JS thread several times
 * what decoding the frame does.
 */
export interface T3ZstdSocket extends HybridObject<{ android: "kotlin" }> {
  /** Delivers the binary frames of `socketId` as text. One that fails to decode stays binary. */
  attach(socketId: number): void;
  /** Frees the decoder. */
  detach(socketId: number): void;
}
