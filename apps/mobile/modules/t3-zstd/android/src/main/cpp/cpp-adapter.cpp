#include <fbjni/fbjni.h>
#include <jni.h>

#include <exception>
#include <vector>

#include "ZstdFrameDecoder.hpp"
#include "t3zstdOnLoad.hpp"

JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  return facebook::jni::initialize(vm, [] { margelo::nitro::t3zstd::registerAllNatives(); });
}

extern "C" JNIEXPORT jlong JNICALL
Java_com_margelo_nitro_t3zstd_ZstdNative_create(JNIEnv*, jclass) {
  try {
    return reinterpret_cast<jlong>(new t3::ZstdFrameDecoder());
  } catch (const std::exception&) {
    return 0;
  }
}

extern "C" JNIEXPORT jbyteArray JNICALL
Java_com_margelo_nitro_t3zstd_ZstdNative_decode(JNIEnv* env, jclass, jlong decoder,
                                                jbyteArray frame) {
  if (decoder == 0) return nullptr;
  try {
    std::vector<uint8_t> bytes(static_cast<size_t>(env->GetArrayLength(frame)));
    env->GetByteArrayRegion(frame, 0, static_cast<jsize>(bytes.size()),
                            reinterpret_cast<jbyte*>(bytes.data()));
    const std::string message =
        reinterpret_cast<t3::ZstdFrameDecoder*>(decoder)->decode(bytes.data(), bytes.size());
    jbyteArray result = env->NewByteArray(static_cast<jsize>(message.size()));
    if (result == nullptr) return nullptr;
    env->SetByteArrayRegion(result, 0, static_cast<jsize>(message.size()),
                            reinterpret_cast<const jbyte*>(message.data()));
    return result;
  } catch (const std::exception&) {
    return nullptr;
  }
}

extern "C" JNIEXPORT void JNICALL
Java_com_margelo_nitro_t3zstd_ZstdNative_free(JNIEnv*, jclass, jlong decoder) {
  delete reinterpret_cast<t3::ZstdFrameDecoder*>(decoder);
}
