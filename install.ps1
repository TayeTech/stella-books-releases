# Stella Books desktop for Windows: download, check and install the newest release.
#
#   irm https://stellabooks.app/install.ps1 | iex
#
# No administrator rights needed. Installs to %LOCALAPPDATA%\Programs\Stella Books, adds
# Start menu and desktop shortcuts, and starts the app. Your books are in a different
# folder (%LOCALAPPDATA%\Stella Books) and are never touched, so running this again
# upgrades. It does not change any Windows security setting.
#
# "Check for updates" in the app runs this file too, once the app has closed: with no
# console, and with its words in update.log. Then a small window says what is going on,
# and if the update can't be done, the version that was there opens again. Each version
# fetches this file when its button is pressed, so what is put right here is right for
# all of them. ASCII only: Windows PowerShell 5.1 reads other letters wrongly.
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
$exe = Join-Path $target "Stella Books.exe"
# Next to the program, so on the same drive, and with shorter paths than in the temporary folder (Windows stops at 260 letters).
$aside = "$target.update-" + [guid]::NewGuid().ToString("N").Substring(0, 6)
$tag = $env:STELLA_BOOKS_VERSION
$button = $tag -and [Console]::IsOutputRedirected

# What a person sees who pressed the button. Nothing here may ever stop the update.
$said = [hashtable]::Synchronized(@{ Text = "Getting ready ..."; Done = $false })
function Say($text) { Write-Host $text; $said.Text = $text }
if ($button) {
    try {
        $room = [runspacefactory]::CreateRunspace()
        $room.ApartmentState = "STA"
        $room.Open()
        $room.SessionStateProxy.SetVariable("said", $said)
        $view = [powershell]::Create()
        $view.Runspace = $room
        [void]$view.AddScript({
            Add-Type -AssemblyName System.Windows.Forms
            Add-Type -AssemblyName System.Drawing
            $form = New-Object System.Windows.Forms.Form -Property @{
                Text = "Stella Books is being updated"; ClientSize = (New-Object System.Drawing.Size(440, 120)); StartPosition = "CenterScreen"
                FormBorderStyle = "FixedDialog"; ControlBox = $false; TopMost = $true; BackColor = "White" }
            $label = New-Object System.Windows.Forms.Label -Property @{
                Left = 20; Top = 18; Width = 400; Height = 56; Font = (New-Object System.Drawing.Font("Segoe UI", 10)); Text = $said.Text }
            $bar = New-Object System.Windows.Forms.ProgressBar -Property @{ Left = 20; Top = 84; Width = 400; Height = 14; Style = "Marquee" }
            $form.Controls.AddRange(@($label, $bar))
            $timer = New-Object System.Windows.Forms.Timer -Property @{ Interval = 200 }
            $timer.Add_Tick({ $label.Text = $said.Text; if ($said.Done) { $timer.Stop(); $form.Close() } })
            $timer.Start()
            [void]$form.ShowDialog()
        })
        [void]$view.BeginInvoke()
    } catch { Write-Host "(No window: $_)" }
}
# The window's own thread would keep this PowerShell going after its last line.
function Leave($code) { $said.Done = $true; [Console]::Out.Flush(); [Environment]::Exit($code) }

