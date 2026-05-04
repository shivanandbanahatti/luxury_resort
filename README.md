# Luxury Resort — Vanadhara Resort Demo Website

A luxury five-star resort demo website for **Vanadhara Resort, Coorg (Kodagu), Karnataka, India**, built as a custom Frappe/ERPNext app. Standalone front-end with no custom doctypes; pages are served via Frappe's website module.

## Install

From your bench root (e.g. `/apps/frappe-bench`):

```bash
# If creating from scratch (app not yet in apps/)
bench new-app luxury_resort
# Then copy or merge this app's files into apps/luxury_resort/

# Get the app (if using a repo)
# bench get-app <repo_url>

# Install on a site
bench --site resort.shivanandbanahatti.com install-app luxury_resort

# Build assets (so CSS/JS are available under /assets/luxury_resort/)
# Run a full build so the app's public folder is linked; this app has no JS bundles.
bench build
```

## Default home page (open website at site root)

When you open `https://yoursite.com/`, the resort website can load by default instead of the login page.

- **On new installs:** The app's `after_install` hook sets **Website Settings → Home Page** to `resort` for that site.
- **If the app was already installed:** Set it once manually:
  1. Log in to the site, go to **Setup → Website Settings**.
  2. Set **Home Page** to `resort` and save.

Or from the bench: open `bench --site yoursite.com console` and run:

```python
import frappe
frappe.db.set_value("Website Settings", None, "home_page", "resort")
frappe.db.commit()
frappe.cache.delete_value("home_page")
```

Then clear the cache: `bench --site yoursite.com clear-cache`.

## Page URLs

| Page       | URL              |
|-----------|------------------|
| Home      | `/resort`        |
| Rooms     | `/resort/rooms`  |
| Dining    | `/resort/dining` |
| Spa       | `/resort/spa`    |
| Experiences | `/resort/experiences` |
| Gallery   | `/resort/gallery` |
| Booking   | `/resort/booking` |
| Contact   | `/resort/contact` |

## Customization

- **Design tokens:** Edit `luxury_resort/public/css/resort.css` and change the `:root` variables: `--gold`, `--gold-light`, `--charcoal`, `--off-white`, `--deep-green`, `--cream`.
- **Copy and images:** Edit the HTML files in `luxury_resort/www/` and replace Pexels URLs or text as needed. Images use Pexels.com (CC0 license).
- **Booking submission:** The "Confirm Reservation" button calls `luxury_resort.luxury_resort.www.booking.submit_reservation`, which creates a **Lead** in ERPNext with guest details. Confirmation reference prefix: `VDR-2026-`. Ensure the Lead doctype exists (ERPNext provides it).

## Tech stack

- Frappe website (Jinja templates, route rules)
- HTML5, CSS3 (custom, no Bootstrap)
- Vanilla JS + GSAP (CDN) for animations
- Intersection Observer for scroll-triggered effects

## License

MIT
