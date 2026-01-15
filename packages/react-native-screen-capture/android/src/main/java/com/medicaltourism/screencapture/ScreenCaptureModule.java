package com.medicaltourism.screencapture;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.util.Log;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.BaseActivityEventListener;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.UUID;
// Note: WebRTC imports would be added when integrating with react-native-webrtc
// import org.webrtc.VideoCapturer;
// import org.webrtc.VideoSource;
// import org.webrtc.VideoTrack;

public class ScreenCaptureModule extends ReactContextBaseJavaModule {
    private static final String TAG = "ScreenCaptureModule";
    private static final int REQUEST_MEDIA_PROJECTION = 1001;

    private final ReactApplicationContext reactContext;
    private MediaProjectionManager mediaProjectionManager;
    private MediaProjection mediaProjection;
    private ScreenCaptureService captureService;
    // Note: WebRTC components would be added when integrating with react-native-webrtc
    // private VideoCapturer videoCapturer;
    // private VideoSource videoSource;
    // private VideoTrack videoTrack;
    private boolean isCapturing = false;
    private String streamId = null;
    private Promise capturePromise;

    private final ActivityEventListener activityEventListener = new BaseActivityEventListener() {
        @Override
        public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
            if (requestCode == REQUEST_MEDIA_PROJECTION) {
                if (resultCode == Activity.RESULT_OK && data != null) {
                    mediaProjection = mediaProjectionManager.getMediaProjection(resultCode, data);
                    if (mediaProjection != null) {
                        isCapturing = true;
                        streamId = UUID.randomUUID().toString();
                        
                        // Setup WebRTC video capturer
                        setupVideoCapturer();
                        
                        WritableMap params = Arguments.createMap();
                        params.putString("streamId", streamId);
                        sendEvent("ScreenCapture:started", params);
                        
                        if (capturePromise != null) {
                            WritableMap result = Arguments.createMap();
                            result.putString("streamId", streamId);
                            capturePromise.resolve(result);
                            capturePromise = null;
                        }
                    } else {
                        if (capturePromise != null) {
                            capturePromise.reject("CAPTURE_ERROR", "Failed to create media projection");
                            capturePromise = null;
                        }
                    }
                } else {
                    if (capturePromise != null) {
                        capturePromise.reject("PERMISSION_DENIED", "User denied screen capture permission");
                        capturePromise = null;
                    }
                }
            }
        }
    };

    public ScreenCaptureModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
        this.reactContext.addActivityEventListener(activityEventListener);
        this.mediaProjectionManager = (MediaProjectionManager) reactContext.getSystemService(Context.MEDIA_PROJECTION_SERVICE);
    }

    @Override
    public String getName() {
        return "ScreenCaptureModule";
    }

    @ReactMethod
    public void isAvailable(Promise promise) {
        try {
            boolean available = mediaProjectionManager != null;
            promise.resolve(available);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void startCapture(Promise promise) {
        if (isCapturing) {
            promise.reject("ALREADY_CAPTURING", "Screen capture is already in progress");
            return;
        }

        if (mediaProjectionManager == null) {
            promise.reject("NOT_AVAILABLE", "MediaProjectionManager is not available");
            return;
        }

        Activity currentActivity = getCurrentActivity();
        if (currentActivity == null) {
            promise.reject("NO_ACTIVITY", "No current activity available");
            return;
        }

        this.capturePromise = promise;
        
        // Request screen capture permission
        Intent captureIntent = mediaProjectionManager.createScreenCaptureIntent();
        currentActivity.startActivityForResult(captureIntent, REQUEST_MEDIA_PROJECTION);
    }

    @ReactMethod
    public void stopCapture(Promise promise) {
        if (!isCapturing) {
            promise.reject("NOT_CAPTURING", "Screen capture is not in progress");
            return;
        }

        try {
            if (mediaProjection != null) {
                mediaProjection.stop();
                mediaProjection = null;
            }

            isCapturing = false;
            streamId = null;
            
            WritableMap params = Arguments.createMap();
            sendEvent("ScreenCapture:stopped", params);
            
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("STOP_ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void isCapturing(Promise promise) {
        promise.resolve(isCapturing);
    }

    private void setupVideoCapturer() {
        try {
            // Create video capturer using ScreenCaptureService
            captureService = new ScreenCaptureService();
            captureService.setMediaProjection(mediaProjection);
            
            // Note: WebRTC integration would go here:
            // 1. Create VideoCapturer from ScreenCaptureService
            // 2. Initialize with SurfaceTextureHelper and CapturerObserver
            // 3. Create VideoSource from PeerConnectionFactory
            // 4. Create VideoTrack from VideoSource
            // 5. Add track to peer connection
            
            // This requires react-native-webrtc to be properly integrated
            // For now, this is a placeholder
            
            Log.d(TAG, "Video capturer setup complete");
        } catch (Exception e) {
            Log.e(TAG, "Error setting up video capturer", e);
        }
    }

    private void sendEvent(String eventName, WritableMap params) {
        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
            .emit(eventName, params);
    }
}
