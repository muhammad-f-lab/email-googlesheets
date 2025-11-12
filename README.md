# 📧 Google Sheets Mail Merge (Gmail + Apps Script)

This project allows you to send **personalized bulk emails** directly from **Google Sheets** using a Gmail draft as a template.  
Each row in your sheet represents one email recipient — with custom fields like names, dates, or messages.

---

## 🚀 Features

- Send up to **30 emails per run** (adjustable limit)
- Automatically delays between emails (20–50 seconds)
- Pulls a **Gmail draft** as the email template
- Supports **HTML emails**, **inline images**, and **attachments**
- Automatically marks sent emails with timestamps

---

## 🧾 How It Works

1. Create a **Google Sheet** with these columns:
   - `Recipient`
   - `Email Sent`
   - (Any other custom fields you want to include)

2. In **Gmail**, create a **draft email** with placeholders like:

Hi {{Name}},
Your appointment is on {{Date}}.


3. Copy the **subject line** of the draft email.

4. Go to the Google Sheet → `Extensions > Apps Script` → paste the code from `Code.gs`.

5. Save and refresh your Sheet.  
A new menu called **“Mail Merge”** will appear.

6. Click:

Mail Merge → Send Emails
Enter your Gmail draft subject when prompted.

---

## ⚙️ Customization

- Change how many emails to send per run:
const EMAIL_SEND_LIMIT = 30;

You can edit the delay between emails inside:
const delay = Math.floor(Math.random() * (50 - 20 + 1) + 20) * 1000;

🛠️ Requirements

A Google Account

Access to Gmail and Google Sheets

Enable the Apps Script Gmail service

🧑‍💻 Author

Developed by Syed Muhammad Bin Faheem
(Made for learning & practice — educational purpose only)
