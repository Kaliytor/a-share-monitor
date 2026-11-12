param(
  [Parameter(Mandatory = $true)][int]$Port,
  [Parameter(Mandatory = $true)][string]$Token,
  [Parameter(Mandatory = $true)][string]$StateDir
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Net.Http

[System.Windows.Forms.Application]::EnableVisualStyles()
[System.Windows.Forms.Application]::SetCompatibleTextRenderingDefault($false)

if (-not (Test-Path -LiteralPath $StateDir)) {
  New-Item -ItemType Directory -Path $StateDir -Force | Out-Null
}
$script:LogPath = Join-Path $StateDir 'floating.log'
$script:PidPath = Join-Path $StateDir 'floating.pid'
$script:Base = "http://127.0.0.1:$Port"
$script:Headers = @{ 'X-AShare-Token' = $Token }
$script:Snapshot = $null
$script:Failures = 0
$script:Scroll = 0
$script:Interaction = $null
$script:ResizeDir = $null
$script:DragStart = [System.Drawing.Point]::Empty
$script:BoundsStart = [System.Drawing.Rectangle]::Empty
$script:Moved = $false
$script:LastClickAt = 0
$script:LastClickPoint = [System.Drawing.Point]::Empty
$script:Closing = $false
$script:Released = $false
$script:MutexAcquired = $false
$script:Form = $null
$script:Timer = $null
$script:ThemeName = 'light'
$script:Scale = 1.0
$script:MinWidth = 260
$script:MaxWidth = 321
$script:RowHeight = 36
$script:BodyPadding = 12
$script:SparkBaseWidth = 32
$script:SparkMaxWidth = 64
$script:SparkBaseBodyWidth = 277
$script:MinHeight = 84
$script:MaxHeight = 120
$script:HttpClient = $null
$script:PendingSnapshot = $null
$script:CachedSnapshotUrl = "$script:Base/api/snapshot?cached=1"

function Write-Log {
  param([string]$Message)
  try {
    $line = ('[{0}] {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Message)
    Add-Content -LiteralPath $script:LogPath -Value $line -Encoding UTF8
  } catch {
  }
}

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Path,
    $Body = $null
  )
  $params = @{
    Uri = $script:Base + $Path
    Method = $Method
    Headers = $script:Headers
    TimeoutSec = 4
    UseBasicParsing = $true
    ErrorAction = 'Stop'
  }
  if ($null -ne $Body) {
    $params.ContentType = 'application/json'
    $params.Body = ($Body | ConvertTo-Json -Compress -Depth 5)
  }
  Invoke-RestMethod @params
}

function Format-Price {
  param($Value, [int]$Decimals = 2)
  if ($null -eq $Value) { return '--' }
  try {
    $format = 'N' + $Decimals
    return ([double]$Value).ToString($format, [System.Globalization.CultureInfo]::InvariantCulture)
  } catch {
    return '--'
  }
}

function Format-Pct {
  param($Value)
  if ($null -eq $Value) { return '--' }
  $number = [double]$Value
  $sign = ''
  if ($number -gt 0) { $sign = '+' }
  return $sign + $number.ToString('N2', [System.Globalization.CultureInfo]::InvariantCulture) + '%'
}

function Get-PctColor {
  param($Value)
  if ($null -eq $Value) { return $script:ColorMuted }
  if ([double]$Value -gt 0) { return $script:ColorUp }
  if ([double]$Value -lt 0) { return $script:ColorDown }
  return $script:ColorMuted
}

function Set-Theme {
  param([string]$Name)
  $script:ThemeName = if ($Name -eq 'dark') { 'dark' } else { 'light' }
  if ($script:ThemeName -eq 'dark') {
    $script:ColorBg = [System.Drawing.Color]::FromArgb(255, 16, 20, 26)
    $script:ColorText = [System.Drawing.Color]::FromArgb(255, 236, 239, 244)
    $script:ColorMuted = [System.Drawing.Color]::FromArgb(255, 139, 149, 165)
    $script:ColorBorder = [System.Drawing.Color]::FromArgb(255, 45, 54, 66)
    $script:ColorSeparator = [System.Drawing.Color]::FromArgb(255, 32, 39, 50)
    $script:ColorUp = [System.Drawing.Color]::FromArgb(255, 246, 70, 93)
    $script:ColorDown = [System.Drawing.Color]::FromArgb(255, 46, 189, 133)
    $script:ColorWarn = [System.Drawing.Color]::FromArgb(255, 240, 173, 78)
    $script:ColorScroll = [System.Drawing.Color]::FromArgb(255, 74, 85, 102)
  } else {
    $script:ColorBg = [System.Drawing.Color]::FromArgb(255, 248, 249, 251)
    $script:ColorText = [System.Drawing.Color]::FromArgb(255, 17, 24, 39)
    $script:ColorMuted = [System.Drawing.Color]::FromArgb(255, 107, 114, 128)
    $script:ColorBorder = [System.Drawing.Color]::FromArgb(255, 221, 226, 232)
    $script:ColorSeparator = [System.Drawing.Color]::FromArgb(255, 234, 237, 241)
    $script:ColorUp = [System.Drawing.Color]::FromArgb(255, 217, 45, 32)
    $script:ColorDown = [System.Drawing.Color]::FromArgb(255, 6, 118, 71)
    $script:ColorWarn = [System.Drawing.Color]::FromArgb(255, 181, 71, 8)
    $script:ColorScroll = [System.Drawing.Color]::FromArgb(255, 199, 206, 216)
  }
  if ($null -ne $script:Form) {
    $script:Form.BackColor = $script:ColorBg
    $script:Form.Invalidate()
  }
}

