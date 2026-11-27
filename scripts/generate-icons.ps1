# Generate installation sizes using the existing favicon symbol and palette.
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
[xml]$source = Get-Content (Join-Path $projectRoot 'public/favicon.svg') -Raw
$ink = [System.Drawing.ColorTranslator]::FromHtml($source.svg.rect[0].fill)
$marker = [System.Drawing.ColorTranslator]::FromHtml($source.svg.rect[1].fill)
$paper = [System.Drawing.ColorTranslator]::FromHtml($source.svg.text.fill)
$outputDirectory = Join-Path $projectRoot 'public/icons'
New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
$targets = @(
    @{ Name = 'pwa-192.png'; Size = 192 },
    @{ Name = 'pwa-512.png'; Size = 512 },
    @{ Name = 'pwa-maskable-512.png'; Size = 512 },
    @{ Name = 'apple-touch-icon.png'; Size = 180 }
)
foreach ($target in $targets) {
    $bitmap = New-Object System.Drawing.Bitmap($target.Size, $target.Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.Clear($ink)
    $scale = $target.Size / 32.0
    $graphics.ScaleTransform($scale, $scale)
    $markerBrush = New-Object System.Drawing.SolidBrush($marker)
    $paperBrush = New-Object System.Drawing.SolidBrush($paper)
    $graphics.FillRectangle($markerBrush, 7, 21, 18, 4)
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $family = New-Object System.Drawing.FontFamily('Georgia')
    $path.AddString('v', $family, [int][System.Drawing.FontStyle]::Italic, 22, [System.Drawing.PointF]::new(0, 0), [System.Drawing.StringFormat]::GenericTypographic)
    $bounds = $path.GetBounds()
    $matrix = New-Object System.Drawing.Drawing2D.Matrix
    $matrix.Translate(16 - ($bounds.X + $bounds.Width / 2), 22 - $bounds.Bottom)
    $path.Transform($matrix)
    $graphics.FillPath($paperBrush, $path)
    $bitmap.Save((Join-Path $outputDirectory $target.Name), [System.Drawing.Imaging.ImageFormat]::Png)
    $matrix.Dispose()
    $path.Dispose()
    $family.Dispose()
    $markerBrush.Dispose()
    $paperBrush.Dispose()
    $graphics.Dispose()
    $bitmap.Dispose()
}
