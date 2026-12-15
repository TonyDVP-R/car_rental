"""Start the local car rental app and open its interface in a browser."""
import socket
import threading
import time
import webbrowser

import uvicorn

from main import app


def find_free_port() -> int:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def open_when_ready(url: str) -> None:
    import urllib.request

    for _ in range(100):
        try:
            with urllib.request.urlopen(url, timeout=1):
                webbrowser.open(url)
                return
        except Exception:
            time.sleep(0.2)


if __name__ == "__main__":
    port = find_free_port()
    url = f"http://127.0.0.1:{port}/"
    threading.Thread(target=open_when_ready, args=(url,), daemon=True).start()
    # A windowed PyInstaller build has no console, so stdout/stderr are None.
    # Disable Uvicorn's console formatter, which expects stdout.isatty().
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=port,
        log_level="warning",
        log_config=None,
        access_log=False,
    )