function New-RoundedPath {
  param([System.Drawing.Rectangle]$Rect, [single]$Radius)
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  if ($Rect.Width -le 0 -or $Rect.Height -le 0) { return $path }
  $diameter = [Math]::Min([single]($Radius * 2), [single][Math]::Min($Rect.Width, $Rect.Height))
  if ($diameter -le 1) {
    $path.AddRectangle($Rect)
    return $path
  }
  $path.AddArc($Rect.X, $Rect.Y, $diameter, $diameter, 180, 90)
  $path.AddArc($Rect.Right - $diameter, $Rect.Y, $diameter, $diameter, 270, 90)
  $path.AddArc($Rect.Right - $diameter, $Rect.Bottom - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($Rect.X, $Rect.Bottom - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-RoundedBorder {
  param($Graphics, $Color, [System.Drawing.Rectangle]$Rect, [single]$Radius)
  if ($Rect.Width -le 1 -or $Rect.Height -le 1) { return }
  $path = New-RoundedPath $Rect $Radius
  $pen = New-Object System.Drawing.Pen($Color, [single][Math]::Max(1.0, $script:Scale))
  try {
    $Graphics.DrawPath($pen, $path)
  } finally {
    $pen.Dispose()
    $path.Dispose()
  }
}

function Draw-Text {
  param(
    $Graphics,
    [string]$Text,
    $Font,
    $Color,
    [single]$X,
    [single]$Y,
    [single]$Width,
    [single]$Height,
    [string]$Align = 'Near'
  )
  $brush = New-Object System.Drawing.SolidBrush($Color)
  $rect = New-Object System.Drawing.RectangleF($X, $Y, $Width, $Height)
  if ($Align -eq 'Far') {
    $format = $script:FormatRight
  } elseif ($Align -eq 'Center') {
    $format = $script:FormatCenter
  } else {
    $format = $script:FormatLeft
  }
  try {
    $Graphics.DrawString($Text, $Font, $brush, $rect, $format)
  } finally {
    $brush.Dispose()
  }
}

function Draw-Sparkline {
  param($Graphics, [System.Drawing.Rectangle]$Rect, $Values, $Color)
  $numbers = New-Object System.Collections.ArrayList
  $min = [double]::MaxValue
  $max = [double]::MinValue
  foreach ($value in @($Values)) {
    if ($null -ne $value) {
      $number = [double]$value
      if (-not [double]::IsNaN($number) -and -not [double]::IsInfinity($number)) {
        [void]$numbers.Add($number)
        if ($number -lt $min) { $min = $number }
        if ($number -gt $max) { $max = $number }
      }
    }
  }
  if ($numbers.Count -lt 2) { return }
  $range = $max - $min
  if ($range -le 0) { $range = 0.01 }
  $points = [System.Drawing.PointF[]]::new($numbers.Count)
  for ($i = 0; $i -lt $numbers.Count; $i++) {
    $x = $Rect.X + (($Rect.Width - 1) * $i / ($numbers.Count - 1))
    $y = $Rect.Bottom - 1 - (($Rect.Height - 2) * (($numbers[$i] - $min) / $range))
    $points[$i] = [System.Drawing.PointF]::new([single]$x, [single]$y)
  }
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $pen = New-Object System.Drawing.Pen($Color, [single][Math]::Max(1.0, (1.25 * $script:Scale)))
  try {
    $path.AddLines($points)
    $Graphics.DrawPath($pen, $path)
  } finally {
    $pen.Dispose()
    $path.Dispose()
  }
}

function Get-SelectedQuotes {
  if ($null -eq $script:Snapshot) { return @() }
  $map = @{}
  foreach ($quote in @($script:Snapshot.quotes)) {
    if ($null -ne $quote) { $map[[string]$quote.secid] = $quote }
  }
  $selected = @()
  if ($null -ne $script:Snapshot.floating.selected) {
    $selected = @($script:Snapshot.floating.selected)
  }
  $result = New-Object System.Collections.ArrayList
  foreach ($secid in $selected) {
    $key = [string]$secid
    if ($map.ContainsKey($key)) { [void]$result.Add($map[$key]) }
  }
  return @($result)
}

function Get-FloatingHeightLimits {
  $count = 0
  if ($null -ne $script:Snapshot) {
    $count = @(Get-SelectedQuotes).Count
  }
  if ($count -le 0) {
    $rows = 2
  } else {
    $rows = [Math]::Min(3, $count)
  }
  $maxRows = [Math]::Max(1, $rows)
  $minRows = [Math]::Min(2, $maxRows)
  return @{
    Min = $script:BodyPadding + ($minRows * $script:RowHeight)
    Max = $script:BodyPadding + ($maxRows * $script:RowHeight)
  }
}

function Apply-FloatingLimits {
  $limits = Get-FloatingHeightLimits
  $script:MinHeight = [int]$limits.Min
  $script:MaxHeight = [int]$limits.Max
  if ($null -eq $script:Form) { return }

  $scale = $script:Scale
  $minWidth = [int][Math]::Round($script:MinWidth * $scale)
  $maxWidth = [int][Math]::Round($script:MaxWidth * $scale)
  $minHeight = [int][Math]::Round($script:MinHeight * $scale)
  $maxHeight = [int][Math]::Round($script:MaxHeight * $scale)
  $minSize = New-Object System.Drawing.Size($minWidth, $minHeight)
  $maxSize = New-Object System.Drawing.Size($maxWidth, $maxHeight)
  if ($script:Form.MinimumSize -ne $minSize) { $script:Form.MinimumSize = $minSize }
  if ($script:Form.MaximumSize -ne $maxSize) { $script:Form.MaximumSize = $maxSize }
  if ($script:Form.Width -lt $minWidth) {
    $script:Form.Width = $minWidth
  } elseif ($script:Form.Width -gt $maxWidth) {
    $script:Form.Width = $maxWidth
  }
  if ($script:Form.Height -lt $minHeight) {
    $script:Form.Height = $minHeight
  } elseif ($script:Form.Height -gt $maxHeight) {
    $script:Form.Height = $maxHeight
  }
}

function Draw-EmptyState {
  param($Graphics, [System.Drawing.Rectangle]$Rect)
  if ($null -eq $script:Snapshot) {
    $title = '正在连接行情'
    $subtitle = '请稍候'
  } else {
    $title = '未选择品种'
    $subtitle = '在主面板中选择要显示的内容'
  }
  $scale = $script:Scale
  Draw-Text $Graphics $title $script:FontEmpty $script:ColorText $Rect.X ($Rect.Y + ($Rect.Height / 2) - (17 * $scale)) $Rect.Width (18 * $scale) 'Center'
  Draw-Text $Graphics $subtitle $script:FontSmall $script:ColorMuted $Rect.X ($Rect.Y + ($Rect.Height / 2) + (3 * $scale)) $Rect.Width (16 * $scale) 'Center'
}

function Draw-Window {
  param($Graphics)
  $form = $script:Form
  if ($null -eq $form) { return }
  $w = $form.ClientSize.Width
  $h = $form.ClientSize.Height
  if ($w -le 0 -or $h -le 0) { return }
  $scale = $script:Scale
  $Graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $Graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $Graphics.Clear($script:ColorBg)

  $borderColor = if ($script:Failures -gt 0) { $script:ColorWarn } else { $script:ColorBorder }
  Draw-RoundedBorder $Graphics $borderColor (New-Object System.Drawing.Rectangle(0, 0, ($w - 1), ($h - 1))) ([single](10 * $scale))

  $pad = [int][Math]::Round(6 * $scale)
  $body = New-Object System.Drawing.Rectangle($pad, $pad, ($w - ($pad * 2)), ($h - ($pad * 2)))
  $quotes = @(Get-SelectedQuotes)
  if ($quotes.Count -eq 0) {
    Draw-EmptyState $Graphics $body
    return
  }

  $rowHeight = [int][Math]::Round(36 * $scale)
  $visibleRows = [Math]::Max(1, [int][Math]::Floor($body.Height / $rowHeight))
  $maxScroll = [Math]::Max(0, $quotes.Count - $visibleRows)
  if ($script:Scroll -gt $maxScroll) { $script:Scroll = $maxScroll }
  if ($script:Scroll -lt 0) { $script:Scroll = 0 }
  $sparkEnabled = $script:Snapshot.floating.sparkline -ne $false
  $showSpark = $sparkEnabled -and ($body.Width -ge [int][Math]::Round(270 * $scale))

  $separator = New-Object System.Drawing.Pen($script:ColorSeparator, [single][Math]::Max(1.0, $scale))
  try {
    for ($i = 0; $i -lt $visibleRows; $i++) {
      $index = $i + $script:Scroll
      if ($index -ge $quotes.Count) { break }
      $quote = $quotes[$index]
      $rowTop = $body.Y + ($i * $rowHeight)
      $rowRect = New-Object System.Drawing.Rectangle($body.X, $rowTop, $body.Width, $rowHeight)
      $right = $rowRect.Right
      $nameX = $rowRect.X + [int][Math]::Round(3 * $scale)
      if ($showSpark) {
        $pctWidth = [int][Math]::Round(50 * $scale)
        $priceWidth = [int][Math]::Round(68 * $scale)
        $sparkBaseWidth = [int][Math]::Round($script:SparkBaseWidth * $scale)
        $sparkMaxWidth = [int][Math]::Round($script:SparkMaxWidth * $scale)
        $sparkBaseBodyWidth = [int][Math]::Round($script:SparkBaseBodyWidth * $scale)
        $sparkWidth = $sparkBaseWidth + [Math]::Max(0, [Math]::Min(($sparkMaxWidth - $sparkBaseWidth), ($body.Width - $sparkBaseBodyWidth)))
        $pctX = $right - [int][Math]::Round(2 * $scale) - $pctWidth
        $priceX = $pctX - [int][Math]::Round(4 * $scale) - $priceWidth
        $sparkX = $priceX - [int][Math]::Round(4 * $scale) - $sparkWidth
        $nameWidth = $sparkX - [int][Math]::Round(6 * $scale) - $nameX
      } else {
        $pctWidth = [int][Math]::Round(56 * $scale)
        $priceWidth = [int][Math]::Round(72 * $scale)
        $pctX = $right - [int][Math]::Round(6 * $scale) - $pctWidth
        $priceX = $pctX - [int][Math]::Round(6 * $scale) - $priceWidth
        $nameWidth = $priceX - [int][Math]::Round(6 * $scale) - $nameX
      }

      Draw-Text $Graphics ([string]$quote.name) $script:FontName $script:ColorText $nameX $rowTop $nameWidth $rowHeight 'Near'
      $pctColor = Get-PctColor $quote.pct
      if ($showSpark) {
        $sparkInset = [int][Math]::Round(4 * $scale)
        $sparkHeight = [Math]::Max(1, $rowHeight - ($sparkInset * 2))
        $sparkRect = New-Object System.Drawing.Rectangle($sparkX, ($rowTop + $sparkInset), $sparkWidth, $sparkHeight)
        Draw-Sparkline $Graphics $sparkRect $quote.spark $pctColor
      }
      $decimals = 2
      if ($null -ne $quote.decimals) { $decimals = [int]$quote.decimals }
      Draw-Text $Graphics (Format-Price $quote.price $decimals) $script:FontPrice $script:ColorText $priceX $rowTop $priceWidth $rowHeight 'Far'
      Draw-Text $Graphics (Format-Pct $quote.pct) $script:FontPct $pctColor $pctX $rowTop $pctWidth $rowHeight 'Far'

      if ($index -lt ($quotes.Count - 1) -and $i -lt ($visibleRows - 1)) {
        $y = $rowTop + $rowHeight - 1
        $Graphics.DrawLine($separator, ($rowRect.X + [int][Math]::Round(4 * $scale)), $y, ($rowRect.Right - [int][Math]::Round(6 * $scale)), $y)
      }
    }
  } finally {
    $separator.Dispose()
  }

  if ($maxScroll -gt 0) {
    $trackHeight = [Math]::Max(10, ($body.Height - [int][Math]::Round(4 * $scale)))
    $thumbHeight = [Math]::Max([int][Math]::Round(12 * $scale), [int]($trackHeight * $visibleRows / [Math]::Max(1, $quotes.Count)))
    $thumbY = $body.Y + [int][Math]::Round(2 * $scale) + [int](($trackHeight - $thumbHeight) * $script:Scroll / [Math]::Max(1, $maxScroll))
    $scrollWidth = [Math]::Max(2, [int][Math]::Round(2 * $scale))
    $trackBrush = New-Object System.Drawing.SolidBrush($script:ColorSeparator)
    $thumbBrush = New-Object System.Drawing.SolidBrush($script:ColorScroll)
    try {
      $Graphics.FillRectangle($trackBrush, ($body.Right - $scrollWidth), ($body.Y + [int][Math]::Round(2 * $scale)), $scrollWidth, $trackHeight)
      $Graphics.FillRectangle($thumbBrush, ($body.Right - $scrollWidth), $thumbY, $scrollWidth, $thumbHeight)
    } finally {
      $trackBrush.Dispose()
      $thumbBrush.Dispose()
    }
  }
}

function Get-ResizeEdge {
  param([int]$X, [int]$Y)
  $w = $script:Form.ClientSize.Width
  $h = $script:Form.ClientSize.Height
  $margin = [int][Math]::Round(7 * $script:Scale)
  $left = $X -lt $margin
  $right = $X -gt ($w - $margin)
  $top = $Y -lt $margin
  $bottom = $Y -gt ($h - $margin)
  if ($top -and $left) { return 'nw' }
  if ($top -and $right) { return 'ne' }
  if ($bottom -and $left) { return 'sw' }
  if ($bottom -and $right) { return 'se' }
  if ($top) { return 'n' }
  if ($bottom) { return 's' }
  if ($left) { return 'w' }
  if ($right) { return 'e' }
  return $null
}

function Set-EdgeCursor {
  param([string]$Edge)
  switch ($Edge) {
    'n' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeNS }
    's' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeNS }
    'e' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeWE }
    'w' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeWE }
    'nw' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeNWSE }
    'se' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeNWSE }
    'ne' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeNESW }
    'sw' { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeNESW }
    default { $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeAll }
  }
}

