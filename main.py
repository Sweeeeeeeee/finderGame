from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

class Handler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        if code == 404:
            self.error_message_format = Path("404.html").read_text()

        super().send_error(code, message, explain)

HTTPServer(("127.0.0.1", 3000), Handler).serve_forever()