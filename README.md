# AI Resume Analyzer — Resumind

A full-stack academic website built with Python Flask, HTML, CSS, JavaScript and NLP.

## Features
- Dark black and purple responsive website.
- Upload a text-based PDF resume (maximum 5 MB).
- Paste a job description.
- Extract skills using a predefined skill vocabulary.
- Compare resume and job description with TF-IDF and cosine similarity.
- Show matched skills, skills to consider developing and suggestions.
- Download a text analysis report.
- No user account or database required; uploaded resume is processed in memory.

## Run locally on Windows
1. Install Python 3.10 or newer.
2. Extract this folder and open it in VS Code.
3. Open Terminal in VS Code and run:

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

4. Open `http://127.0.0.1:5000` in your browser.

## Publish a free public URL using Render
You need a GitHub account and a Render account.

1. Create a GitHub repository named `ai-resume-analyzer`.
2. Upload all files and folders from this project to that repository.
3. Sign in to Render and choose **New +** → **Web Service**.
4. Connect GitHub and select your `ai-resume-analyzer` repository.
5. Configure:
   - Runtime: Python
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn app:app`
   - Instance type: Free (if available on your account/region)
6. Click **Deploy Web Service**.
7. Wait for the deployment to finish. Render will show a public `onrender.com` URL.
8. Open that URL and test PDF upload and analysis.

`render.yaml` is included as a deployment reference. Render's free plan availability, limits and sleep behavior can change. Free services may sleep when inactive, so the first request after inactivity can take longer.

## Test with a sample job description
We include `sample_job_description.txt`. Paste its contents into the job description box. Use a text-based PDF resume containing a few skills such as Python, SQL, HTML, CSS or JavaScript.

## Academic explanation
The app uses:
- PDF text extraction with pypdf.
- A predefined skill vocabulary and regular-expression matching.
- TF-IDF (Term Frequency–Inverse Document Frequency) to represent text numerically.
- Cosine similarity to estimate textual similarity between the resume and job description.

## Important limitations
- The percentage is a text-similarity estimate, not a hiring probability or quality grade.
- Skills outside the built-in list may not be detected.
- Scanned-image PDFs are not supported because OCR is not included.
- This demo does not save uploaded resumes or use an external generative-AI service.
- Do not upload confidential personal documents to a public or shared computer.
- For a public deployment, keep dependencies updated and consider adding stronger file scanning, rate limiting and privacy controls before real-world use.
