require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'OpenWearablesRNSDK'
  s.version        = package['version']
  s.summary        = package['description']
  s.description    = package['description']
  s.license        = package['license']
  s.author         = package['author']
  s.homepage       = package['homepage']
  s.platforms      = {
    :ios => '16.4',
  }
  s.swift_version  = '5.9'
  s.source         = { git: 'https://github.com/the-momentum/open-wearables-react-native-sdk' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # CocoaPods trunk accepts no new versions since 2026-12-02, so the native SDK comes from its git tag
  # through Swift Package Manager. `spm_dependency` is provided by React Native 0.75+.
  spm_dependency(s,
    url: 'https://github.com/the-momentum/open_wearables_ios_sdk.git',
    requirement: { kind: 'exactVersion', version: '0.17.0' },
    products: ['OpenWearablesHealthSDK']
  )

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
