def display_email_result(index, summary, category, email_type, priority):
    priority_badge = {
        1: "🔴 CRITICAL",
        2: "🔵 HIGH",
        3: "🟢 PERSONAL",
        4: "🟡 LOW",
        5: "⚫ VERY LOW"
    }

    print("\n" + "═" * 75)
    print(f"📧 EMAIL #{index}")
    print("═" * 75)

    print(f"📝 SUMMARY      : {summary}")
    print(f"📂 CATEGORY     : {category}")
    print(f"🏷️ EMAIL TYPE   : {email_type}")
    print(f"🚦 PRIORITY     : {priority} ({priority_badge[priority]})")

    print("═" * 75)