function Apply-Snapshot {
  param($Snapshot)
  $script:Snapshot = $Snapshot
  if ($null -ne $Snapshot.floating) {
    $theme = if ($Snapshot.floating.theme -eq 'dark') { 'dark' } else { 'light' }
    if ($theme -ne $script:ThemeName) { Set-Theme $theme }
    if ($null -ne $script:Form) {
      $top = [bool]$Snapshot.floating.alwaysOnTop
      if ($script:Form.TopMost -ne $top) { $script:Form.TopMost = $top }
      $opacity = [double]$Snapshot.floating.opacity
      if ($opacity -ge 0.3 -and [Math]::Abs($script:Form.Opacity - $opacity) -gt 0.01) {
        $script:Form.Opacity = $opacity
      }
    }
  }
  if ($null -ne $script:Form) {
    Apply-FloatingLimits
    $script:Form.Invalidate()
  }
}

function Save-Bounds {
  if ($null -eq $script:Form) { return }
  try {
    $payload = @{
      x = $script:Form.Left
      y = $script:Form.Top
      width = [Math]::Max(1, [int][Math]::Round($script:Form.Width / $script:Scale))
      height = [Math]::Max(1, [int][Math]::Round($script:Form.Height / $script:Scale))
    }
    Invoke-Api -Method POST -Path '/api/floating/config' -Body $payload | Out-Null
  } catch {
  }
}

