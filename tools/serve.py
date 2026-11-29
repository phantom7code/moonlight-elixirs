"""Local development server for Moonlight Elixirs with strict ES Module & PWA MIME types."""
import http.server
import os
import urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REAL_ROOT = os.path.realpath(ROOT)
PORT = 8080

ALLOWED_HOSTS = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
ALLOWED_TOP_FILES = {"index.html", "manifest.webmanifest", "sw.js"}
ALLOWED_TOP_DIRS = {"css", "js", "assets"}


class MoonlightHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".webmanifest": "application/manifest+json; charset=utf-8",
        ".json": "application/json; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def version_string(self):
        return "MoonlightDev"

    def list_directory(self, path):
        self.send_error(403, "Directory listing forbidden")
        return None

    def _validate_request(self):
        host = (self.headers.get("Host") or "").strip().lower()
        if host not in ALLOWED_HOSTS:
            self.send_error(403, "Forbidden host")
            return False

        raw_path = urllib.parse.urlsplit(self.path).path
        decoded = urllib.parse.unquote(raw_path)
        if "\x00" in decoded or "\\" in decoded:
            self.send_error(403, "Forbidden path")
            return False

        if decoded not in ("", "/"):
            segments = [s for s in decoded.split("/") if s]
            if any(s.startswith(".") for s in segments):
                self.send_error(403, "Forbidden path")
                return False
            is_allowed_file = len(segments) == 1 and segments[0] in ALLOWED_TOP_FILES
            is_allowed_dir = len(segments) >= 1 and segments[0] in ALLOWED_TOP_DIRS
            if not (is_allowed_file or is_allowed_dir):
                self.send_error(403, "Forbidden path")
                return False

        real_target = os.path.realpath(self.translate_path(self.path))
        try:
            in_root = os.path.commonpath([REAL_ROOT, real_target]) == REAL_ROOT
        except ValueError:
            in_root = False
        if not in_root:
            self.send_error(403, "Forbidden path")
            return False

        return True

    def do_GET(self):
        if not self._validate_request():
            return
        super().do_GET()

    def do_HEAD(self):
        if not self._validate_request():
            return
        super().do_HEAD()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; "
            "font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; "
            "object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none';",
        )
        super().end_headers()


class MoonlightHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with MoonlightHTTPServer(("127.0.0.1", PORT), MoonlightHandler) as httpd:
        print(f"Moonlight Elixirs running at http://127.0.0.1:{PORT}")
        httpd.serve_forever()
