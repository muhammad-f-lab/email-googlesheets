// =====================================================
// Mail Merge Script using Gmail & Google Sheets
// Author: Syed Muhammad Bin Faheem
// =====================================================

// Change this value to set the number of emails to send on each execution
const EMAIL_SEND_LIMIT = 30;

// Define the column headers
const RECIPIENT_COL  = "Recipient";
const EMAIL_SENT_COL = "Email Sent";

// =====================================================
// Add custom menu to Google Sheets UI
// =====================================================
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Mail Merge')
    .addItem('Send Emails', 'sendEmails')
    .addToUi();
}

// =====================================================
// Main function to send emails
// =====================================================
function sendEmails(subjectLine, sheet = SpreadsheetApp.getActiveSheet()) {
  if (!subjectLine) {
    subjectLine = Browser.inputBox(
      "Mail Merge",
      "Type or copy/paste the subject line of the Gmail draft message you would like to mail merge with:",
      Browser.Buttons.OK_CANCEL
    );
    
    if (subjectLine === "cancel" || subjectLine == "") {
      return;
    }
  }

  const emailTemplate = getGmailTemplateFromDrafts_(subjectLine);
  const dataRange = sheet.getDataRange();
  const data = dataRange.getDisplayValues();
  const heads = data.shift();
  const emailSentColIdx = heads.indexOf(EMAIL_SENT_COL);
  
  const obj = data.map(r => (
    heads.reduce((o, k, i) => (o[k] = r[i] || '', o), {})
  ));
  
  const out = [];
  let emailsSent = 0;
  let i;

  // Loop through rows and send emails
  for (i = 0; i < obj.length; i++) {
    let row = obj[i];

    // Skip if email already sent
    if (row[EMAIL_SENT_COL] !== '') {
      out.push([row[EMAIL_SENT_COL]]);
      continue;
    }

    if (emailsSent < EMAIL_SEND_LIMIT) {
      try {
        const msgObj = fillInTemplateFromObject_(emailTemplate.message, row);
        
        GmailApp.sendEmail(
          row[RECIPIENT_COL],
          msgObj.subject,
          msgObj.text,
          {
            htmlBody: msgObj.html,
            attachments: emailTemplate.attachments,
            inlineImages: emailTemplate.inlineImages
          }
        );
        
        out.push([new Date()]);
        emailsSent++;

        // Random delay between 20–50 seconds
        const delay = Math.floor(Math.random() * (50 - 20 + 1) + 20) * 1000;
        Utilities.sleep(delay);

      } catch (e) {
        out.push([e.message]);
      }
    } else {
      break; // stop when email limit reached
    }
  }

  // Preserve remaining rows
  for (let j = i; j < obj.length; j++) {
    out.push([obj[j][EMAIL_SENT_COL]]);
  }

  sheet.getRange(2, emailSentColIdx + 1, out.length).setValues(out);
}

// =====================================================
// Fetch Gmail draft template
// =====================================================
function getGmailTemplateFromDrafts_(subject_line) {
  try {
    const drafts = GmailApp.getDrafts();
    const draft = drafts.filter(subjectFilter_(subject_line))[0];
    const msg = draft.getMessage();

    const allInlineImages = draft.getMessage().getAttachments({
      includeInlineImages: true,
      includeAttachments: false
    });

    const attachments = draft.getMessage().getAttachments({
      includeInlineImages: false
    });

    const htmlBody = msg.getBody();
    const img_obj = allInlineImages.reduce((obj, i) => (obj[i.getName()] = i, obj), {});

    const imgexp = RegExp('<img.*?src="cid:(.*?)".*?alt="(.*?)"[^"]+>', 'g');
    const matches = [...htmlBody.matchAll(imgexp)];

    const inlineImagesObj = {};
    matches.forEach(match => inlineImagesObj[match[1]] = img_obj[match[2]]);

    return {
      message: {
        subject: subject_line,
        text: msg.getPlainBody(),
        html: htmlBody
      },
      attachments: attachments,
      inlineImages: inlineImagesObj
    };

  } catch (e) {
    throw new Error("Oops - can't find Gmail draft");
  }
}

// =====================================================
// Helper function to filter drafts by subject
// =====================================================
function subjectFilter_(subject_line) {
  return function(element) {
    if (element.getMessage().getSubject() === subject_line) {
      return element;
    }
  };
}

// =====================================================
// Replace placeholders {{ }} with data from sheet
// =====================================================
function fillInTemplateFromObject_(template, data) {
  let template_string = JSON.stringify(template);
  
  template_string = template_string.replace(/{{[^{}]+}}/g, key => {
    return escapeData_(data[key.replace(/[{}]+/g, "")] || "");
  });
  
  return JSON.parse(template_string);
}

// =====================================================
// Escape special characters
// =====================================================
function escapeData_(str) {
  return str
    .replace(/[\\]/g, '\\\\')
    .replace(/["]/g, '\\"')
    .replace(/[\/]/g, '\\/')
    .replace(/[\b]/g, '\\b')
    .replace(/[\f]/g, '\\f')
    .replace(/[\n]/g, '\\n')
    .replace(/[\r]/g, '\\r')
    .replace(/[\t]/g, '\\t');
}
