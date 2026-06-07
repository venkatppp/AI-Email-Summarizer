def rank_priority(category, summary):

    text = " ".join(summary).lower()

    # Base mapping
    if category == "Critical":
        priority = 1
    elif category == "Important":
        priority = 2
    elif category == "Updates":
        priority = 3
    elif category == "Social":
        priority = 4
    elif category == "Promotion":
        priority = 4
    elif category == "Purchase":
        priority = 4
    elif category == "Spam":
        priority = 5
    else:
        priority = 3  # Default Personal

    return priority