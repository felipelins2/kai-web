#!/bin/sh
cd "$(dirname "$0")" && echo "Kai-web em http://localhost:8080 (Ctrl+C para parar)" && python3 -m http.server 8080
