def get_email_type(category, priority):

    if category == "Critical":
        return "📌 Office / Critical"

    if category == "Important":
        return "📌 Office / High"

    if category == "Social":
        return "👥 Social"

    if category == "Updates":
        return "🔔 Updates"

    if category == "Promotion":
        return "🎁 Promotion"

    if category == "Spam":
        return "🚫 Spam"

    return "Personal Mail"