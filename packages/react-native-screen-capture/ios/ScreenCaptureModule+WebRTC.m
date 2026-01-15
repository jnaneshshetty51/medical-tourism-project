//
//  ScreenCaptureModule+WebRTC.m
//  WebRTC Integration for Screen Capture
//

#import "ScreenCaptureModule.h"
#import <WebRTC/WebRTC.h>
#import <React/RCTLog.h>

@interface ScreenCaptureModule (WebRTC)
@property (nonatomic, strong) RTCVideoSource *videoSource;
@property (nonatomic, strong) RTCVideoTrack *videoTrack;
@end

@implementation ScreenCaptureModule (WebRTC)

- (void)setupWebRTCVideoSource {
    // Create video source for WebRTC
    RTCPeerConnectionFactory *factory = [[RTCPeerConnectionFactory alloc] init];
    self.videoSource = [factory videoSource];
    
    // Create video track
    self.videoTrack = [factory videoTrackWithSource:self.videoSource trackId:@"screen-share"];
}

- (void)processVideoFrame:(CMSampleBufferRef)sampleBuffer {
    if (!self.videoSource) {
        [self setupWebRTCVideoSource];
    }
    
    // Convert CMSampleBuffer to RTCVideoFrame
    // This is a simplified version - in production, you would:
    // 1. Extract CVPixelBuffer from CMSampleBuffer
    // 2. Convert to RTCVideoFrame
    // 3. Send to video source
    
    CVImageBufferRef imageBuffer = CMSampleBufferGetImageBuffer(sampleBuffer);
    if (imageBuffer) {
        CVPixelBufferLockBaseAddress(imageBuffer, 0);
        
        // Get buffer properties
        size_t width = CVPixelBufferGetWidth(imageBuffer);
        size_t height = CVPixelBufferGetHeight(imageBuffer);
        OSType pixelFormat = CVPixelBufferGetPixelFormatType(imageBuffer);
        
        // Create RTCVideoFrame
        RTCVideoFrame *frame = [[RTCVideoFrame alloc] initWithPixelBuffer:imageBuffer
                                                               rotation:RTCVideoRotation_0
                                                            timeStampNs:CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(sampleBuffer)) * NSEC_PER_SEC];
        
        // Send frame to video source
        [self.videoSource capturer:nil didCaptureVideoFrame:frame];
        
        CVPixelBufferUnlockBaseAddress(imageBuffer, 0);
    }
}

- (RTCVideoTrack *)getVideoTrack {
    return self.videoTrack;
}

@end
