/**
 * Google Apps Script for connecting the Wedding RSVP form to Google Sheets.
 *
 * Setup steps (when ready):
 * 1. Create a Google Sheet with Row 1 headers:
 *    Timestamp | Name | Email | Attendance | GuestCount | Events | Dietary | Message
 * 2. Open Extensions -> Apps Script, paste this code, and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it into GOOGLE_SCRIPT_URL in script.js.
 */
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data.name || "",
    data.email || "",
    data.attendance || "",
    data.guestCount || "",
    data.events || "",
    data.dietary || "",
    data.message || ""
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