# What runs out of the program's folder: the app, or its database. A PostgreSQL of somebody's own stands elsewhere.
function Get-Ours($name) {
    @(Get-Process -Name $name -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith("$target\", [StringComparison]::OrdinalIgnoreCase) })
}

# An open copy holds its files; replacing them under it would break it.
function Wait-Closed {
    $until = (Get-Date).AddMinutes(20)
    while (Get-Ours "Stella Books") {
        # Up to 0.1.18 the app closes and nothing shows that a download is going on, so people open it again.
        if (-not $button -or (Get-Date) -gt $until) { throw "Stella Books is open. Click Quit in its small window, then run this again." }
        Say "Stella Books was opened again.`nClick Quit in its small window, and the update goes on."
        Start-Sleep -Milliseconds 700
    }
    # The app stops its database when it closes, but not always (after the computer was switched off with the app open, for one).
    $asked = $false
    for ($seconds = 0; Get-Ours "postgres"; $seconds++) {
        if ($seconds -eq 10 -and -not $asked) {
            $asked = $true
            $stop = Join-Path $target "_internal\pgserver\pginstall\bin\pg_ctl.exe"
            if (Test-Path -LiteralPath $stop) {
                Start-Process -FilePath $stop -ArgumentList "stop", "-D", "`"$(Join-Path $data "postgres")`"", "-m", "fast", "-w", "-t", "60" -WindowStyle Hidden -Wait
            }
        } elseif ($seconds -ge 20) {
            Get-Ours "postgres" | Stop-Process -Force -ErrorAction SilentlyContinue   # it repairs itself from its own log at the next start
        }
        if ($seconds -ge 60) { throw "The database of Stella Books is still running. Restart the computer, then try again." }
        Start-Sleep -Seconds 1
    }
}

function Get-File($name) {
    for ($try = 1; ; $try++) {
        try { Invoke-WebRequest -UseBasicParsing -Uri "$base/$name" -OutFile (Join-Path $aside $name); return }
        catch { if ($try -ge 3) { throw "The download didn't work: $($_.Exception.Message)" }; Start-Sleep -Seconds (3 * $try) }
    }
}

# What is in the folder, not the folder itself: a browser that the app opened can be sitting in it, and Windows won't move a
# folder that a program sits in.
function Move-Content($from, $to) {
    New-Item -ItemType Directory -Force -Path $to | Out-Null
    foreach ($one in Get-ChildItem -LiteralPath $from -Force) {
        for ($try = 1; ; $try++) {
            try { Move-Item -LiteralPath $one.FullName -Destination $to; break }
            catch { if ($try -ge 20) { throw }; Start-Sleep -Seconds 1 }   # a virus scanner holds a new file for a moment
        }
    }
}

try {
    $marker = Join-Path $data "running.json"
    if (Test-Path $marker) {
        # The mark stays when the computer is shut down with the app open, and Windows gives its number to another program.
        # That one began after the mark was made.
        $running = (Get-Content $marker -Raw | ConvertFrom-Json).pid
        $began = try { (Get-Process -Id $running -ErrorAction Stop).StartTime } catch { $null }
        if ($began -and $began -le (Get-Item $marker).LastWriteTime.AddSeconds(2)) {
            throw "Stella Books is open. Click Quit in its small window, then run this again."
        }
    }
    Wait-Closed

    $base = $env:STELLA_BOOKS_DOWNLOAD
    if (-not $base) {
        # The newest release, previews included (GitHub's "latest" skips pre-releases).
        if (-not $tag) { $tag = (Invoke-RestMethod -UseBasicParsing "https://api.github.com/repos/$repo/releases?per_page=1")[0].tag_name }
        $base = "https://github.com/$repo/releases/download/$tag"
    }

    New-Item -ItemType Directory -Force -Path $aside | Out-Null
    if ($button) { Say "Downloading $tag. This can take a few minutes.`nStella Books opens again by itself; please don't open it before that." }
    else { Say "Downloading Stella Books from $base ..." }
    Get-File $asset
    Get-File "SHA256SUMS.txt"

    # The release lists each file's SHA-256; a download that differs is never installed.
    $line = Get-Content (Join-Path $aside "SHA256SUMS.txt") | Where-Object { $_ -match "^([0-9a-f]{64})\s+\*?$([regex]::Escape($asset))$" } | Select-Object -First 1
    $want = if ($line) { ($line -split "\s+")[0] } else { "" }
    # Not Get-FileHash: Windows PowerShell doesn't find it when the app was started from a PowerShell 7 window, which hands on its own modules.
    $file = [IO.File]::OpenRead((Join-Path $aside $asset))
    try { $got = -join ([Security.Cryptography.SHA256]::Create().ComputeHash($file) | ForEach-Object { $_.ToString("x2") }) } finally { $file.Dispose() }
    if (-not $want -or $want -ne $got) {
        throw "The download does not match the release's checksum, so nothing was installed. Try again later."
    }

    if ($button) { Say "Installing $tag ...`nStella Books opens again by itself; please don't open it before that." }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $aside $asset), (Join-Path $aside "new"))
    $fresh = Join-Path $aside "new\Stella Books"
    if (-not (Test-Path -LiteralPath (Join-Path $fresh "Stella Books.exe"))) { throw "The download is not a Stella Books build." }

    # Swap in the new program; the old one comes back if that fails.
    Wait-Closed
    $old, $moving = (Join-Path $aside "old"), "out"
    try {
        if (Test-Path -LiteralPath $target) { Move-Content $target $old }
        $moving = "in"
        Move-Content $fresh $target
    } catch {
        if ($moving -eq "in") { Move-Content $target (Join-Path $aside "half") }
        if (Test-Path -LiteralPath $old) { Move-Content $old $target }
        throw
    }
} catch {
    # Unless the version that was there still lies in it.
    if (-not (Get-ChildItem -LiteralPath (Join-Path $aside "old") -ErrorAction SilentlyContinue)) { Remove-Item -LiteralPath $aside -Recurse -Force -ErrorAction SilentlyContinue }
    if (-not $button) { throw }
    $said.Done = $true
    Write-Host "The update to $tag stopped: $_"
    if ($env:STELLA_BOOKS_NO_START -ne "1") {
        $again = "Open Stella Books again the way you did before."
        if (Test-Path -LiteralPath $exe) { $again = "The version you had opens again."; Start-Process -FilePath $exe -WorkingDirectory $target }
        try {
            Add-Type -AssemblyName System.Windows.Forms
            [void][System.Windows.Forms.MessageBox]::Show((New-Object System.Windows.Forms.Form -Property @{ TopMost = $true }),
                "Stella Books was not updated to $tag. $again Your books are as they were.`n`nThe reason: $($_.Exception.Message)`n`nYou can try again later with Check for updates.", "Stella Books", 0, 48)
        } catch { Write-Host "(No message: $_)" }
    }
    Leave 1
}

# The new program is in place. Nothing from here on may make it look as if it weren't.
Get-Item -Path "$target.old", "$target.update-*" -ErrorAction SilentlyContinue | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue   # what is still held goes the next time
if ($env:STELLA_BOOKS_NO_SHORTCUTS -ne "1") {
    foreach ($place in "Programs", "Desktop") {
        try {
            $link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath($place)) "Stella Books.lnk"))
            $link.TargetPath = $exe
            $link.WorkingDirectory = $target
            $link.Save()
        } catch { Write-Host "(No shortcut in ${place}: $_)" }
    }
}

Say "Stella Books is installed in $target."
Write-Host "Your books are kept in $data."
Write-Host "If Windows says it protected your PC, choose More info, then Run anyway. If Smart App Control blocks it, Stella Books cannot run on this PC until the app is signed."
if ($env:STELLA_BOOKS_NO_START -ne "1") {
    Say "Opening Stella Books ...`nThe first start of a new version takes about half a minute."
    Start-Process -FilePath $exe -WorkingDirectory $target
    if ($button) { Start-Sleep -Seconds 4 }   # until the app shows its own small window
}
if ($button) { Leave 0 }
