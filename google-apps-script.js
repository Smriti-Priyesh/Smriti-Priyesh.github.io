/**
 * Google Apps Script for connecting the Wedding RSVP form to your Google Sheet:
 * https://docs.google.com/spreadsheets/d/1P4y9cPNokrt3k-hsz6qzj8xtegVclyjYYJavrepwoTY/edit?gid=696526012#gid=696526012
 *
 * Setup steps:
 * 1. Open your Google Sheet above and add Row 1 headers:
 *    Timestamp | Name | Email | Attendance | GuestCount | ArrivalDate | DepartureDate | Dietary | Message
 * 2. In that Google Sheet, click Extensions -> Apps Script, paste this code, and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL (ends in /exec) and paste it into GOOGLE_SCRIPT_URL in script.js.
 */
var SPREADSHEET_ID = "1P4y9cPNokrt3k-hsz6qzj8xtegVclyjYYJavrepwoTY";

function doPost(e) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheets()[0];
  var data = JSON.parse(e.postData.contents);

  sheet.appendRow([
    new Date(),
    data.name || "",
    data.email || "",
    data.attendance || "",
    data.guestCount || "",
    data.arrivalDate || "",
    data.departureDate || "",
    data.dietary || "",
    data.message || ""
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: "success" }))
    .setMimeType(ContentService.MimeType.JSON);
}
