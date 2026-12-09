#!/usr/bin/env python3
"""Small, dependency-free development server for the AKROMO static site.

Usage:
    python3 server.py                 # serve ./site on 0.0.0.0:8000
    python3 server.py --port 8080     # custom port
    python3 server.py --root .        # serve another directory
    python3 server.py --no-cache      # default; kept for explicitness

This uses only the Python standard library, so it works in Termux, Linux,
macOS, and Windows without installing anything. It is intentionally a
development server, not a production web server.

The handler disables caching so that edits are visible immediately, and it
prints both localhost and LAN URLs on startup.
"""

from __future__ import annotations

import argparse
import mimetypes
import os
import socket
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Ensure modern extensions are served with the right MIME type even on older
# Python installs.
EXTRA_TYPES = {
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".json": "application/json",
    ".mjs": "text/javascript",
    ".js": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
}
for ext, mime in EXTRA_TYPES.items():
    mimetypes.add_type(mime, ext)


class NoCacheHandler(SimpleHTTPRequestHandler):
    """Static handler with no-cache headers and concise request logging."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, fmt: str, *args: object) -> None:
        sys.stderr.write("[akromo] " + (fmt % args) + "\n")


def lan_ip() -> str | None:
    """Best-effort LAN IP without sending traffic."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            return sock.getsockname()[0]
    except OSError:
        return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Serve the AKROMO static site.")
    parser.add_argument("--root", default=None, help="directory to serve (default: ./site if present, else .)")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8000")))
    parser.add_argument("--bind", default=os.environ.get("BIND", "0.0.0.0"))
    parser.add_argument("--no-cache", action="store_true", help="kept for compatibility; no-cache is always on")
    args = parser.parse_args()

    base = Path(__file__).resolve().parent
    default_root = base / "site" if (base / "site" / "index.html").is_file() else base
    root = Path(args.root).resolve() if args.root else default_root
    if not (root / "index.html").is_file():
        parser.error(f"{root} does not contain index.html")

    handler = partial(NoCacheHandler, directory=str(root))
    try:
        httpd = ThreadingHTTPServer((args.bind, args.port), handler)
    except OSError as exc:
        print(f"Could not bind {args.bind}:{args.port}: {exc}", file=sys.stderr)
        return 1

    print(f"AKROMO server")
    print(f"  root:  {root}")
    print(f"  local: http://127.0.0.1:{args.port}/")
    if args.bind in ("0.0.0.0", "::"):
        ip = lan_ip()
        if ip:
            print(f"  LAN:   http://{ip}:{args.port}/")
    print("  stop:  Ctrl+C")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server.")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
