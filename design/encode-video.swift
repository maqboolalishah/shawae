// Turns a stock clip into a quiet, small, seamless background loop. macOS only, no installs.
// swift design/encode-video.swift in.mp4 out.mp4 width height centreX(0-1) kilobits
import AVFoundation
let a = CommandLine.arguments
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1])), out = URL(fileURLWithPath: a[2])
let W = Double(a[3])!, H = Double(a[4])!, cx = Double(a[5])!, kb = Int(a[6])!
let src = asset.tracks(withMediaType: .video)[0], size = src.naturalSize
let t = src.timeRange.duration, f = CMTime(seconds: 1.2, preferredTimescale: 600), body = t - f
// The clip's last moments fade out over its first ones, so the end runs straight into the start.
let comp = AVMutableComposition()
let main = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
let tail = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try main.insertTimeRange(CMTimeRange(start: .zero, duration: body), of: src, at: .zero)
try tail.insertTimeRange(CMTimeRange(start: body, duration: f), of: src, at: .zero)
let k = max(W / size.width, H / size.height)
let x = min(0, max(W - size.width * k, W / 2 - size.width * k * cx)), y = (H - size.height * k) / 2
let fit = CGAffineTransform(a: k, b: 0, c: 0, d: k, tx: x, ty: y)
let top = AVMutableVideoCompositionLayerInstruction(assetTrack: tail), base = AVMutableVideoCompositionLayerInstruction(assetTrack: main)
top.setTransform(fit, at: .zero); base.setTransform(fit, at: .zero)
top.setOpacityRamp(fromStartOpacity: 1, toEndOpacity: 0, timeRange: CMTimeRange(start: .zero, duration: f)); top.setOpacity(0, at: f)
let ins = AVMutableVideoCompositionInstruction(); ins.timeRange = CMTimeRange(start: .zero, duration: body); ins.layerInstructions = [top, base]
let vc = AVMutableVideoComposition(); vc.renderSize = CGSize(width: W, height: H); vc.frameDuration = CMTime(value: 1, timescale: 24); vc.instructions = [ins]
let reader = try AVAssetReader(asset: comp)
let ro = AVAssetReaderVideoCompositionOutput(videoTracks: comp.tracks(withMediaType: .video), videoSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange])
ro.videoComposition = vc; reader.add(ro)
try? FileManager.default.removeItem(at: out)
let writer = try AVAssetWriter(outputURL: out, fileType: .mp4); writer.shouldOptimizeForNetworkUse = true
let wi = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: kb * 1000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 96]])
writer.add(wi); reader.startReading(); writer.startWriting(); writer.startSession(atSourceTime: .zero)
while let b = ro.copyNextSampleBuffer() { while !wi.isReadyForMoreMediaData { usleep(2000) }; wi.append(b) }
wi.markAsFinished()
let done = DispatchSemaphore(value: 0); writer.finishWriting { done.signal() }; done.wait()
print(writer.status == .completed ? "ok \(body.seconds)s" : "failed \(String(describing: writer.error ?? reader.error))")
