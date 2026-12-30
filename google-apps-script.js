/**
 * Google Apps Script for connecting the Wedding RSVP form to your Google Sheet:
 * https://docs.google.com/spreadsheets/d/1UqbFp9HO1MAHt24OERCpB1e7LlyOhsbt-Fwe9QeqGQc/edit?gid=0#gid=0
 *
 * Setup steps:
 * 1. Open your Google Sheet above and add Row 1 headers:
 *    Timestamp | Name | Email | Attendance | GuestCount | ArrivalDate | DepartureDate | Dietary | Message
 * 2. In that Google Sheet, click Extensions -> Apps Script, paste this code, and save.
 * 3. Click Deploy -> New deployment (or Manage deployments -> New version) -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL (ends in /exec) and paste it into GOOGLE_SCRIPT_URL in script.js.
 */
var SPREADSHEET_ID = "1UqbFp9HO1MAHt24OERCpB1e7LlyOhsbt-Fwe9QeqGQc";
var TARGET_GID = 0;

function doPost(e) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheets().filter(function(s) {
    return s.getSheetId() === TARGET_GID;
  })[0] || ss.getSheets()[0];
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
    .createTextOutput(JSON.stringify({
      status: "success",
      spreadsheet: ss.getName(),
      sheet: sheet.getName(),
      row: sheet.getLastRow()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}
