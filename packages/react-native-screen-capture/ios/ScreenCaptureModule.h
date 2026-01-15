//
//  ScreenCaptureModule.h
//  react-native-screen-capture
//

#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#import <ReplayKit/ReplayKit.h>

@interface ScreenCaptureModule : RCTEventEmitter <RCTBridgeModule, RPScreenRecorderDelegate>

@end
