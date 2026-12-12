import AVFoundation
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

struct FrameManifest: Codable {
    let frameCount: Int
    let width: Int
    let height: Int
    let fps: Int
    let pattern: String
}

enum ExtractionError: Error, CustomStringConvertible {
    case invalidArguments
    case noVideoTrack
    case invalidDimensions
    case contextCreationFailed
    case pngWriteFailed(Int)
    case cwebpFailed(Int, Int32)

    var description: String {
        switch self {
        case .invalidArguments:
            return "Usage: swift scripts/extract_frames.swift <input.mp4> <output_dir> [fps=24] [target_width=1600]"
        case .noVideoTrack:
            return "No video track found in input asset."
        case .invalidDimensions:
            return "Video track has invalid dimensions."
        case .contextCreationFailed:
            return "Failed to create CoreGraphics bitmap context."
        case .pngWriteFailed(let index):
            return "Failed to write temporary PNG for frame \(index)."
        case .cwebpFailed(let index, let status):
            return "cwebp failed for frame \(index) with exit code \(status)."
        }
    }
}

func resizeImage(_ source: CGImage, width: Int, height: Int) throws -> CGImage {
    let colorSpace = CGColorSpaceCreateDeviceRGB()
    let bitmapInfo = CGImageAlphaInfo.premultipliedLast.rawValue
    guard let context = CGContext(
        data: nil,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: 0,
        space: colorSpace,
        bitmapInfo: bitmapInfo
    ) else {
        throw ExtractionError.contextCreationFailed
    }
    context.interpolationQuality = .high
    context.draw(source, in: CGRect(x: 0, y: 0, width: width, height: height))
    guard let resized = context.makeImage() else {
        throw ExtractionError.contextCreationFailed
    }
    return resized
}

func writePNG(_ image: CGImage, to url: URL) -> Bool {
    guard let destination = CGImageDestinationCreateWithURL(
        url as CFURL,
        UTType.png.identifier as CFString,
        1,
        nil
    ) else {
        return false
    }
    CGImageDestinationAddImage(destination, image, nil)
    return CGImageDestinationFinalize(destination)
}

func runCwebp(inputPNG: URL, outputWebP: URL) throws -> Int32 {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/opt/homebrew/bin/cwebp")
    process.arguments = ["-quiet", "-q", "82", inputPNG.path, "-o", outputWebP.path]
    try process.run()
    process.waitUntilExit()
    return process.terminationStatus
}

func extractFrames() async throws {
    let args = CommandLine.arguments
    guard args.count >= 3 else {
        throw ExtractionError.invalidArguments
    }

    let inputURL = URL(fileURLWithPath: args[1])
    let outputDir = URL(fileURLWithPath: args[2], isDirectory: true)
    let fps = args.count >= 4 ? (Int(args[3]) ?? 24) : 24
    let targetWidth = args.count >= 5 ? (Int(args[4]) ?? 1600) : 1600

    try FileManager.default.createDirectory(at: outputDir, withIntermediateDirectories: true)

    let asset = AVURLAsset(url: inputURL)
    let tracks = try await asset.loadTracks(withMediaType: .video)
    guard let videoTrack = tracks.first else {
        throw ExtractionError.noVideoTrack
    }

    let rawSize = try await videoTrack.load(.naturalSize)
    let transform = try await videoTrack.load(.preferredTransform)
    let transformedSize = rawSize.applying(transform)
    let naturalWidth = abs(transformedSize.width)
    let naturalHeight = abs(transformedSize.height)
    guard naturalWidth > 0, naturalHeight > 0 else {
        throw ExtractionError.invalidDimensions
    }

    let targetHeight = Int((Double(targetWidth) * Double(naturalHeight / naturalWidth)).rounded())

    let duration = try await asset.load(.duration)
    let durationSeconds = CMTimeGetSeconds(duration)
    let frameCount = max(1, Int(floor(durationSeconds * Double(fps))))

    let generator = AVAssetImageGenerator(asset: asset)
    generator.appliesPreferredTrackTransform = true
    generator.requestedTimeToleranceBefore = .zero
    generator.requestedTimeToleranceAfter = .zero

    var writtenFrames = 0
    for i in 0..<frameCount {
        let frameNumber = i + 1
        let sampleTime = CMTime(value: CMTimeValue(i), timescale: CMTimeScale(fps))
        let cgImage = try generator.copyCGImage(at: sampleTime, actualTime: nil)
        let resized = try resizeImage(cgImage, width: targetWidth, height: targetHeight)

        let pngURL = outputDir.appendingPathComponent(String(format: ".tmp_frame_%04d.png", frameNumber))
        let webpURL = outputDir.appendingPathComponent(String(format: "frame_%04d.webp", frameNumber))

        defer {
            try? FileManager.default.removeItem(at: pngURL)
        }

        guard writePNG(resized, to: pngURL) else {
            throw ExtractionError.pngWriteFailed(frameNumber)
        }

        let status = try runCwebp(inputPNG: pngURL, outputWebP: webpURL)
        if status != 0 {
            throw ExtractionError.cwebpFailed(frameNumber, status)
        }

        writtenFrames += 1
    }

    let manifest = FrameManifest(
        frameCount: writtenFrames,
        width: targetWidth,
        height: targetHeight,
        fps: fps,
        pattern: "/frames/frame_%04d.webp"
    )
    let encoder = JSONEncoder()
    encoder.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
    let manifestData = try encoder.encode(manifest)
    let manifestURL = outputDir.appendingPathComponent("manifest.json")
    try manifestData.write(to: manifestURL)

    print("Extracted \(writtenFrames) frames (\(targetWidth)x\(targetHeight) @ \(fps)fps) from \(String(format: "%.3f", durationSeconds))s video to \(outputDir.path)")
}

let semaphore = DispatchSemaphore(value: 0)
var exitCode: Int32 = 0

Task {
    do {
        try await extractFrames()
    } catch {
        fputs("Error: \(error)\n", stderr)
        exitCode = 1
    }
    semaphore.signal()
}

semaphore.wait()
exit(exitCode)
