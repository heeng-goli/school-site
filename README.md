# Bloom Field Public School — Modern School Website & Admin Platform

**तमसो माँ ज्योतिर्गमय** — *Lead us from darkness to light.*

A vibrant, modern K-12 school website built with **React + TypeScript + Tailwind CSS v4 + GSAP + Recharts**, complete with a **Supabase-ready backend schema** and **Razorpay-ready online student fee payment portal**.

## Key Features

- **Royal Plum & Modern Pearl Theme**: Harmonized with the official Bloom Field Public School emblem (`#5B0E42` Royal Plum, `#3B4FC4` Cobalt Indigo, `#F59E0B` Saffron Gold, `#10B981` Mint Emerald).
- **Custom Background-Removed Illustrations & Stickers**: Transparent PNG cutouts stored in `public/illustrations/` with smooth GSAP parallax & float motion.
- **Sticky Navigation Bar & Scroll Progress**: Announcements ticker, Home, **Admissions [OPEN]** (prioritized early), About, Academics, Fee Structure, **Trips**, Notices, **Pay Fees**, and **Admin Panel**.
- **Prominent Admissions Section**: 3-step onboarding flow and live inquiry form synced directly to the Admin Console.
- **Dynamic Fee Structure**: Live-synced from Admin Panel with Monthly / Quarterly / Annual billing toggles, optional transport toggle, tabular column view, and tier highlight cards.
- **Student Online Fee Portal (Razorpay-Ready)**: Admission ID lookup, sample student quick-select, installment picker, optional transport & meal plan add-ons, Razorpay-styled test checkout simulator, instant printable PDF receipts, and receipt history.
- **Tours & Educational Trips Section**: Filterable excursions, heritage tours, science visits, and nature camps with live seat progress and `Reserve Seat` modal synced to the Admin Console.
- **Full Admin Control Panel (`/admin`)**:
  - Clean Admin Sign In with **real profile photo portrait** (no mascot on login)
  - Upload/change/remove custom profile photos (auto-resized to `400×400` JPEG)
  - Super Admin can edit **own name, email, and position**, plus edit **all teachers/staff names, emails, positions, and 9 granular permissions**
  - Fee Structure CRUD, Student & Payment Ledger, Admissions Inquiries Tracker, **Tours & Trips Manager**, Notices & Events CMS, Site & Razorpay Settings, and Audit Logs

## Demo Admin Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** (Full Access) | `admin@bloomacademy.edu.in` | `bloom123` |
| **Accountant** (Fees & Payments) | `accounts@bloomacademy.edu.in` | `accounts123` |
| **Academic Head** (Notices, Admissions & Trips) | `academics@bloomacademy.edu.in` | `editor123` |

## Connecting Live Supabase & Razorpay

1. Copy `.env.example` to `.env` and add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_RAZORPAY_KEY_ID` (public keys ONLY — never put `service_role` or Razorpay `key_secret` in `.env`).
2. Run the SQL migration in `supabase/migrations/20261231000000_init_bloom_school.sql` on your Supabase project.
3. Deploy the Edge Function templates in `supabase/functions/create-razorpay-order` and `supabase/functions/verify-razorpay-payment` with your server-side Razorpay secrets.
4. Set `app_metadata.role = "super_admin"` on your Supabase Auth admin user.
