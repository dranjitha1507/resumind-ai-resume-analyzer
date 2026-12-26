const form = document.getElementById("analyzerForm");
const resumeInput = document.getElementById("resume");
const dropZone = document.getElementById("dropZone");
const fileTitle = document.getElementById("fileTitle");
const fileSubtitle = document.getElementById("fileSubtitle");
const errorBox = document.getElementById("errorBox");
const loading = document.getElementById("loading");
const analyzeButton = document.getElementById("analyzeButton");
const results = document.getElementById("results");
let latestReport = null;

function showFile(file) {
  if (!file) return;
  fileTitle.textContent = file.name;
  fileSubtitle.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze`;
}
resumeInput.addEventListener("change", () => showFile(resumeInput.files[0]));
["dragenter", "dragover"].forEach(evt => dropZone.addEventListener(evt, e => {
  e.preventDefault(); dropZone.classList.add("dragover");
}));
["dragleave", "drop"].forEach(evt => dropZone.addEventListener(evt, e => {
  e.preventDefault(); dropZone.classList.remove("dragover");
}));
dropZone.addEventListener("drop", e => {
  const file = e.dataTransfer.files[0];
  if (file) {
    const transfer = new DataTransfer(); transfer.items.add(file);
    resumeInput.files = transfer.files; showFile(file);
  }
});

function renderChips(elementId, items, missing = false) {
  const element = document.getElementById(elementId);
  element.innerHTML = "";
  if (!items || !items.length) {
    element.innerHTML = `<span class="muted">No items detected</span>`;
    return;
  }
  items.forEach(item => {
    const chip = document.createElement("span");
    chip.className = missing ? "chip missing" : "chip";
    chip.textContent = item;
    element.appendChild(chip);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  errorBox.classList.add("hidden");
  results.classList.add("hidden");
  if (!resumeInput.files.length) {
    errorBox.textContent = "Please choose your PDF resume.";
    errorBox.classList.remove("hidden"); return;
  }
  const data = new FormData(form);
  loading.classList.remove("hidden");
  analyzeButton.disabled = true;
  analyzeButton.innerHTML = "Analyzing…";
  try {
    const response = await fetch("/analyze", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Analysis failed.");
    latestReport = result;
    document.getElementById("scoreValue").textContent = `${result.score}%`;
    document.getElementById("scoreRing").style.background =
      `conic-gradient(#a779ff ${result.score * 3.6}deg, #30263f 0deg)`;
    document.getElementById("matchedCount").textContent = result.matched_skills.length;
    document.getElementById("missingCount").textContent = result.missing_skills.length;
    document.getElementById("detectedCount").textContent = result.resume_skills.length;
    renderChips("matchedSkills", result.matched_skills);
    renderChips("missingSkills", result.missing_skills, true);
    const list = document.getElementById("suggestionsList");
    list.innerHTML = "";
    result.suggestions.forEach(text => {
      const li = document.createElement("li"); li.textContent = text; list.appendChild(li);
    });
    document.getElementById("resultNote").textContent = result.note;
    results.classList.remove("hidden");
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    errorBox.textContent = error.message;
    errorBox.classList.remove("hidden");
  } finally {
    loading.classList.add("hidden");
    analyzeButton.disabled = false;
    analyzeButton.innerHTML = '<span>✦</span> Analyze resume <span class="button-arrow">→</span>';
  }
});

document.getElementById("downloadButton").addEventListener("click", () => {
  if (!latestReport) return;
  const lines = [
    "AI RESUME ANALYZER - ANALYSIS REPORT",
    `Resume/job similarity: ${latestReport.score}%`,
    `Resume skills: ${latestReport.resume_skills.join(", ") || "None detected"}`,
    `Matched skills: ${latestReport.matched_skills.join(", ") || "None detected"}`,
    `Skills to consider developing: ${latestReport.missing_skills.join(", ") || "None detected"}`,
    "", "Suggestions:", ...latestReport.suggestions.map((s, i) => `${i + 1}. ${s}`),
    "", latestReport.note
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "resume-analysis-report.txt"; a.click();
  URL.revokeObjectURL(url);
});
