# NT Course Extractor

A Node.js script that extracts all video and PDF links from NextMate courses into a clean `.txt` file.

## Supported Courses

| ID | Course |
|----|--------|
| 1 | Science 11th (PCMB) |
| 2 | Aarambh 2.0 10th 25-26 |
| 3 | Commerce 11th |
| 4 | AARAMBH 2.O 9th BATCH 25-26 |
| 5 | AARAMBH 10th BATCH 24-25 |

## Usage

> **No installation needed** — only requires Node.js 18+

```bash
node extract-course.js https://nt.nextmate.site/courses/4/content
```

This will create a `.txt` file in the current directory with all videos and PDFs listed like:

```
COURSE: AARAMBH 2.O 9th BATCH 25-26
============================================================

VIDEOS
============================================================

--- Science ---
Motion - L1 : https://...
Motion - L2 : https://...

PDFs / NOTES
============================================================

--- Science ---
Motion Notes : https://...

--- DPP (Daily Practice Problems) ---
DPP#1 : https://...
```

## Run in GitHub Codespace

1. Open this repo in a GitHub Codespace
2. Run:
   ```bash
   node extract-course.js https://nt.nextmate.site/courses/4/content
   ```
3. The `.txt` file will appear in the file explorer — right-click to download it
