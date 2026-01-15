Pod::Spec.new do |s|
  s.name         = "react-native-screen-capture"
  s.version      = "1.0.0"
  s.summary      = "React Native module for screen capture"
  s.description  = <<-DESC
                   Screen capture module using ReplayKit (iOS) and MediaProjection (Android)
                   DESC
  s.homepage     = "https://github.com/your-org/react-native-screen-capture"
  s.license      = "MIT"
  s.author       = { "author" => "author@example.com" }
  s.platform     = :ios, "9.0"
  s.source       = { :git => "https://github.com/your-org/react-native-screen-capture.git", :tag => "#{s.version}" }
  s.source_files = "ios/**/*.{h,m}"
  s.requires_arc = true
  s.frameworks   = "ReplayKit", "AVFoundation"
  s.dependency "React-Core"
end