function Release-Resources {
  if ($script:Released) { return }
  $script:Released = $true
  try {
    if ($null -ne $script:Timer) { $script:Timer.Stop() }
  } catch {
  }
  try {
    if ($null -ne $script:HttpClient) { $script:HttpClient.Dispose() }
  } catch {
  }
  try {
    Remove-Item -LiteralPath $script:PidPath -Force -ErrorAction SilentlyContinue
  } catch {
  }
  if ($script:MutexAcquired) {
    try { $script:Mutex.ReleaseMutex() } catch {}
    try { $script:Mutex.Dispose() } catch {}
    $script:MutexAcquired = $false
  }
  Write-Log 'floating window stopped'
}

function Close-Floating {
  if ($script:Closing) { return }
  $script:Closing = $true
  Save-Bounds
  try { $script:Form.Close() } catch { [System.Windows.Forms.Application]::Exit() }
}

Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class AShareNative {
    [DllImport("user32.dll")]
    public static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")]
    public static extern uint GetDpiForSystem();
}
'@

try { [AShareNative]::SetProcessDPIAware() | Out-Null } catch {}
$systemDpi = 96
try {
  $systemDpi = [int][AShareNative]::GetDpiForSystem()
} catch {
  $systemDpi = 96
}
if ($systemDpi -le 0) { $systemDpi = 96 }
$script:Scale = [Math]::Max(1.0, ([double]$systemDpi / 96.0))
Write-Log ("dpi=" + $systemDpi + " scale=" + $script:Scale.ToString('0.00'))

