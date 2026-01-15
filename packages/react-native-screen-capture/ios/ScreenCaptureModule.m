//
//  ScreenCaptureModule.m
//  react-native-screen-capture
//

#import "ScreenCaptureModule.h"
#import <React/RCTLog.h>
#import <ReplayKit/ReplayKit.h>

@implementation ScreenCaptureModule {
    RPScreenRecorder *_screenRecorder;
    BOOL _isCapturing;
    NSString *_streamId;
}

RCT_EXPORT_MODULE(ScreenCaptureModule);

+ (BOOL)requiresMainQueueSetup {
    return YES;
}

- (instancetype)init {
    self = [super init];
    if (self) {
        _screenRecorder = [RPScreenRecorder sharedRecorder];
        _screenRecorder.delegate = self;
        _isCapturing = NO;
        _streamId = nil;
    }
    return self;
}

- (NSArray<NSString *> *)supportedEvents {
    return @[@"ScreenCapture:started", @"ScreenCapture:stopped", @"ScreenCapture:error"];
}

RCT_EXPORT_METHOD(isAvailable:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    BOOL available = [RPScreenRecorder sharedRecorder].isAvailable;
    resolve(@(available));
}

RCT_EXPORT_METHOD(startCapture:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    if (_isCapturing) {
        reject(@"ALREADY_CAPTURING", @"Screen capture is already in progress", nil);
        return;
    }

    if (!_screenRecorder.isAvailable) {
        reject(@"NOT_AVAILABLE", @"Screen capture is not available on this device", nil);
        return;
    }

    // Generate unique stream ID
    _streamId = [[NSUUID UUID] UUIDString];

    // Start screen recording
    [_screenRecorder startCaptureWithHandler:^(CMSampleBufferRef sampleBuffer, RPSampleBufferType bufferType, NSError *error) {
        if (error) {
            [self sendEventWithName:@"ScreenCapture:error" body:@{@"error": error.localizedDescription}];
            reject(@"CAPTURE_ERROR", error.localizedDescription, error);
            return;
        }

        if (!_isCapturing) {
            _isCapturing = YES;
            [self sendEventWithName:@"ScreenCapture:started" body:@{@"streamId": _streamId}];
            resolve(@{@"streamId": _streamId});
        }

        // Convert CMSampleBuffer to video frame
        // Note: This is a simplified version. In production, you would:
        // 1. Extract video frames from CMSampleBuffer
        // 2. Convert to format compatible with WebRTC
        // 3. Send to WebRTC peer connection
        
    } completionHandler:^(NSError *error) {
        if (error) {
            [self sendEventWithName:@"ScreenCapture:error" body:@{@"error": error.localizedDescription}];
            reject(@"CAPTURE_ERROR", error.localizedDescription, error);
        }
    }];
}

RCT_EXPORT_METHOD(stopCapture:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    if (!_isCapturing) {
        reject(@"NOT_CAPTURING", @"Screen capture is not in progress", nil);
        return;
    }

    [_screenRecorder stopCaptureWithHandler:^(NSError *error) {
        if (error) {
            [self sendEventWithName:@"ScreenCapture:error" body:@{@"error": error.localizedDescription}];
            reject(@"STOP_ERROR", error.localizedDescription, error);
            return;
        }

        _isCapturing = NO;
        _streamId = nil;
        [self sendEventWithName:@"ScreenCapture:stopped" body:@{}];
        resolve(@{@"success": @YES});
    }];
}

RCT_EXPORT_METHOD(isCapturing:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    resolve(@(_isCapturing));
}

#pragma mark - RPScreenRecorderDelegate

- (void)screenRecorder:(RPScreenRecorder *)screenRecorder didStopRecordingWithError:(NSError *)error previewViewController:(RPPreviewViewController *)previewViewController {
    if (error) {
        [self sendEventWithName:@"ScreenCapture:error" body:@{@"error": error.localizedDescription}];
    }
    _isCapturing = NO;
    _streamId = nil;
}

- (void)screenRecorderDidChangeAvailability:(RPScreenRecorder *)screenRecorder {
    // Handle availability changes
}

@end
