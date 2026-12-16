# Google Sheets and Apps Script setup

This guide connects lead storage only. GoHighLevel and other automations remain proposed until separately implemented and tested.

## Create the sheet

1. Open Google Sheets and create a blank spreadsheet.
2. Rename the spreadsheet, for example `Mitchs Gardening Assessment Leads`.
3. The Apps Script will create a `Leads` sheet and add these columns:
   - Timestamp
   - Submission ID
   - Full Name
   - Email
   - Phone
   - Suburb/Postcode
   - Selected Service
   - Project Size
   - Property Type
   - Project Complexity
   - Timeline
   - Estimated Minimum Price
   - Estimated Maximum Price
   - Preferred Contact Method
   - Preferred Consultation Date
   - Preferred Consultation Time
   - Additional Message
   - Marketing Consent
   - Lead Source
   - Lead Status

## Add the script

1. In the spreadsheet, choose **Extensions > Apps Script**.
2. Delete any starter code.
3. Copy the complete contents of `backend/Code.gs` into the script editor.
4. Save the project.

## Deploy

1. Choose **Deploy > New deployment**.
2. Select **Web app**.
3. Set **Execute as** to your Google account.
4. Set **Who has access** to **Anyone** if this public demo will receive submissions.
5. Approve the requested permissions and copy the generated Web app URL.
6. In `assets/js/script.js`, set `appsScriptUrl` to the copied URL and set `demoMode` to `false`.
7. Deploy a new script version after every script or configuration change.

Do not add test enquiries to the real business. Use fictional records only until you have explicit approval.
