#!/bin/bash
curl -s -o /dev/null http://127.0.0.1:8765/v4.html || (cd /home/claude/tvid/page && setsid nohup python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 < /dev/null & sleep 1)
