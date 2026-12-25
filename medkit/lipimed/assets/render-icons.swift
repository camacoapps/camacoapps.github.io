import AppKit

func color(_ hex: UInt32) -> NSColor {
    NSColor(srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: 1)
}
func render(_ size: Int, _ maskable: Bool, _ filename: String, _ apple: Bool = false) {
    let image = NSImage(size: NSSize(width: size, height: size), flipped: true) { rect in
        let context = NSGraphicsContext.current!.cgContext
        context.scaleBy(x: CGFloat(size) / 512, y: CGFloat(size) / 512)
        color(0xA82032).setFill()
        if maskable { NSBezierPath(rect: NSRect(x: 0, y: 0, width: 512, height: 512)).fill(); context.translateBy(x: 56, y: 56); context.scaleBy(x: 400.0 / 512, y: 400.0 / 512) }
        else if apple { NSBezierPath(rect: NSRect(x: 0, y: 0, width: 512, height: 512)).fill() }
        else { NSBezierPath(roundedRect: NSRect(x: 0, y: 0, width: 512, height: 512), xRadius: 108, yRadius: 108).fill() }
        for (x,y,r,inner) in [(136,150,68,45),(271,214,48,30),(375,268,30,16)] {
            let path = NSBezierPath(ovalIn: NSRect(x: x-r, y: y-r, width: 2*r, height: 2*r))
            color(0xF2B544).setFill(); path.fill()
            let ring = NSBezierPath(ovalIn: NSRect(x: x-inner, y: y-inner, width: 2*inner, height: 2*inner))
            color(0xFFF1D1).setStroke(); ring.lineWidth = 10; ring.stroke()
        }
        color(0xFFF5E5).setStroke()
        let arrow = NSBezierPath(); arrow.lineWidth = 19; arrow.lineCapStyle = .round; arrow.lineJoinStyle = .round
        arrow.move(to: NSPoint(x: 91, y: 325)); arrow.curve(to: NSPoint(x: 391, y: 384), controlPoint1: NSPoint(x: 175, y: 350), controlPoint2: NSPoint(x: 257, y: 381)); arrow.move(to: NSPoint(x: 362, y: 356)); arrow.line(to: NSPoint(x: 393, y: 385)); arrow.line(to: NSPoint(x: 357, y: 410)); arrow.stroke()
        return true
    }
    let rep = NSBitmapImageRep(data: image.tiffRepresentation!)!
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: filename))
}
let path = CommandLine.arguments[1]
render(32, false, path + "/favicon.png")
render(180, false, path + "/apple-touch-icon.png", true)
render(192, false, path + "/icon-192.png")
render(512, false, path + "/icon-512.png")
render(512, true, path + "/icon-maskable-512.png")
