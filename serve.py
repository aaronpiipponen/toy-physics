"""Serve the physics playground page from the directory holding this script.

Usage: python3 serve.py [--port PORT]
"""

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description="Serve the physics playground page.")
    parser.add_argument("--port", type=int, default=8911, help="TCP port to bind on 127.0.0.1")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    handler = lambda *a, **kw: SimpleHTTPRequestHandler(*a, directory=str(root), **kw)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    print(f"http://127.0.0.1:{args.port}/", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
