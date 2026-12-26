import os
import re
from io import BytesIO

from flask import Flask, render_template, request, jsonify, send_file
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5 MB

SKILL_BANK = [
    "python", "java", "c", "c++", "javascript", "typescript", "html", "css",
    "react", "node.js", "flask", "django", "streamlit", "sql", "mysql",
    "postgresql", "mongodb", "machine learning", "deep learning",
    "artificial intelligence", "natural language processing", "nlp",
    "data analysis", "pandas", "numpy", "scikit-learn", "tensorflow",
    "pytorch", "power bi", "excel", "git", "github", "aws", "azure",
    "communication", "problem solving", "teamwork", "leadership",
    "rest api", "spring boot", "php", "figma", "docker", "linux",
    "data structures", "algorithms", "computer networks", "cybersecurity"
]

def extract_pdf_text(file_storage):
    reader = PdfReader(BytesIO(file_storage.read()))
    return "\n".join(page.extract_text() or "" for page in reader.pages).strip()

def find_skills(text):
    found = []
    lower = text.lower()
    for skill in SKILL_BANK:
        pattern = r"(?<![a-z0-9])" + re.escape(skill) + r"(?![a-z0-9])"
        if re.search(pattern, lower):
            found.append(skill)
    return sorted(set(found))

def get_similarity(resume_text, job_text):
    if not resume_text.strip() or not job_text.strip():
        return 0
    try:
        matrix = TfidfVectorizer(stop_words="english").fit_transform([resume_text, job_text])
        return round(float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0]) * 100)
    except ValueError:
        return 0

def build_suggestions(resume_text, missing, detected):
    tips = []
    if not re.search(r"\b(project|projects)\b", resume_text, re.I):
        tips.append("Add a Projects section and describe your role, tools and measurable outcomes.")
    if not re.search(r"\b(education|qualification)\b", resume_text, re.I):
        tips.append("Add an Education section with your degree, institution and graduation year.")
    if not re.search(r"\b(experience|internship)\b", resume_text, re.I):
        tips.append("Include relevant internships, volunteering, freelance work or practical experience if you have any.")
    if missing:
        tips.append("Consider developing these job-related skills: " + ", ".join(missing[:8]) + ".")
    if len(detected) < 4:
        tips.append("Mention specific tools and skills you can confidently demonstrate.")
    tips.append("Use concise bullet points, action verbs and numbers to explain the impact of your work.")
    return tips

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    resume = request.files.get("resume")
    job_description = request.form.get("job_description", "").strip()

    if not resume or not resume.filename:
        return jsonify({"error": "Please select a PDF resume."}), 400
    if not resume.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF resumes are supported."}), 400
    if not job_description:
        return jsonify({"error": "Please paste a job description."}), 400

    try:
        resume_text = extract_pdf_text(resume)
    except Exception:
        return jsonify({"error": "We could not read this PDF. Please try another text-based PDF."}), 400

    if len(resume_text) < 20:
        return jsonify({"error": "No readable text was found. Scanned-image PDFs are not supported in this version."}), 400

    resume_skills = find_skills(resume_text)
    job_skills = find_skills(job_description)
    matched = sorted(set(resume_skills) & set(job_skills))
    missing = sorted(set(job_skills) - set(resume_skills))
    score = get_similarity(resume_text, job_description)
    suggestions = build_suggestions(resume_text, missing, resume_skills)

    return jsonify({
        "score": score,
        "resume_skills": resume_skills,
        "job_skills": job_skills,
        "matched_skills": matched,
        "missing_skills": missing,
        "suggestions": suggestions,
        "note": "This is an educational text-similarity estimate, not a hiring probability or recruitment decision."
    })

@app.errorhandler(413)
def too_large(_error):
    return jsonify({"error": "The uploaded file is too large. Please keep the PDF under 5 MB."}), 413

@app.route("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
