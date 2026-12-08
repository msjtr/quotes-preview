# مصدر فيلم «احتياجك» (families-portrait)

المواصفات كاملة: `docs/VIDEO-SPEC.md`. هذا المجلد يحفظ مصدر الفيلم النصّي ليُعدَّل لاحقًا دون البدء من الصفر.

| الملف | الوظيفة |
| --- | --- |
| `page/v4.html` · `page/v4.js` | الصفحة التي تُرسم منها كل الإطارات: `window.render(t)` ترسم اللحظة t بالثواني، وجدول المشاهد في أول `v4.js` |
| `page/splash.css` | نسخة من `assets/css/splash.css` بتعديلات الفيديو (الخط، المسرح 900 بكسل، بلا انتقالات CSS) |
| `page/img/qr-wa.svg` · `qr-site.svg` | الباركودان (واتساب والموقع) |
| `render.js` | التصوير: Playwright + Chrome ← JPEG جودة 92 ← ffmpeg (H.264) على أجزاء من 300 إطار |
| `run4.sh` | يصوّر الأجزاء الثمانية (2130 إطارًا بـ 30 إطارًا/ث) |
| `srv.sh` | خادم محلي للصفحة على المنفذ 8765 (لازم لأن قناع الشعار لا يعمل من file://) |
| `audio4.py` | يؤلّف الموسيقى والمؤثرات ويضع التعليق الصوتي على مشاهده (CUES) ويخفض الموسيقى تحته |
| `music/tera-music-calm.m4a` | **الموسيقى وحدها** (بلا صوت ولا مؤثرات) — 71 ثانية · AAC 256 كيلوبت/ث · 48 كيلوهرتز ستيريو · مؤلَّفة للفيلم، لا تحتاج ترخيصًا |
| `music_only.py` | يولّد الموسيقى وحدها (نسخة من `audio4.py` بلا المؤثرات والتعليق الصوتي) |
| `timeline4.json` | توقيتات المشاهد ونقرات الكتابة والانتقالات التي يقرؤها `audio4.py` |

## ما ليس في المستودع (يُجلب عند الحاجة)
- `page/fonts/`: خطوط IBM Plex Sans Arabic (woff2، الأوزان 300–700) من Google Fonts / Fontsource.
- `page/vid/`: طبقات الشعار `lg-sym · lg-tera · lg-ar · lg-lines · lg-tagtx · lg-en` و`logo-dark` — مقصوصة من `server/public/platform/logo-white.png` بأقنعة طبقات `assets/vid/lg-*.webp`.
- `page/img/`: صور المنتجات (`ip18-black/silver/glacier/burgundy` · `ipadpro-full` · `watch-s12` · `mark-white.webp`) — من موقع أبل الرسمي، ولا تُرفع للمستودع.
- التعليق الصوتي `take_v4_1.mp3` من ElevenLabs (صوت Abdulrahman – Warm, Clear, Commercial).

## خطوات الإنتاج
1. `bash srv.sh` ثم `bash run4.sh` ← أجزاء `out4/seg0..7.mp4`.
2. `python3 audio4.py` ← `out/music_sfx_v4.wav` (71 ثانية).
3. الوصل والصوت:
   ```
   ffmpeg -f concat -safe 0 -i list.txt -i out/music_sfx_v4.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart families-portrait.mp4
   ```
4. فحص الباركودين على الإطارات الأخيرة، ثم الرفع بالطريقة في `docs/VIDEO-SPEC.md` §8.

المسارات داخل السكربتات تشير إلى مجلد العمل الأصلي `/home/claude/tvid` — تُعدَّل حسب مكان التشغيل.
