import wasmAsset from "@/assets/pose-wasm.asset.json";

function isMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function hasHardwareWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return false;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (!dbg) return true;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? "");
    return !/SwiftShader|llvmpipe|WARP|Software/i.test(renderer);
  } catch {
    return false;
  }
}

// Imported only from a user action; no browser-only MediaPipe code enters SSR.
export async function createPoseDetector() {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const primaryFiles = {
    wasmLoaderPath: "/mediapipe/wasm/vision_wasm_internal.js",
    wasmBinaryPath: wasmAsset.url,
  };
  const options = {
    runningMode: "VIDEO" as const,
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    outputSegmentationMasks: false,
  };

  // On phones, prefer CPU delegate so MediaPipe never contends with Figure3D's WebGL context.
  if (!isMobileBrowser() && hasHardwareWebGL()) {
    try {
      return await PoseLandmarker.createFromOptions(primaryFiles, {
        ...options,
        baseOptions: { modelAssetPath: "/mediapipe/pose_landmarker_lite.task", delegate: "GPU" },
      });
    } catch {
      // Fall back cleanly to CPU delegate if GPU delegate fails on this device
    }
  }

  try {
    return await PoseLandmarker.createFromOptions(primaryFiles, {
      ...options,
      baseOptions: { modelAssetPath: "/mediapipe/pose_landmarker_lite.task", delegate: "CPU" },
    });
  } catch {
    // Fallback to official MediaPipe WASM (supports non-SIMD older mobile browsers / proxy outages)
    const fallbackFiles = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm",
    );
    return PoseLandmarker.createFromOptions(fallbackFiles, {
      ...options,
      baseOptions: { modelAssetPath: "/mediapipe/pose_landmarker_lite.task", delegate: "CPU" },
    });
  }
}