Pod::Spec.new do |s|
  s.name = 'WayneHealth'
  s.version = '2.4.0'
  s.summary = 'Local read-only step aggregation for Wayne Protocol'
  s.license = { :type => 'Proprietary', :text => 'See project LICENCE.MD' }
  s.homepage = 'https://github.com/AAT2003nk/WAYNE-PROTOCOL-v1.2'
  s.author = 'Wayne Protocol'
  s.source = { :git => s.homepage + '.git', :tag => s.version.to_s }
  s.source_files = 'ios/Sources/WayneHealthPlugin/**/*.{swift,h,m}'
  s.ios.deployment_target = '15.0'
  s.dependency 'Capacitor'
  s.framework = 'HealthKit'
  s.swift_version = '5.9'
end
