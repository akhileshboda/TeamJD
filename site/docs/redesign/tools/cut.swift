import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers
// usage: cut in.png out.png px py   (px,py = a point on the subject, 0-1 from top-left)
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1])
let px = Double(a[3])!, py = Double(a[4])!
let handler = VNImageRequestHandler(url: url)
let req = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([req])
guard let obs = req.results?.first else { print("no subject"); exit(1) }
print("instances:", obs.allInstances.count)
// pick the instance under the point
let mask = obs.instanceMask
CVPixelBufferLockBaseAddress(mask, .readOnly)
let w = CVPixelBufferGetWidth(mask), h = CVPixelBufferGetHeight(mask)
let row = CVPixelBufferGetBytesPerRow(mask)
let base = CVPixelBufferGetBaseAddress(mask)!.assumingMemoryBound(to: UInt8.self)
let label = Int(base[Int(py * Double(h)) * row + Int(px * Double(w))])
CVPixelBufferUnlockBaseAddress(mask, .readOnly)
print("label at point:", label)
let set: IndexSet = label > 0 ? IndexSet(integer: label) : obs.allInstances
let buf = try obs.generateMaskedImage(ofInstances: set, from: handler, croppedToInstancesExtent: false)
let ci = CIImage(cvPixelBuffer: buf)
let ctx = CIContext()
try ctx.writePNGRepresentation(of: ci, to: URL(fileURLWithPath: a[2]), format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
print("ok", w, h)
