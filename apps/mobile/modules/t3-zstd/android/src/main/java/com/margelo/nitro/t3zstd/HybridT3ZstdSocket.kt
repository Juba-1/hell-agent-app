package com.margelo.nitro.t3zstd

import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.websocket.WebSocketModule
import com.margelo.nitro.NitroModules
import java.util.concurrent.ConcurrentHashMap
import okio.ByteString

@Keep
@DoNotStrip
class HybridT3ZstdSocket : HybridT3ZstdSocketSpec() {
  private val handlers = ConcurrentHashMap<Int, ZstdContentHandler>()

  override fun attach(socketId: Double) {
    val sockets = sockets() ?: return
    val handler = ZstdContentHandler()
    handlers[socketId.toInt()] = handler
    sockets.setContentHandler(socketId.toInt(), handler)
  }

  override fun detach(socketId: Double) {
    val handler = handlers.remove(socketId.toInt()) ?: return
    sockets()?.setContentHandler(socketId.toInt(), null)
    handler.close()
  }

  private fun sockets() =
    NitroModules.applicationContext?.getNativeModule(WebSocketModule::class.java)
}

/** OkHttp calls one socket's handler in wire order, on that socket's reader thread. */
private class ZstdContentHandler : WebSocketModule.ContentHandler {
  private var decoder = 0L
  private var closed = false

  override fun onMessage(text: String, params: WritableMap) {
    params.putString("data", text)
  }

  @Synchronized
  override fun onMessage(byteString: ByteString, params: WritableMap) {
    if (!closed && decoder == 0L) decoder = ZstdNative.create()
    val text = if (closed) null else ZstdNative.decode(decoder, byteString.toByteArray())
    if (text == null) {
      params.putString("data", "")
      return
    }
    params.putString("type", "text")
    params.putString("data", String(text, Charsets.UTF_8))
  }

  @Synchronized
  fun close() {
    closed = true
    if (decoder != 0L) ZstdNative.free(decoder)
    decoder = 0L
  }
}

/** src/main/cpp/cpp-adapter.cpp */
@Keep
internal object ZstdNative {
  @JvmStatic external fun create(): Long

  /** Null when the stream is corrupt, and from then on. */
  @JvmStatic external fun decode(decoder: Long, frame: ByteArray): ByteArray?

  @JvmStatic external fun free(decoder: Long)
}
