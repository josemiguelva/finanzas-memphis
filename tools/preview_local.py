"""Memphis Preview: servidor local solo de lectura, sin datos ni acceso a red externa.
Ejecutar desde el paquete separado: python3 tools/preview_local.py
No es un servidor de producción. Usar un perfil nuevo y desconectar Internet.
"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit, unquote
import mimetypes

ROOT = Path(__file__).resolve().parents[1]
PORT = 8765
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
       "img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; "
       "connect-src 'none'; manifest-src 'self'; worker-src 'self'; "
       "frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
EXTENSIONS = {".html", ".js", ".css", ".webmanifest", ".svg", ".png", ".woff", ".woff2", ".wasm", ".ttf"}
DIRECTORIES = {"icons", "iconos", "vendor"}


class Preview(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass  # No registrar nombres de documentos ni URLs.

    def do_HEAD(self):
        self.serve(False)

    def do_GET(self):
        self.serve(True)

    def serve(self, body):
        if self.headers.get("Host") != f"127.0.0.1:{PORT}":
            self.send_error(403)
            return
        path = unquote(urlsplit(self.path).path)
        p = PurePosixPath(path.lstrip("/") or "index.html")
        if (".." in p.parts or p.suffix not in EXTENSIONS or
                p.name == "sw.js" or (len(p.parts) > 1 and p.parts[0] not in DIRECTORIES) or
                any(x.startswith(".") for x in p.parts)):
            self.send_error(404)
            return
        f = (ROOT / p).resolve()
        if not f.is_relative_to(ROOT) or not f.is_file():
            self.send_error(404)
            return
        content = f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(f.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Content-Security-Policy", CSP)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        if body:
            self.wfile.write(content)


if __name__ == "__main__":
    print(f"Memphis Preview — http://127.0.0.1:{PORT}/", flush=True)
    print("Perfil de navegador nuevo, SIN Internet. No conectar Dropbox ni seleccionar la carpeta original.", flush=True)
    with ThreadingHTTPServer(("127.0.0.1", PORT), Preview) as server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
