import Foundation
import Metal

// Writes raw RGBA8 frames to stdout. The time interval is half-open for gapless looping.
let args = CommandLine.arguments.dropFirst().map { Int($0)! }
let (width, height, count, scene, samples) = (args[0], args[1], args[2], args[3], args[4])
let device = MTLCreateSystemDefaultDevice()!
let queue = device.makeCommandQueue()!
let code = try String(contentsOfFile: "creative/render/scene.metal", encoding: .utf8)
let library = try device.makeLibrary(source: "#define SCENE \(scene)\n" + code, options:nil)
let pipeline = try device.makeComputePipelineState(function: library.makeFunction(name: "render")!)
let length = width * height * 4
let buffer = device.makeBuffer(length: length, options: .storageModeShared)!
for i in 0..<count {
    autoreleasepool {
        let command = queue.makeCommandBuffer()!
        let encoder = command.makeComputeCommandEncoder()!
        encoder.setComputePipelineState(pipeline)
        var params = SIMD4<Float>(Float(width),Float(height),Float(i)/Float(count),Float(samples))
        encoder.setBytes(&params, length:16, index:0)
        encoder.setBuffer(buffer,offset:0,index:1)
        encoder.dispatchThreads(MTLSize(width:width,height:height,depth:1),
           threadsPerThreadgroup: MTLSize(width:16,height:8,depth:1))
        encoder.endEncoding()
        command.commit()
        command.waitUntilCompleted()
        precondition(command.status == .completed)
        FileHandle.standardOutput.write(Data(bytesNoCopy:buffer.contents(),count:length,deallocator:.none))
    }
}
