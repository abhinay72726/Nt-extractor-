#!/usr/bin/env node

const url = process.argv[2];

if (!url) {
  console.error("Usage: node extract-course.js <course-url>");
  console.error("Example: node extract-course.js https://nt.nextmate.site/courses/4/content");
  process.exit(1);
}

const match = url.match(/\/courses\/(\d+)\/content/);
if (!match) {
  console.error("Invalid URL. Expected format: https://nt.nextmate.site/courses/{id}/content");
  process.exit(1);
}

const courseId = match[1];

const COURSE_ENDPOINTS = {
  "1": { title: "Science 11th (PCMB)", video: ["science", "mathsenglishhindi"], dpp: ["dpp"] },
  "2": { title: "Aarambh 2.0 10th 25-26", video: ["class10"], dpp: ["dpp10"] },
  "3": { title: "Commerce 11th", video: ["commerce", "mathsenglishhindi"], dpp: ["dpp11commerce"] },
  "4": { title: "AARAMBH 2.O 9th BATCH 25-26", video: ["class9"], dpp: ["dpp9"] },
  "5": { title: "AARAMBH 10th BATCH 24-25", video: ["aarambh10videos"], dpp: ["aarambh10notes"] },
};

const course = COURSE_ENDPOINTS[courseId];
if (!course) {
  console.error(`Course ID ${courseId} not supported. Supported IDs: ${Object.keys(COURSE_ENDPOINTS).join(", ")}`);
  process.exit(1);
}

async function fetchEndpoint(endpoint) {
  const res = await fetch("https://nt.nextmate.site/api/get-master-data", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Referer": "https://nt.nextmate.site/",
      "Origin": "https://nt.nextmate.site",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
    body: JSON.stringify({ endpoint }),
  });
  if (!res.ok) throw new Error(`Failed to fetch "${endpoint}": ${res.status}`);
  return res.json();
}

async function main() {
  console.log(`Fetching course: ${course.title}`);

  const [videoResults, dppResults] = await Promise.all([
    Promise.all(course.video.map(fetchEndpoint)),
    Promise.all(course.dpp.map(fetchEndpoint)),
  ]);

  const sep = "=".repeat(60);
  let videoSection = `VIDEOS\n${sep}\n\n`;
  let pdfSection = `PDFs / NOTES\n${sep}\n\n`;
  let videoCount = 0;
  let pdfCount = 0;

  const merged = {};
  for (const data of videoResults) {
    for (const subject of Object.keys(data)) {
      if (!merged[subject]) merged[subject] = [];
      if (Array.isArray(data[subject])) merged[subject].push(...data[subject]);
    }
  }

  for (const subject of Object.keys(merged)) {
    const topics = merged[subject];
    const videos = [];
    const pdfs = [];

    for (const topic of topics) {
      if (!topic.lectures) continue;
      for (const lec of topic.lectures) {
        if (lec.videoEmbedUrl) { videos.push({ name: lec.title, url: lec.videoEmbedUrl }); }
        if (lec.notesLink && lec.notesLink !== "#") { pdfs.push({ name: lec.title, url: lec.notesLink }); }
      }
    }

    if (videos.length > 0) {
      videoSection += `--- ${subject} ---\n`;
      for (const v of videos) { videoSection += `${v.name} : ${v.url}\n`; videoCount++; }
      videoSection += "\n";
    }
    if (pdfs.length > 0) {
      pdfSection += `--- ${subject} ---\n`;
      for (const p of pdfs) { pdfSection += `${p.name} : ${p.url}\n`; pdfCount++; }
      pdfSection += "\n";
    }
  }

  const allDpp = dppResults.flat();
  if (allDpp.length > 0) {
    pdfSection += `--- DPP (Daily Practice Problems) ---\n`;
    for (const item of allDpp) {
      if (item.download_url) { pdfSection += `${item.title} : ${item.download_url}\n`; pdfCount++; }
    }
    pdfSection += "\n";
  }

  const output = `COURSE: ${course.title}\n${sep}\n\n${videoSection}\n${pdfSection}`;
  const filename = `course${courseId}_${course.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.txt`;

  const { writeFileSync } = await import("fs");
  writeFileSync(filename, output, "utf8");

  console.log(`Done! Found ${videoCount} videos and ${pdfCount} PDFs/DPPs.`);
  console.log(`Saved to: ${filename}`);
}

main().catch((err) => { console.error("Error:", err.message); process.exit(1); });
