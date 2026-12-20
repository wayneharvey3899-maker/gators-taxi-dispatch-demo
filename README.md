# Gator's Taxi Dispatch - Enid, OK

By Julissa and Ronnie Harvey

Standalone, client-side dispatch demo for Gator's Taxi in Enid, Oklahoma. Demo Mode only. All trips, people, flights, vehicles, and partner companies are fictional sample data stored in the visitor's own browser (localStorage). No backend, no login, no sign-ups.

## Screens
- **Home**: welcome, live demo counts, and feature overview.
- **Trips**: trip list with the status flow Quote > Reserved > Confirmed > Assigned > Dispatched > En Route > On Board > Complete; filters by date and status; new quotes; cancel; Reset Demo Data.
- **Airport**: airport trips with sample flight status, terminal, gate, and baggage claim (sample data, not a live flight feed).
- **Fleet**: each vehicle's day schedule on a timeline; vehicle assignment blocks double-booking; add vehicles (no fleet cap); time-slot availability check.
- **Team**: Admin, Driver, and Viewer roles. Switch "Signed in as" at the top. Admin has full access, Driver sees and advances only their own trips, Viewer is read-only.
- **Pricing**: automatic fare estimates for Hourly, Transfer, Geo-fenced zones, and Source-specific rates (sample rates).
- **Documents**: Booking Confirmation, Invoice, and Receipt previews with the Gator's Taxi emblem; Print / Save as PDF.
- **Booking**: public booking calendar with trip counts per day, demo booking link, client profile, and a client booking request form that creates a Quote.
- **Partners**: send a trip to a sample partner, and accept or decline incoming partner trips (demo only, not connected to any live dispatch network).
- **Directory**: demo preview of a directory listing (not a live listing on any outside directory).
- **Senior / Jitterbug Mode**: larger text and buttons with higher contrast.

## Files
- index.html, style.css, app.js - the app
- emblem.jpg - original Gator's Taxi emblem
- .nojekyll
- screenshots/ - phone (390 px) and desktop captures
- test_demo.mjs - headless Chrome test script
