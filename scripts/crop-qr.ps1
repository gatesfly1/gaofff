# 从微信「我的 → 二维码」导出的图片中裁出二维码本体
#
# 用法（把导出的图片路径改成实际路径）：
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/crop-qr.ps1 <源图片路径>
#
# 微信导出的图包含昵称和底部说明文字，直接用会不清晰。
# 本脚本自动定位中部深色像素的包围盒，裁成正方形并输出 600×600 PNG。
param(
  [string]$Src = 'C:\Users\Administrator\Desktop\34d9b08759871800dba4e63b1a266a33.jpg'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$Out = Join-Path (Split-Path $PSScriptRoot -Parent) 'src\assets\wechat-qr.png'

if (-not (Test-Path -LiteralPath $Src)) { throw "找不到源图片：$Src" }

$bmp = New-Object System.Drawing.Bitmap($Src)
$w = $bmp.Width
$h = $bmp.Height

# 只在中部区域寻找二维码（排除顶部昵称与底部说明文字）
$y0 = [int]($h * 0.20)
$y1 = [int]($h * 0.88)

$rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
$data = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$stride = $data.Stride
$bytes = New-Object byte[] ($stride * $h)
[System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
$bmp.UnlockBits($data)

$minX = $w; $maxX = 0; $minY = $h; $maxY = 0
for ($y = $y0; $y -lt $y1; $y++) {
  $row = $y * $stride
  for ($x = 0; $x -lt $w; $x++) {
    $i = $row + $x * 3
    $b = $bytes[$i]; $g = $bytes[$i + 1]; $r = $bytes[$i + 2]
    if ($r -lt 128 -and $g -lt 128 -and $b -lt 128) {
      if ($x -lt $minX) { $minX = $x }
      if ($x -gt $maxX) { $maxX = $x }
      if ($y -lt $minY) { $minY = $y }
      if ($y -gt $maxY) { $maxY = $y }
    }
  }
}
$bmp.Dispose()

if ($maxX -le $minX) { throw '未在图片中部找到二维码，请检查源图片' }
Write-Output "QR bbox: X $minX..$maxX  Y $minY..$maxY  (${w}x${h})"

# 加 12px 边距，并校正为正方形
$pad = 12
$cx = [int](($minX + $maxX) / 2)
$cy = [int](($minY + $maxY) / 2)
$half = [int]([Math]::Max($maxX - $minX, $maxY - $minY) / 2) + $pad
$sx = [Math]::Max(0, $cx - $half)
$sy = [Math]::Max(0, $cy - $half)
$sw = [Math]::Min($half * 2, $w - $sx)
$sh = [Math]::Min($half * 2, $h - $sy)

$src2 = [System.Drawing.Image]::FromFile($Src)
$dst = New-Object System.Drawing.Bitmap(400, 400)
$g2 = [System.Drawing.Graphics]::FromImage($dst)
$g2.Clear([System.Drawing.Color]::White)
$g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g2.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g2.DrawImage($src2, (New-Object System.Drawing.Rectangle(0, 0, 400, 400)), $sx, $sy, $sw, $sh, [System.Drawing.GraphicsUnit]::Pixel)
$g2.Dispose()
$src2.Dispose()

# 逐像素阈值化为纯黑白，去掉 JPEG 噪点，纯色块 PNG 压缩率高
$out24 = New-Object System.Drawing.Bitmap(400, 400, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$orect = New-Object System.Drawing.Rectangle(0, 0, 400, 400)
$odata = $out24.LockBits($orect, [System.Drawing.Imaging.ImageLockMode]::WriteOnly, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$ostride = $odata.Stride
$obytes = New-Object byte[] ($ostride * 400)

$rect2 = New-Object System.Drawing.Rectangle(0, 0, 400, 400)
$ddata = $dst.LockBits($rect2, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
$dstride = $ddata.Stride
$db = New-Object byte[] ($dstride * 400)
[System.Runtime.InteropServices.Marshal]::Copy($ddata.Scan0, $db, 0, $db.Length)
$dst.UnlockBits($ddata)

for ($y = 0; $y -lt 400; $y++) {
  $row = $y * $dstride
  $orow = $y * $ostride
  for ($x = 0; $x -lt 400; $x++) {
    $i = $row + $x * 3
    $lum = ($db[$i] + $db[$i + 1] + $db[$i + 2]) / 3
    if ($lum -lt 140) {
      $obytes[$orow + $x * 3] = 16
      $obytes[$orow + $x * 3 + 1] = 18
      $obytes[$orow + $x * 3 + 2] = 21
    } else {
      $obytes[$orow + $x * 3] = 255
      $obytes[$orow + $x * 3 + 1] = 255
      $obytes[$orow + $x * 3 + 2] = 255
    }
  }
}
[System.Runtime.InteropServices.Marshal]::Copy($obytes, 0, $odata.Scan0, $obytes.Length)
$out24.UnlockBits($odata)
$dst.Dispose()

$out24.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$out24.Dispose()

Write-Output "Saved $Out  (cropped from $sx,$sy ${sw}x${sh}, 400x400 binarized)"