$script:Mutex = New-Object System.Threading.Mutex($false, 'Local\AShareMonitor.FloatingWindow')
try {
  $script:MutexAcquired = $script:Mutex.WaitOne(0)
} catch [System.Threading.AbandonedMutexException] {
  $script:MutexAcquired = $true
}
if (-not $script:MutexAcquired) {
  Write-Log 'another floating window is already running'
  exit 0
}

try {
  $script:HttpClient = New-Object System.Net.Http.HttpClient
  $script:HttpClient.Timeout = [TimeSpan]::FromSeconds(5)
  $script:HttpClient.DefaultRequestHeaders.Add('X-AShare-Token', $Token)
} catch {
  Write-Log ('http client setup failed: ' + $_.Exception.Message)
  $script:HttpClient = $null
}

try {
  $ready = $false
  for ($i = 0; $i -lt 40; $i++) {
    try {
      $health = Invoke-RestMethod -Uri ($script:Base + '/health') -TimeoutSec 1 -UseBasicParsing -ErrorAction Stop
      if ($health.ok) { $ready = $true; break }
    } catch {
    }
    Start-Sleep -Milliseconds 200
  }
  if (-not $ready) {
    Write-Log 'local bridge did not become ready'
    exit 1
  }

  try {
    $initial = Invoke-Api -Method GET -Path '/api/snapshot'
    Apply-Snapshot $initial
  } catch {
    Write-Log ('initial snapshot failed: ' + $_.Exception.Message)
  }

  try {
    $script:FontFamily = New-Object System.Drawing.FontFamily('Microsoft YaHei UI')
  } catch {
    try { $script:FontFamily = New-Object System.Drawing.FontFamily('Microsoft YaHei') }
    catch { $script:FontFamily = New-Object System.Drawing.FontFamily('Segoe UI') }
  }
  try { $script:NumberFamily = New-Object System.Drawing.FontFamily('Segoe UI') }
  catch { $script:NumberFamily = $script:FontFamily }

  $fontScale = $script:Scale * (4.0 / 3.0)
  $script:FontName = New-Object System.Drawing.Font($script:FontFamily, [single](9.5 * $fontScale), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $script:FontPrice = New-Object System.Drawing.Font($script:NumberFamily, [single](9.5 * $fontScale), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $script:FontPct = New-Object System.Drawing.Font($script:NumberFamily, [single](8.5 * $fontScale), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $script:FontSmall = New-Object System.Drawing.Font($script:FontFamily, [single](7.5 * $fontScale), [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
  $script:FontEmpty = New-Object System.Drawing.Font($script:FontFamily, [single](9 * $fontScale), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)

  $script:FormatLeft = New-Object System.Drawing.StringFormat
  $script:FormatLeft.Alignment = [System.Drawing.StringAlignment]::Near
  $script:FormatLeft.LineAlignment = [System.Drawing.StringAlignment]::Center
  $script:FormatLeft.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter
  $script:FormatLeft.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
  $script:FormatRight = New-Object System.Drawing.StringFormat
  $script:FormatRight.Alignment = [System.Drawing.StringAlignment]::Far
  $script:FormatRight.LineAlignment = [System.Drawing.StringAlignment]::Center
  $script:FormatRight.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter
  $script:FormatRight.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
  $script:FormatCenter = New-Object System.Drawing.StringFormat
  $script:FormatCenter.Alignment = [System.Drawing.StringAlignment]::Center
  $script:FormatCenter.LineAlignment = [System.Drawing.StringAlignment]::Center
  $script:FormatCenter.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter
  $script:FormatCenter.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap

  $cfg = $null
  if ($null -ne $script:Snapshot) { $cfg = $script:Snapshot.floating }
  $heightLimits = Get-FloatingHeightLimits
  $script:MinHeight = [int]$heightLimits.Min
  $script:MaxHeight = [int]$heightLimits.Max
  $logicalWidth = 310
  $logicalHeight = 120
  $x = $null
  $y = $null
  $alwaysOnTop = $true
  $opacity = 1.0
  $theme = 'light'
  if ($null -ne $cfg) {
    if ($null -ne $cfg.width) { $logicalWidth = [int]$cfg.width }
    if ($null -ne $cfg.height) { $logicalHeight = [int]$cfg.height }
    $x = $cfg.x
    $y = $cfg.y
    $alwaysOnTop = [bool]$cfg.alwaysOnTop
    $opacity = [double]$cfg.opacity
    if ($cfg.theme -eq 'dark') { $theme = 'dark' }
  }
  $logicalWidth = [Math]::Min([Math]::Max($logicalWidth, $script:MinWidth), $script:MaxWidth)
  $logicalHeight = [Math]::Min([Math]::Max($logicalHeight, $script:MinHeight), $script:MaxHeight)
  $width = [int][Math]::Round($logicalWidth * $script:Scale)
  $height = [int][Math]::Round($logicalHeight * $script:Scale)
  Set-Theme $theme

  $virtual = [System.Windows.Forms.SystemInformation]::VirtualScreen
  $defaultArea = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
  $positionValid = $null -ne $x -and $null -ne $y
  if ($positionValid) {
    if ($x -lt ($virtual.Left - $width + 80) -or $x -gt ($virtual.Right - 80) -or $y -lt ($virtual.Top - 20) -or $y -gt ($virtual.Bottom - 40)) {
      $positionValid = $false
    }
  }
  if (-not $positionValid) {
    $margin = [int][Math]::Round(24 * $script:Scale)
    $x = $defaultArea.Right - $width - $margin
    $y = $defaultArea.Bottom - $height - $margin
  }

  $script:Form = New-Object System.Windows.Forms.Form
  $form = $script:Form
  $form.Text = 'A股盯盘'
  $form.FormBorderStyle = [System.Windows.Forms.FormBorderStyle]::None
  $form.ShowInTaskbar = $false
  $form.StartPosition = [System.Windows.Forms.FormStartPosition]::Manual
  $form.MinimumSize = New-Object System.Drawing.Size([int][Math]::Round($script:MinWidth * $script:Scale), [int][Math]::Round($script:MinHeight * $script:Scale))
  $form.MaximumSize = New-Object System.Drawing.Size([int][Math]::Round($script:MaxWidth * $script:Scale), [int][Math]::Round($script:MaxHeight * $script:Scale))
  $form.Size = New-Object System.Drawing.Size($width, $height)
  $form.Location = New-Object System.Drawing.Point([int]$x, [int]$y)
  $form.TopMost = $alwaysOnTop
  $form.Opacity = [Math]::Min([Math]::Max($opacity, 0.3), 1.0)
  $form.BackColor = $script:ColorBg
  $form.ForeColor = $script:ColorText
  $form.AutoScaleMode = [System.Windows.Forms.AutoScaleMode]::None
  $form.KeyPreview = $true
  $prop = [System.Windows.Forms.Control].GetProperty('DoubleBuffered', [System.Reflection.BindingFlags]'Instance,NonPublic')
  if ($null -ne $prop) { $prop.SetValue($form, $true) }

  $form.add_Resize({
    $w = $script:Form.ClientSize.Width
    $h = $script:Form.ClientSize.Height
    if ($w -gt 0 -and $h -gt 0) {
      $path = New-RoundedPath (New-Object System.Drawing.Rectangle(0, 0, ($w - 1), ($h - 1))) ([single](10 * $script:Scale))
      $old = $script:Form.Region
      $script:Form.Region = New-Object System.Drawing.Region($path)
      if ($null -ne $old) { $old.Dispose() }
      $path.Dispose()
    }
    $script:Form.Invalidate()
  })
  $form.add_Paint({
    param($sender, $eventArgs)
    Draw-Window $eventArgs.Graphics
  })
  $form.add_MouseDown({
    param($sender, $eventArgs)
    if ($eventArgs.Button -ne [System.Windows.Forms.MouseButtons]::Left -or $script:Closing) { return }
    $now = [Environment]::TickCount
    $point = New-Object System.Drawing.Point($eventArgs.X, $eventArgs.Y)
    $isDouble = (($now - $script:LastClickAt) -le [System.Windows.Forms.SystemInformation]::DoubleClickTime) -and
      ([Math]::Abs($point.X - $script:LastClickPoint.X) -le [int][Math]::Round(6 * $script:Scale)) -and
      ([Math]::Abs($point.Y - $script:LastClickPoint.Y) -le [int][Math]::Round(6 * $script:Scale))
    $script:LastClickAt = $now
    $script:LastClickPoint = $point
    if ($isDouble) {
      Close-Floating
      return
    }
    $edge = Get-ResizeEdge $eventArgs.X $eventArgs.Y
    if ($null -ne $edge) {
      $script:Interaction = 'resize'
      $script:ResizeDir = $edge
    } else {
      $script:Interaction = 'move'
      $script:ResizeDir = $null
      $script:Form.Cursor = [System.Windows.Forms.Cursors]::SizeAll
    }
    $script:DragStart = [System.Windows.Forms.Cursor]::Position
    $script:BoundsStart = $script:Form.Bounds
    $script:Moved = $false
    $script:Form.Capture = $true
  })
  $form.add_MouseMove({
    param($sender, $eventArgs)
    if ($script:Interaction -eq 'move') {
      $delta = [System.Drawing.Point]::Subtract([System.Windows.Forms.Cursor]::Position, $script:DragStart)
      if ($delta.X -ne 0 -or $delta.Y -ne 0) {
        $script:Moved = $true
        $script:Form.Location = New-Object System.Drawing.Point(($script:BoundsStart.X + $delta.X), ($script:BoundsStart.Y + $delta.Y))
      }
      return
    }
    if ($script:Interaction -eq 'resize') {
      $delta = [System.Drawing.Point]::Subtract([System.Windows.Forms.Cursor]::Position, $script:DragStart)
      $leftBound = $script:BoundsStart.Left
      $topBound = $script:BoundsStart.Top
      $rightBound = $script:BoundsStart.Right
      $bottomBound = $script:BoundsStart.Bottom
      $minWidthPx = [int][Math]::Round($script:MinWidth * $script:Scale)
      $maxWidthPx = [int][Math]::Round($script:MaxWidth * $script:Scale)
      $minHeightPx = [int][Math]::Round($script:MinHeight * $script:Scale)
      $maxHeightPx = [int][Math]::Round($script:MaxHeight * $script:Scale)
      if ($script:ResizeDir.Contains('w')) {
        $candidate = $script:BoundsStart.Left + $delta.X
        $leftBound = [Math]::Max(($script:BoundsStart.Right - $maxWidthPx), [Math]::Min(($script:BoundsStart.Right - $minWidthPx), $candidate))
      }
      if ($script:ResizeDir.Contains('e')) {
        $candidate = $script:BoundsStart.Right + $delta.X
        $rightBound = [Math]::Min(($script:BoundsStart.Left + $maxWidthPx), [Math]::Max(($script:BoundsStart.Left + $minWidthPx), $candidate))
      }
      if ($script:ResizeDir.Contains('n')) {
        $candidate = $script:BoundsStart.Top + $delta.Y
        $topBound = [Math]::Max(($script:BoundsStart.Bottom - $maxHeightPx), [Math]::Min(($script:BoundsStart.Bottom - $minHeightPx), $candidate))
      }
      if ($script:ResizeDir.Contains('s')) {
        $candidate = $script:BoundsStart.Bottom + $delta.Y
        $bottomBound = [Math]::Min(($script:BoundsStart.Top + $maxHeightPx), [Math]::Max(($script:BoundsStart.Top + $minHeightPx), $candidate))
      }
      if ($script:Form.Bounds.X -ne $leftBound -or $script:Form.Bounds.Y -ne $topBound -or $script:Form.Bounds.Width -ne ($rightBound - $leftBound) -or $script:Form.Bounds.Height -ne ($bottomBound - $topBound)) {
        $script:Moved = $true
        $script:Form.Bounds = New-Object System.Drawing.Rectangle($leftBound, $topBound, ($rightBound - $leftBound), ($bottomBound - $topBound))
      }
      return
    }
    $edge = Get-ResizeEdge $eventArgs.X $eventArgs.Y
    Set-EdgeCursor $edge
  })
  $form.add_MouseUp({
    param($sender, $eventArgs)
    if ($null -ne $script:Interaction) {
      $script:Interaction = $null
      $script:ResizeDir = $null
      $script:Form.Capture = $false
      if ($script:Moved) {
        Save-Bounds
        $script:LastClickAt = 0
      }
      $script:Moved = $false
      $script:Form.Invalidate()
    }
  })
  $form.add_MouseWheel({
    param($sender, $eventArgs)
    if ($null -eq $script:Snapshot) { return }
    $quotes = @(Get-SelectedQuotes)
    if ($quotes.Count -eq 0) { return }
    $bodyHeight = $script:Form.ClientSize.Height - [int][Math]::Round(12 * $script:Scale)
    $rowHeight = [Math]::Max(1, [int][Math]::Round(36 * $script:Scale))
    $visible = [Math]::Max(1, [int][Math]::Floor($bodyHeight / $rowHeight))
    $maxScroll = [Math]::Max(0, $quotes.Count - $visible)
    if ($eventArgs.Delta -gt 0) { $script:Scroll -= 1 } else { $script:Scroll += 1 }
    $script:Scroll = [Math]::Min([Math]::Max($script:Scroll, 0), $maxScroll)
    $script:Form.Invalidate()
  })
  $form.add_KeyDown({
    param($sender, $eventArgs)
    if ($eventArgs.KeyCode -eq [System.Windows.Forms.Keys]::Escape) { Close-Floating }
  })
  $form.add_FormClosing({
    $script:Closing = $true
    Save-Bounds
    if ($null -ne $script:Timer) { $script:Timer.Stop() }
    Release-Resources
  })
  $form.add_Shown({
    $script:Form.Activate()
    $script:Form.Invalidate()
    Save-Bounds
  })

  $script:Timer = New-Object System.Windows.Forms.Timer
  $script:Timer.Interval = 3000
  $script:Timer.add_Tick({
    if ($script:Closing) { return }
    $updated = $false
    if ($null -ne $script:PendingSnapshot -and $script:PendingSnapshot.IsCompleted) {
      try {
        $json = $script:PendingSnapshot.Result
        $next = $json | ConvertFrom-Json
        Apply-Snapshot $next
        $script:Failures = 0
        $updated = $true
      } catch {
        $script:Failures += 1
        $script:Form.Invalidate()
      } finally {
        $script:PendingSnapshot = $null
      }
    }
    if ($null -eq $script:PendingSnapshot -and -not $script:Closing -and $null -ne $script:HttpClient) {
      try {
        $script:PendingSnapshot = $script:HttpClient.GetStringAsync($script:CachedSnapshotUrl)
      } catch {
        $script:Failures += 1
        $script:Form.Invalidate()
      }
    }
    if (-not $updated -and $script:Failures -gt 0) { $script:Form.Invalidate() }
    if ($script:Failures -ge 25) {
      Write-Log 'bridge unavailable for too long'
      Close-Floating
    }
  })
  $script:Timer.Start()

  Set-Content -LiteralPath $script:PidPath -Value ([string]$PID) -Encoding ASCII
  Write-Log ('floating window started on port ' + $Port)
  [System.Windows.Forms.Application]::Run($form)
} catch {
  Write-Log ('fatal: ' + $_.Exception.ToString())
  try {
    [System.Windows.Forms.MessageBox]::Show(
      ('悬浮窗启动失败：' + $_.Exception.Message),
      'A股盯盘',
      [System.Windows.Forms.MessageBoxButtons]::OK,
      [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
  } catch {
  }
} finally {
  Release-Resources
}
