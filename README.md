# CareBridge (test build)

Static, bilingual (English / বাংলা) test site for a medical travel and care platform, Bangladesh to India.
All names, doctors, hospitals, prices and photos are **sample data**.

Live test: https://imon732-art.github.io/medical-travel-test/

## Change the brand later
Edit `js/config.js`: name, logo letters, colours, test banner, exchange rate, splash on/off.
Sample content lives in `js/data.js`.

## What the test covers
- Logo splash on first visit of a browser session (skip by clicking).
- Pages: home, doctors (with detail and slots), hospitals (departments, estimated cost),
  IVF & fertility, stays (daily / weekly / monthly), caretakers & nurses (male/female filter),
  vehicles (sedan, SUV, MPV-type, ambulance, wheelchair-accessible), consult & checkups,
  sightseeing, visa checklists, medicine (enquiry only), cities (Kolkata live; others coming soon),
  prices with INR/BDT toggle and cost calculator, how it works, FAQ, case tracking, contact, legal.
- Request forms create a case ID stored in this browser only (localStorage).

## Not in this test build
- No server, no database, no staff dashboard, no real notifications.
- No real payment, no online video, no medicine ordering.
- Requests are not sent to any team.
