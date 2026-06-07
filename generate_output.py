import json
import webbrowser
import os
import time

emails_output = [
    {
        "sender": "Project Coordinator",
        "subject": "The deadline for submission is tomorrow",
        "body": "Please submit your project report by tomorrow morning...",
        "summary": [
            "Deadline is tomorrow morning",
            "Report is critical for evaluation",
            "All required sections must be included",
            "Immediate attention required"
        ],
        "priority": "🔴 CRITICAL"
    },
    {
        "sender": "Office Colleague",
        "subject": "Weekend trip discussion",
        "body": "Are you free this weekend for a trip?",
        "summary": [
            "Weekend travel discussion",
            "No urgency",
            "Flexible plan"
        ],
        "priority": "⚫ VERY LOW"
    }
]

# 1️⃣ Write JSON output
with open("emails_output.json", "w") as f:
    json.dump(emails_output, f, indent=2)

print("✅ Email analysis generated successfully")

# 2️⃣ Small delay to ensure file write completes
time.sleep(1)

# 3️⃣ Open HTML automatically
html_path = os.path.abspath("index.html")
webbrowser.open(f"file://{html_path}")