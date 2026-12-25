param(
  [int]$Port = 4173,
  [string]$Root = $PSScriptRoot
)

$ErrorActionPreference = 'Stop'

$mimeTypes = @{
  '.html'  = 'text/html; charset=utf-8'
  '.css'   = 'text/css; charset=utf-8'
  '.js'    = 'application/javascript; charset=utf-8'
  '.mjs'   = 'application/javascript; charset=utf-8'
  '.json'  = 'application/json; charset=utf-8'
  '.svg'   = 'image/svg+xml'
  '.png'   = 'image/png'
  '.jpg'   = 'image/jpeg'
  '.jpeg'  = 'image/jpeg'
  '.webp'  = 'image/webp'
  '.mp4'   = 'video/mp4'
  '.webm'  = 'video/webm'
  '.ico'   = 'image/x-icon'
  '.woff'  = 'font/woff'
  '.woff2' = 'font/woff2'
  '.ttf'   = 'font/ttf'
  '.otf'   = 'font/otf'
}

$listener = New-Object System.Net.HttpListener
$prefix = "http://localhost:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()

Write-Host "MOTY Portfolio server running at $prefix (root: $Root)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $reqPath = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
      if ($reqPath -eq '/' -or [string]::IsNullOrWhiteSpace($reqPath)) {
        $reqPath = '/index.html'
      }

      $relPath = $reqPath.TrimStart('/').Replace('/', '\')
      $fullPath = [IO.Path]::GetFullPath((Join-Path $Root $relPath))
      $rootFull = [IO.Path]::GetFullPath($Root)

      if (-not $fullPath.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) {
        $ctx.Response.StatusCode = 403
        $ctx.Response.Close()
        continue
      }

      if (Test-Path -LiteralPath $fullPath -PathType Leaf) {
        $ext = [IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
        $fi = Get-Item -LiteralPath $fullPath
        $totalLen = $fi.Length
        $ctx.Response.ContentType = $contentType
        $ctx.Response.Headers['Cache-Control'] = 'no-cache'
        $ctx.Response.Headers['Accept-Ranges'] = 'bytes'

        $rangeHeader = $ctx.Request.Headers['Range']
        $start = [int64]0
        $end = $totalLen - 1
        $isPartial = $false

        if ($rangeHeader -and $rangeHeader -match '^bytes=(\d*)-(\d*)$') {
          $isPartial = $true
          if ($Matches[1] -ne '') { $start = [int64]$Matches[1] }
          if ($Matches[2] -ne '') { $end = [int64]$Matches[2] }
          if ($end -ge $totalLen) { $end = $totalLen - 1 }
          if ($start -gt $end -or $start -lt 0) {
            $ctx.Response.StatusCode = 416
            $ctx.Response.Headers['Content-Range'] = "bytes */$totalLen"
            continue
          }
        }

        $sendLen = $end - $start + 1
        if ($isPartial) {
          $ctx.Response.StatusCode = 206
          $ctx.Response.Headers['Content-Range'] = "bytes $start-$end/$totalLen"
        } else {
          $ctx.Response.StatusCode = 200
        }
        $ctx.Response.ContentLength64 = $sendLen

        $fs = [IO.File]::OpenRead($fullPath)
        try {
          if ($start -gt 0) { $fs.Seek($start, [IO.SeekOrigin]::Begin) | Out-Null }
          $buf = New-Object byte[] 65536
          $remaining = $sendLen
          while ($remaining -gt 0) {
            $toRead = [int][Math]::Min($buf.Length, $remaining)
            $read = $fs.Read($buf, 0, $toRead)
            if ($read -le 0) { break }
            $ctx.Response.OutputStream.Write($buf, 0, $read)
            $remaining -= $read
          }
        } finally {
          $fs.Dispose()
        }
      } else {
        $ctx.Response.StatusCode = 404
        $msg = [Text.Encoding]::UTF8.GetBytes('404 Not Found')
        $ctx.Response.ContentType = 'text/plain; charset=utf-8'
        $ctx.Response.ContentLength64 = $msg.Length
        $ctx.Response.OutputStream.Write($msg, 0, $msg.Length)
      }
    } catch {
      try {
        $ctx.Response.StatusCode = 500
      } catch {}
    } finally {
      try { $ctx.Response.OutputStream.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
