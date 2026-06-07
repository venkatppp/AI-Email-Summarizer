import re

def clean_email_text(text):
    """
    Cleans raw email text for AI processing.
    Steps:
    - Convert to lowercase
    - Remove URLs
    - Remove email addresses
    - Remove special characters
    - Normalize extra spaces
    """

    # Convert to lowercase
    text = text.lower()

    # Remove URLs
    text = re.sub(r"http\S+|www\S+", "", text)

    # Remove email addresses
    text = re.sub(r"\S+@\S+", "", text)

    # Remove special characters (keep letters and numbers)
    text = re.sub(r"[^a-z0-9\s]", "", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text
