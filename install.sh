#!/bin/sh
# Stella Books desktop for macOS and Linux: download, check and install the newest release.
#
#   curl -fsSL https://stellabooks.app/install.sh | sh
#
# No administrator rights needed. macOS: ~/Applications/Stella Books.app. Linux:
# ~/.local/opt/Stella Books, with a menu entry. Then it starts the app. Your books are in
# a different folder and are never touched, so running this again upgrades. It does not
# change any security setting.
#
# Options (environment): STELLA_BOOKS_VERSION (a tag such as v0.1.5; default the newest
# release), STELLA_BOOKS_DOWNLOAD (a base address holding the files, for testing),
# STELLA_BOOKS_NO_START=1.
set -eu

repo=TayeTech/stella-books-releases
case "$(uname -s)" in
    Darwin) # shortcut: Apple Silicon build only; add an Intel or universal build to drop this.
            if [ "$(uname -m)" != arm64 ] && [ "$(sysctl -n sysctl.proc_translated 2>/dev/null)" != 1 ]; then
                echo "Stella Books for Mac needs an Apple Silicon Mac (M1 or later) for now." >&2; exit 1
            fi
            asset=stella-books-macos.zip
            data="$HOME/Library/Application Support/Stella Books"
            target="$HOME/Applications/Stella Books.app" ;;
    Linux)  asset=stella-books-linux.tar.gz
            data="${XDG_DATA_HOME:-$HOME/.local/share}/Stella Books"
            target="$HOME/.local/opt/Stella Books" ;;
    *)      echo "Stella Books has builds for Windows, macOS and Linux only." >&2; exit 1 ;;
esac
data="${STELLA_DATA_DIR:-$data}"

# An open copy holds its files; replacing them under it would break it.
if [ -f "$data/running.json" ]; then
    pid=$(sed -n 's/.*"pid": *\([0-9][0-9]*\).*/\1/p' "$data/running.json")
    # The mark stays when the computer is shut down with the app open, and its number may be another program's by now.
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null &&
            { ! command -v ps >/dev/null || ps -p "$pid" -o args= 2>/dev/null | grep -q "Stella Books"; }; then
        echo "Stella Books is open. Click Quit in its small window, then run this again." >&2
        exit 1
    fi
fi

base="${STELLA_BOOKS_DOWNLOAD:-}"
if [ -z "$base" ]; then
    tag="${STELLA_BOOKS_VERSION:-}"
    if [ -z "$tag" ]; then
        # The newest release, previews included (GitHub's "latest" skips pre-releases).
        tag=$(curl -fsSL "https://api.github.com/repos/$repo/releases?per_page=1" \
              | sed -n 's/.*"tag_name": *"\([^"]*\)".*/\1/p' | head -n 1)
    fi
    base="https://github.com/$repo/releases/download/$tag"
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
echo "Downloading Stella Books from $base ..."
curl -fsSL -o "$tmp/$asset" "$base/$asset"
curl -fsSL -o "$tmp/SHA256SUMS.txt" "$base/SHA256SUMS.txt"

# The release lists each file's SHA-256; a download that differs is never installed.
want=$(awk -v f="$asset" '$2 == f || $2 == "*" f { print $1; exit }' "$tmp/SHA256SUMS.txt")
if command -v sha256sum >/dev/null 2>&1; then
    got=$(sha256sum "$tmp/$asset" | cut -d ' ' -f 1)
else
    got=$(shasum -a 256 "$tmp/$asset" | cut -d ' ' -f 1)
fi
if [ -z "$want" ] || [ "$want" != "$got" ]; then
    echo "The download does not match the release's checksum, so nothing was installed. Try again later." >&2
    exit 1
fi

mkdir -p "$tmp/unpacked"
if [ "$asset" = stella-books-macos.zip ]; then
    ditto -x -k "$tmp/$asset" "$tmp/unpacked"
    fresh="$tmp/unpacked/Stella Books.app"
    program="$fresh/Contents/MacOS"
else
    tar -xzf "$tmp/$asset" -C "$tmp/unpacked"
    fresh="$tmp/unpacked/Stella Books"
    program="$fresh/Stella Books"
fi
[ -e "$program" ] || { echo "The download is not a Stella Books build." >&2; exit 1; }

# Swap in the new program; the old one comes back if the move fails.
mkdir -p "$(dirname "$target")"
rm -rf "$target.old"
[ -e "$target" ] && mv "$target" "$target.old"
if ! mv "$fresh" "$target"; then
    [ -e "$target.old" ] && mv "$target.old" "$target"
    exit 1
fi
rm -rf "$target.old"

if [ "$asset" = stella-books-linux.tar.gz ]; then
    apps="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
    mkdir -p "$apps"
    cat > "$apps/stella-books.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=Stella Books
Comment=Accounting and tax books with Stella
Exec="$target/Stella Books"
Path=$target
Terminal=false
Categories=Office;Finance;
EOF
fi

echo "Stella Books is installed in $target."
echo "Your books are kept in $data."
if [ "${STELLA_BOOKS_NO_START:-}" != 1 ]; then
    if [ "$asset" = stella-books-macos.zip ]; then
        echo "If macOS says the developer cannot be verified: right-click the app, choose Open, then Open again."
        open "$target"
    else
        (cd "$target" && nohup "./Stella Books" >/dev/null 2>&1 &)
    fi
    echo "Starting it now. The first start takes about half a minute."
fi
