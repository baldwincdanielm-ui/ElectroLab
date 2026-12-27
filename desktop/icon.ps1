# Rasterize the same rounded square and oscilloscope trace as the application header.
param([string]$File)
Add-Type -AssemblyName System.Drawing
$sizes = 16,20,24,32,40,48,64,96,128,256
$writer = [IO.BinaryWriter]::new([IO.File]::Create($File))
try {
    $writer.Write([uint16]0)
    $writer.Write([uint16]1)
    $writer.Write([uint16]$sizes.Length)
    $offset = 6 + 16 * $sizes.Length
    foreach ($size in $sizes) {
        $bitmap = [Drawing.Bitmap]::new($size, $size)
        $canvas = [Drawing.Graphics]::FromImage($bitmap)
        $curve = [Drawing.Drawing2D.GraphicsPath]::new()
        $fill = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(65,226,205))
        $stroke = [Drawing.Pen]::new([Drawing.Color]::FromArgb(12,24,34), [single]2.8)
        $stream = [IO.MemoryStream]::new()
        try {
            $canvas.SmoothingMode = 'AntiAlias'
            $canvas.PixelOffsetMode = 'Half'
            $canvas.ScaleTransform($size / 38, $size / 38)
            $curve.AddArc(0,0,22,22,180,90)
            $curve.AddArc(16,0,22,22,270,90)
            $curve.AddArc(16,16,22,22,0,90)
            $curve.AddArc(0,16,22,22,90,90)
            $curve.CloseFigure()
            $canvas.FillPath($fill,$curve)
            $stroke.LineJoin = 'Round'
            $stroke.StartCap = $stroke.EndCap = 'Round'
            $canvas.DrawLines($stroke,[Drawing.Point[]]@(
              [Drawing.Point]::new(5,20),[Drawing.Point]::new(12,20),[Drawing.Point]::new(16,9),
              [Drawing.Point]::new(22,29),[Drawing.Point]::new(26,18),[Drawing.Point]::new(33,18)
            ))
            $bitmap.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
            $writer.Write([byte]($size % 256))
            $writer.Write([byte]($size % 256))
            $writer.Write([uint16]0)
            $writer.Write([uint16]1)
            $writer.Write([uint16]32)
            $writer.Write([uint32]$stream.Length)
            $writer.Write([uint32]$offset)
            $resume = $writer.BaseStream.Position
            $writer.BaseStream.Position = $offset
            $writer.Write($stream.ToArray())
            $offset += $stream.Length
            $writer.BaseStream.Position = $resume
        } finally {
            $stream.Dispose(); $stroke.Dispose(); $fill.Dispose()
            $curve.Dispose(); $canvas.Dispose(); $bitmap.Dispose()
        }
    }
} finally { $writer.Dispose() }
