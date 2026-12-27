// Turns the pearl clip into the hero's background loop: Shawae violet, pearls rolling in and then away again, no cut.
// macOS only, no installs. swiftc -O design/pearl-film.swift -o film && ./film in.mp4 out.mp4 width height middle(0-1) kilobits
import AVFoundation
import CoreImage
let a = CommandLine.arguments, out = URL(fileURLWithPath: a[2])
let W = Double(a[3])!, H = Double(a[4])!, middle = Double(a[5])!, kb = Int(a[6])!
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1])), src = asset.tracks(withMediaType: .video)[0], ctx = CIContext()

// Dark to light: violet shadows, silver pearls, a creamy shine. With violet pearls they look like grapes.
let stops: [(Double, [Double])] = [(0, [0.08, 0.05, 0.13]), (0.35, [0.20, 0.14, 0.31]), (0.62, [0.41, 0.35, 0.48]), (0.80, [0.58, 0.54, 0.60]), (0.92, [0.82, 0.78, 0.79]), (1, [1.0, 0.97, 0.92])]
var bar = [UInt8]()
for i in 0..<256 {
  let x = Double(i) / 255, n = max(1, stops.firstIndex { $0.0 >= x } ?? 1), p = stops[n - 1], q = stops[n], t = (x - p.0) / (q.0 - p.0)
  bar += (0..<3).map { UInt8(255 * (p.1[$0] + (q.1[$0] - p.1[$0]) * t)) } + [255]
}
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
let map = CIImage(bitmapData: Data(bar), bytesPerRow: 1024, size: CGSize(width: 256, height: 1), format: .RGBA8, colorSpace: srgb)
let lo = Double(a.count > 7 ? a[7] : "0.12")!, hi = Double(a.count > 8 ? a[8] : "1.0")!

let reader = try AVAssetReader(asset: asset)
let ro = AVAssetReaderTrackOutput(track: src, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
reader.add(ro); reader.startReading()
var frames: [CVPixelBuffer] = []
while let s = ro.copyNextSampleBuffer(), let b = CMSampleBufferGetImageBuffer(s) {
  autoreleasepool {
    var im = CIImage(cvPixelBuffer: b).transformed(by: src.preferredTransform)
    if W > H { im = im.transformed(by: CGAffineTransform(rotationAngle: .pi / 2)) } // the clip is upright: on its side it fills a wide screen with smaller pearls
    im = im.transformed(by: CGAffineTransform(translationX: -im.extent.minX, y: -im.extent.minY))
    let k = max(W / im.extent.width, H / im.extent.height)
    im = im.applyingFilter("CILanczosScaleTransform", parameters: ["inputScale": k, "inputAspectRatio": 1])
    im = im.transformed(by: CGAffineTransform(translationX: -(im.extent.width - W) / 2, y: -(im.extent.height - H) * middle))
    let g = CGFloat(1 / (hi - lo)), l = CGFloat(-lo / (hi - lo)), row = CIVector(x: 0.3 * g, y: 0.55 * g, z: 0.15 * g, w: 0)
    im = im.applyingFilter("CILinearToSRGBToneCurve").applyingFilter("CIColorMatrix", parameters: ["inputRVector": row, "inputGVector": row, "inputBVector": row, "inputBiasVector": CIVector(x: l, y: l, z: l, w: 0)])
    im = im.applyingFilter("CIColorClamp").applyingFilter("CISRGBToneCurveToLinear").applyingFilter("CIColorMap", parameters: ["inputGradientImage": map])
    var o: CVPixelBuffer?
    CVPixelBufferCreate(nil, Int(W), Int(H), kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange, [kCVPixelBufferIOSurfacePropertiesKey: [:]] as CFDictionary, &o)
    CVBufferSetAttachment(o!, kCVImageBufferYCbCrMatrixKey, kCVImageBufferYCbCrMatrix_ITU_R_709_2, .shouldPropagate)
    CVBufferSetAttachment(o!, kCVImageBufferColorPrimariesKey, kCVImageBufferColorPrimaries_ITU_R_709_2, .shouldPropagate)
    CVBufferSetAttachment(o!, kCVImageBufferTransferFunctionKey, kCVImageBufferTransferFunction_ITU_R_709_2, .shouldPropagate)
    ctx.render(im, to: o!, bounds: CGRect(x: 0, y: 0, width: W, height: H), colorSpace: CGColorSpace(name: CGColorSpace.itur_709)!)
    frames.append(o!)
  }
}
let round = frames + frames.dropFirst().dropLast().reversed(), start = 80 // begin with pearls already on their way in
let loop = Array(round[start...] + round[..<start]), fps = Int32(src.nominalFrameRate.rounded())
try? FileManager.default.removeItem(at: out)
let writer = try AVAssetWriter(outputURL: out, fileType: .mp4); writer.shouldOptimizeForNetworkUse = true
let wi = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: kb * 1000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 120]])
let ad = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: wi)
writer.add(wi); writer.startWriting(); writer.startSession(atSourceTime: .zero)
for (i, f) in loop.enumerated() { while !wi.isReadyForMoreMediaData { usleep(2000) }; ad.append(f, withPresentationTime: CMTime(value: Int64(i), timescale: fps)) }
wi.markAsFinished()
let done = DispatchSemaphore(value: 0); writer.finishWriting { done.signal() }; done.wait()
print(writer.status == .completed ? "ok \(loop.count) frames, \(fps) a second" : "failed \(String(describing: writer.error))")
