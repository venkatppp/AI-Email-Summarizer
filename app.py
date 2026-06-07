import os
os.environ["TOKENIZERS_PARALLELISM"] = "false"

import warnings
warnings.filterwarnings("ignore")

import random
import json
import threading
import time
import webbrowser

from datetime import datetime, timedelta

from flask import Flask, jsonify, render_template

from classifier import classify_email, display_emails_output
from preprocess import clean_email_text
from summarizer import summarize_email
from classifier import classify_email
from priority import rank_priority
from email_type import get_email_type

app = Flask(__name__)
OUTPUT_JSON = "emails_output.json"

def generate_random_gmail_date():
    now = datetime.now()

    days_back = random.randint(0, 30)

    random_date = now - timedelta(
        days=days_back,
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59)
    )

    time_part = random_date.strftime("%I:%M %p")

    if random_date.date() == now.date():
        # Today → show only time
        return time_part

    elif random_date.date() == (now - timedelta(days=1)).date():
        # Yesterday → show Yesterday + time
        return f"Yesterday, {time_part}"

    elif random_date.year == now.year:
        # Same year → 30 Jan, 07:48 AM
        date_part = random_date.strftime("%d %b")
        return f"{date_part}, {time_part}"

    else:
        # Different year → 30 Jan 2025, 07:48 AM
        date_part = random_date.strftime("%d %b %Y")
        return f"{date_part}, {time_part}"
    

def run_email_pipeline():
    with open("sample_emails.json", "r", encoding="utf-8") as f:
        emails = json.load(f)

    results = []
    base_time = datetime.now()

    for i, entry in enumerate(emails):

        raw = entry["email"]
        cleaned = clean_email_text(raw)

        category = entry.get("category") or classify_email(cleaned)

        # ✅ FIXED LOGIC
        if category == "Draft":
            summary = []
            priority = 3
        else:
            summary_text = summarize_email(cleaned)
            summary = [s.strip() for s in summary_text.split(".") if s.strip()]
            priority = rank_priority(category, summary)

        email_type = get_email_type(category, priority)

        formatted_time = generate_random_gmail_date()

        results.append({
            "id": i,
            "sender": entry.get("sender", "Unknown"),
            "email_id": entry.get("email_id", "unknown@gmail.com"),
            "subject": raw.split(".")[0][:80],
            "body": raw,
            "summary": summary,
            "category": category,
            "email_type": email_type,
            "priority": priority,
            "read": False,
            "date": formatted_time
        })
    results.sort(key=lambda x: x["priority"])

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)
    return results

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/emails")
def emails():
    
    with open("emails_output.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    formatted = []

    for i, email in enumerate(data):
        formatted.append({
            "id": i,
            "sender": email["sender"],
            "email_id": email["email_id"],
            "subject": email["subject"],
            "body": email["body"],
            "summary": email["summary"],
            "category": email["category"], 
            "email_type": email["email_type"],
            "priority": email["priority"],
            "read": email.get("read", False),
            "starred": email.get("starred", False),
            "date": email.get("date", "Now")
        })

    return jsonify(formatted)

def open_browser():
    time.sleep(1)
    webbrowser.open("http://127.0.0.1:5001")
    
if __name__ == "__main__":

    results = run_email_pipeline()

    print("\n📧 Displaying Email Analysis Output...\n")

    display_emails_output(results)

    print("\n🚀 Starting Flask Server...\n")
    threading.Thread(target=open_browser).start()
    app.run(port=5001, debug=False)