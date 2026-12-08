# Stella Books desktop for Windows: download, check and install the newest release.
#
#   irm https://stellabooks.app/install.ps1 | iex
#
# No administrator rights needed. Installs to %LOCALAPPDATA%\Programs\Stella Books, adds
# Start menu and desktop shortcuts, and starts the app. Your books are in a different
# folder (%LOCALAPPDATA%\Stella Books) and are never touched, so running this again
# upgrades. It does not change any Windows security setting.
#
# Options (environment): STELLA_BOOKS_VERSION (a tag such as v0.1.5; default the newest
# release), STELLA_BOOKS_DOWNLOAD (a base address holding the files, for testing),
# STELLA_BOOKS_INSTALL_DIR, STELLA_BOOKS_NO_START=1, STELLA_BOOKS_NO_SHORTCUTS=1.
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"   # the progress bar makes downloads many times slower
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072   # TLS 1.2 on Windows PowerShell 5.1

$repo = "TayeTech/stella-books-releases"
$asset = "stella-books-windows.zip"
$data = if ($env:STELLA_DATA_DIR) { $env:STELLA_DATA_DIR } else { Join-Path $env:LOCALAPPDATA "Stella Books" }
$target = if ($env:STELLA_BOOKS_INSTALL_DIR) { $env:STELLA_BOOKS_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA "Programs\Stella Books" }

# An open copy holds its files; replacing them under it would break it.
$marker = Join-Path $data "running.json"
if (Test-Path $marker) {
    $running = (Get-Content $marker -Raw | ConvertFrom-Json).pid
    if ($running -and (Get-Process -Id $running -ErrorAction SilentlyContinue)) {
        throw "Stella Books is open. Click Quit in its small window, then run this again."
    }
}

$base = $env:STELLA_BOOKS_DOWNLOAD
if (-not $base) {
    $tag = $env:STELLA_BOOKS_VERSION
    if (-not $tag) {
        # The newest release, previews included (GitHub's "latest" skips pre-releases).
        $tag = (Invoke-RestMethod -UseBasicParsing "https://api.github.com/repos/$repo/releases?per_page=1")[0].tag_name
    }
    $base = "https://github.com/$repo/releases/download/$tag"
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) ("stella-books-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
    Write-Host "Downloading Stella Books from $base ..."
    Invoke-WebRequest -UseBasicParsing -Uri "$base/$asset" -OutFile (Join-Path $tmp $asset)
    Invoke-WebRequest -UseBasicParsing -Uri "$base/SHA256SUMS.txt" -OutFile (Join-Path $tmp "SHA256SUMS.txt")

    # The release lists each file's SHA-256; a download that differs is never installed.
    $line = Get-Content (Join-Path $tmp "SHA256SUMS.txt") | Where-Object { $_ -match "^([0-9a-f]{64})\s+\*?$([regex]::Escape($asset))$" } | Select-Object -First 1
    $want = if ($line) { ($line -split "\s+")[0] } else { "" }
    $got = (Get-FileHash -Algorithm SHA256 (Join-Path $tmp $asset)).Hash.ToLower()
    if (-not $want -or $want -ne $got) {
        throw "The download does not match the release's checksum, so nothing was installed. Try again later."
    }

    Expand-Archive -Path (Join-Path $tmp $asset) -DestinationPath (Join-Path $tmp "unpacked")
    $fresh = Join-Path $tmp "unpacked\Stella Books"
    if (-not (Test-Path (Join-Path $fresh "Stella Books.exe"))) { throw "The download is not a Stella Books build." }

    # Swap in the new program; the old one comes back if the move fails.
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    $old = "$target.old"
    if (Test-Path $old) { Remove-Item -Recurse -Force $old }
    if (Test-Path $target) { Move-Item $target $old }
    try {
        Move-Item $fresh $target
    } catch {
        if (Test-Path $old) { Move-Item $old $target }
        throw
    }
    if (Test-Path $old) { Remove-Item -Recurse -Force $old }
} finally {
    Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}

$exe = Join-Path $target "Stella Books.exe"
if ($env:STELLA_BOOKS_NO_SHORTCUTS -ne "1") {
    $shell = New-Object -ComObject WScript.Shell
    $places = @([Environment]::GetFolderPath("Programs"), [Environment]::GetFolderPath("Desktop"))
    foreach ($place in $places) {
        $link = $shell.CreateShortcut((Join-Path $place "Stella Books.lnk"))
        $link.TargetPath = $exe
        $link.WorkingDirectory = $target
        $link.Save()
    }
}

Write-Host "Stella Books is installed in $target."
Write-Host "Your books are kept in $data."
Write-Host "If Windows says it protected your PC, choose More info, then Run anyway. If Smart App Control blocks it, Stella Books cannot run on this PC until the app is signed."
if ($env:STELLA_BOOKS_NO_START -ne "1") {
    Start-Process -FilePath $exe -WorkingDirectory $target
    Write-Host "Starting it now. The first start takes about half a minute."
}
