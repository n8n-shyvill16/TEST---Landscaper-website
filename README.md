# Mitch's Gardening & Softscapes - Assessment Website

## Project overview

This repository contains an unofficial, noindex redesign demo for Mitch’s Gardening & Softscapes. The existing public website is used as the source of truth.

- **Business selected:** Mitch’s Gardening & Softscapes
- **Original website:** https://www.mitchsgardening.com.au/
- **Primary service area:** Perth metropolitan area, including the Perth Hills
- **Verified public phone:** 0425 057 892
- **Verified public email:** team@mitchsgardening.com.au

## Improvement objectives

- Create a clearer, premium customer journey.
- Improve mobile navigation and conversion calls to action.
- Add an accessible four-step instant estimate calculator.
- Clearly distinguish actual business information from illustrative estimates.
- Prepare lead capture for Google Sheets through Apps Script.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts
- Google Apps Script
- Google Sheets
- GitHub Pages

## AI tools used

- GitHub Copilot Agent Mode
- ChatGPT
- VS Code

## Implemented website features

- Responsive one-page layout
- Sticky desktop and mobile navigation
- Hero, services, about, gallery, process, quote, FAQ and final CTA sections
- Four-step instant quote calculator
- AUD illustrative estimate pricing
- Client-side validation
- Consultation date and time preferences
- Demo-mode submission
- Backend acknowledgement structure
- Thank-you state for saved, demo, and unconfirmed submissions

## Proposed automation features

The included automation plan proposes GoHighLevel lead capture, personalised SMS/email, missed-call text-back, Google review automation and an owner KPI dashboard. These integrations are not connected or tested.

## Local development

1. Open the `home-service-website-demo` folder in VS Code.
2. Install or enable the Live Server extension.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Use the quote calculator with fictional information only.

## Demo mode

Demo mode is enabled by default in `assets/js/script.js`. No submitted lead is sent to the business. Live backend mode requires the Google Apps Script setup described in `docs/setup-guide.md`.

## Google Sheets setup

Follow `docs/setup-guide.md` exactly. The script creates a `Leads` sheet with the required columns and prevents duplicate submissions using its submission ID.

## GitHub Pages deployment

When the project is approved for publishing:

1. Create a GitHub repository.
2. Upload the contents of `home-service-website-demo`.
3. Open **Settings > Pages**.
4. Choose the main branch and `/ (root)` folder.
5. Save and use the GitHub Pages URL.

Live demo URL placeholder: `[ADD GITHUB PAGES URL HERE]`

## Known limitations

- Pricing is illustrative and must not be presented as an official quote.
- Google Sheets integration is prepared but not deployed or tested.
- GoHighLevel automations are proposed only.
- Existing business images should be replaced or re-approved if required by the business.

## Image credits

The hero photo is from Unsplash (photo source: https://images.unsplash.com/photo-1585320806297-9794b3e4eeae) and used under the Unsplash License: https://unsplash.com/license. Other local garden photos are downloaded from public image locations on https://www.mitchsgardening.com.au/ and remain subject to the source website’s ownership and permission terms. The project is not affiliated with the business.

## Demo disclaimer

This unofficial website redesign was created for a technical assessment. It is not affiliated with or operated by Mitch’s Gardening & Softscapes. Use fictional information when testing the form.
