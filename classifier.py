import email
from email.mime import text
def classify_email(text):

    text = text.lower()

    spam_keywords = [
        "lottery", "winner", "claim your prize",
        "cash reward", "verification process",
        "lucky winner", "forfeit"
    ]

    promo_keywords = [
        "limited time offer", "discount", "sale",
        "70% off", "exclusive deal", "shop now",
        "offer ends soon", "buy now"
    ]

    social_keywords = [
        "friend suggestion", "started following you",
        "new follower", "connection request",
        "added you to", "invited you",
        "group", "tagged you",
        "liked your post", "commented on",  
        "reading challenge", "mutual friends",
        "followers", "connect with"
    ]

    update_keywords = [
        "password",
        "login",
        "sign in",
        "account statement",
        "monthly statement",
        "bill",
        "payment",
        "privacy policy",
        "security",
        "account activity",
        "transaction",
        "subscription",
    ]

    important_keywords = [
        "deadline", "submission", "report",
        "project", "urgent", "immediate",
        "critical", "mandatory",
        "without exception", "must"
    ]

    urgent_keywords = [
        "urgent", "immediate", "asap",
        "without exception", "requires immediate attention"
    ]

    purchase_keywords = [
        "order confirmation",
        "order shipped",
        "order delivered",
        "order id",
        "order number",
        "invoice",
        "invoice number",
        "purchase receipt",
        "transaction id",
        "payment successful",
        "payment completed",
        "total amount",
        "amount paid",
        "delivery date",
        "estimated delivery",
        "track your order",
        "tracking details",
        "receipt",
        "shipment",
        "shipping address"
    ]

    scores = {
        "Spam": 0,
        "Promotion": 0,
        "Social": 0,
        "Updates": 0,
        "Purchase": 0,
        "Important": 0,
        "Urgent": 0
    }

    # Scoring
    for word in spam_keywords:
        if word in text:
            scores["Spam"] += 3

    for word in promo_keywords:
        if word in text:
            scores["Promotion"] += 2

    for word in social_keywords:
        if word in text:
            scores["Social"] += 2

    for word in update_keywords:
        if word in text:
            scores["Updates"] += 2

    for word in important_keywords:
        if word in text:
            scores["Important"] += 2

    for word in urgent_keywords:
        if word in text:
            scores["Urgent"] += 1

    for word in purchase_keywords:
        if word in text:
            scores["Purchase"] += 3

    if scores["Spam"] >= 3:
        return "Spam"

    if scores["Purchase"] >= 3:
        return "Purchase"

    if scores["Promotion"] >= 2:
        return "Promotion"
    
    if scores["Social"] >= 2:
        return "Social"

    # 🚨 Updates MUST come before Critical detection
    if scores["Updates"] >= 2:
        return "Updates"

    # Now check for critical work emails
    if scores["Important"] >= 2 and scores["Urgent"] >= 1:
        return "Critical"

    if "deadline" in text and "without exception" in text:
        return "Critical"

    if scores["Important"] >= 2:
        return "Important"

    return "Primary"


def display_emails_output(emails):

    for index, email in enumerate(emails, start=1):

        summary_data = email.get("summary", "")

        if isinstance(summary_data, list):
            text = ". ".join(summary_data)
        else:
            text = summary_data or email.get("body", "") or email.get("email", "")

        category = classify_email(text)
        email_type = email.get("email_type", category)

        if text:
            summary = text[:150].replace("\n", " ")
        else:
            summary = "No content available"

        # 🚦 Priority Mapping
        if category == "Critical":
            priority = "1 (🔴 CRITICAL)"
        elif category == "Important":
            priority = "2 (🟠 HIGH)"
        elif category == "Updates":
            priority = "3 (🟡 PERSONAL)"
        elif category == "Social":
            priority = "4 (🔵 SOCIAL / LOW)"
        elif category == "Promotion":
            priority = "4 (🟢 LOW)"
        elif category == "Spam":
            priority = "5 (⚫ SPAM)"
        elif category == "Purchase":
            priority = "4 (🟣 PURCHASE)"

        else:
            priority = "3 (🟡 )"

        print("=" * 110)
        print(f"📧 EMAIL #{index}")
        print("=" * 110)
        print(f"📝 SUMMARY      : {summary}...")
        print(f"📂 CATEGORY     : {category}")
        print(f"🏷 EMAIL TYPE    : {email_type}")
        print(f"🚦 PRIORITY     : {priority}")
        print("=" * 110)
        print()