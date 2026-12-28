# Luberto’s Bakery & Deli — Basic Website Package

**Package price:** $200 upfront + $50/month

**Live website preview:** https://peteroudolph.github.io/Lubertos-basic-package-200-upfront-50-monthly/

## Package overview

The Basic package is the entry-level website option for Luberto’s Bakery & Deli. It is intended to provide a polished, mobile-friendly business website with the essential information customers need to browse the business and plan a visit.

### Package scope

- Custom-branded, responsive website.
- Up to 10 pages, with the final page list agreed before work begins. The current public preview is primarily a single-page site; additional pages must be built and populated as part of the specific customer delivery.
- Business information, contact details, hours, location and directions.
- Menu, bakery, catering and photo-gallery content as supplied and approved by the business.
- Basic on-page SEO foundations.
- Hosting and routine site maintenance under the agreed monthly service.
- Up to 5 GB of website storage only when the selected production hosting provider and plan support that allowance. The GitHub Pages preview is not a 5 GB production hosting plan.
- One administrator account where an admin system is configured.

## Important feature and deployment notes

The public GitHub Pages URL is a **static website preview**. It does not, by itself, provide server-side order processing, a staff order dashboard, or a working SEO editor.

The current preview includes an online-ordering interface, but an interface shown in a static preview should not be treated as a live order-processing service. Any real pickup-order submission, payment processing, staff workflow, email/text alerts, or other backend-dependent feature must be separately configured, connected, and tested before it is advertised as operational.

The Basic package does not automatically include the advanced management, automation, security, API, team, or SEO-editor features described in higher-tier packages.

## Monthly service

The $50 monthly fee is for the ongoing hosting and maintenance arrangement agreed with the business. Specific update limits, turnaround times, third-party service costs, and any work outside the included scope should be documented before the service begins. The monthly fee should not be presented as unlimited redesigns, unlimited revisions, or unlimited new functionality.

## Automated checks

A GitHub Actions workflow runs on pushes to `main` and pull requests. It installs the locked dependencies, validates the menu catalog, and runs the production website build. A green workflow confirms those automated checks passed; it does not verify live order processing, payment handling, business approval, or production hosting configuration.

## Repository and build

This repository contains the website source used for the Basic package and its GitHub Pages preview.

Install dependencies and run the local development server:

```bash
npm ci
npm run dev
```

Create a production build:

```bash
npm run build
```

The GitHub Pages copy is served from the `docs/` folder on the `main` branch. The static preview and any production backend are separate deployment concerns.

## Before launch or handoff

- Confirm all business details, menu items, prices, hours, photos and contact information with Luberto’s.
- Test the website on mobile and desktop.
- Verify every navigation link, phone link, email link and map/directions link.
- Configure and test any backend-dependent features before describing them as live.
- Confirm the monthly service scope and any third-party costs in writing.

---

This README documents the Basic package and the current repository limitations. It does not claim that backend-dependent features are live unless they have been configured and tested.
