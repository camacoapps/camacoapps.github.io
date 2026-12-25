import AppKit

func render(_ size: Int, _ maskable: Bool, _ filename: String, _ apple: Bool = false) {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: true) { _ in
        let context = NSGraphicsContext.current!.cgContext
        context.scaleBy(x: CGFloat(size) / 512, y: CGFloat(size) / 512)
        NSColor(srgbRed: 8/255, green: 124/255, blue: 114/255, alpha: 1).setFill()
        if maskable || apple { NSBezierPath(rect: NSRect(x: 0, y: 0, width: 512, height: 512)).fill() }
        else { NSBezierPath(roundedRect: NSRect(x: 0, y: 0, width: 512, height: 512), xRadius: 112, yRadius: 112).fill() }
        let scale: CGFloat = maskable ? 0.70 : 1
        context.translateBy(x: 256, y: 256)
        context.scaleBy(x: scale, y: scale)
        context.translateBy(x: -256, y: -256)
        NSColor.white.setFill()
        let path = NSBezierPath()
        path.move(to: NSPoint(x: 208, y: 112))
        for point in [(304,112),(304,208),(400,208),(400,304),(304,304),(304,400),(208,400),(208,304),(112,304),(112,208),(208,208)] { path.line(to: NSPoint(x: point.0, y: point.1)) }
        path.close(); path.fill()
        return true
    }
    let bitmap = NSBitmapImageRep(data: image.tiffRepresentation!)!
    try! bitmap.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: filename))
}
let path = CommandLine.arguments[1]
render(180, false, path + "/medkit-apple-touch.png", true)
render(192, false, path + "/medkit-192.png")
render(512, false, path + "/medkit-512.png")
render(512, true, path + "/medkit-maskable-512.png")
