#!/usr/bin/env bash
# تجهيز ffmpeg لعمّال فيلم التدشين — بلا اعتماد على مرايا apt (كانت تعلق فيبقى الفيلم «قيد التجهيز» ويتعطّل التدشين).
#   1) نسخة ثابتة جاهزة من إصدارات GitHub (سريعة ومن الشبكة نفسها) — بمهلة قصيرة وإعادة محاولة
#   2) وإلا apt بمهَل قصيرة — وإلا يفشل الجزء فورًا فيُسجَّل «تعذّر» ويُعاد التوليد بدل الانتظار
set -uo pipefail
if command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null; then ffmpeg -version | head -n 1; exit 0; fi
DIR="${RUNNER_TEMP:-/tmp}/ffmpeg-static"; mkdir -p "$DIR"
URL="https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-linux64-gpl.tar.xz"
for i in 1 2 3; do
  if timeout 150 curl -fsSL --retry 2 --connect-timeout 15 "$URL" -o "$DIR/f.tar.xz" && tar -xJf "$DIR/f.tar.xz" -C "$DIR" --strip-components=1; then
    if "$DIR/bin/ffmpeg" -hide_banner -version >/dev/null 2>&1; then
      sudo install -m 0755 "$DIR/bin/ffmpeg" "$DIR/bin/ffprobe" /usr/local/bin/ && { ffmpeg -version | head -n 1; exit 0; }
    fi
  fi
  echo "static ffmpeg retry $i"; sleep 5
done
echo "static ffmpeg unavailable — apt fallback"
for i in 1 2; do
  timeout 120 sudo DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a apt-get -o Acquire::Retries=2 -o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 -o DPkg::Lock::Timeout=30 update -qq \
    && timeout 240 sudo DEBIAN_FRONTEND=noninteractive NEEDRESTART_MODE=a apt-get -o Acquire::Retries=2 -o Acquire::http::Timeout=20 -o Acquire::https::Timeout=20 -o DPkg::Lock::Timeout=30 install -y -qq --no-install-recommends ffmpeg \
    && break
  echo "apt ffmpeg retry $i"; sleep 10
done
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || { echo "ffmpeg unavailable"; exit 1; }
ffmpeg -version | head -n 1
