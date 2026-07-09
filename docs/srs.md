Perfect. We'll build it like a real software company would.

I don't want to make a "normal SRS." I want to make a document that you can literally give to Cursor/Claude Code/GitHub Copilot and say:

> "Build exactly this."

---

# 📘 Travel Agency CRM & Booking System SRS

**Version:** 1.0

**Tech StackYou are a Senior Full Stack Engineer and Senior UI/UX Designer.**

**This is a production-grade Travel CRM.**

**Always read docs/[SRS.md](http://SRS.md) before writing code.**

**Never violate business rules.**

**Use React + Vite.**

**Use Tailwind CSS.**

**Use Shadcn UI.**

**Use Framer Motion only where it improves UX.**

**Use Lucide icons.**

**Components must be reusable.**

**Follow clean architecture.**

**Business logic belongs in services.**

**Controllers must remain thin.**

**Do not generate placeholder code.**

**Write scalable production-quality code.**

**Think before coding.**

**If requirements are unclear, ask questions first.**

- Frontend: React + Vite + TailwindCSS + Shadcn UI
- Backend: Node.js + Express
- Database: MongoDB
- Authentication: JWT
- Storage: Cloudinary
- Email: Nodemailer
- WhatsApp: WhatsApp Cloud API
- Payment: Razorpay
- PDF: React PDF / Puppeteer

---



# Table of Contents



## PART 1 — Business Overview



### Chapter 1

Project Overview

### Chapter 2

Business Model

### Chapter 3

Business Workflow

### Chapter 4

Actors

- Visitor
- Customer
- Admin
- Sales Executive
- Accountant
- Super Admin

---



# PART 2 — Public Website



### Home



### About



### Packages



### Package Details



### Search



### Contact



### Reviews



### Blog



### FAQ



### Privacy



### Terms



### Refund Policy

---



# PART 3 — CRM



### Dashboard



### Leads



### Customers



### Trips



### Hotels



### Cab Vendors



### Quotes



### Payments



### Referrals



### Notifications



### Reports



### Settings

---



# PART 4 — Backend

MongoDB

REST APIs

Authentication

Roles

Middlewares

Services

Folder Structure

---



# PART 5 — Future Features

Customer Portal

Vendor Portal

Employee App

Mobile App

AI Itinerary Generator

---



# Chapter 1



# Project Overview



## 1.1 Purpose

Develop a professional travel agency management platform that helps a travel company manage enquiries, customers, customized trips, hotel bookings, cab bookings, quotations, payments, referrals, and business operations from one dashboard.

Unlike websites where customers directly book hotels, this platform focuses on **personalized travel planning**. Customers submit an enquiry, the travel team discusses requirements, prepares a customized quote, and confirms the booking after receiving an advance payment.

---



## 1.2 Objectives

The system should enable:

### Customers

- Browse tour packages
- View destinations
- Read itineraries
- Submit enquiries
- Contact via WhatsApp
- Receive quotations
- Pay advance
- Get booking confirmation
- Refer friends

---



### Admin

- Manage packages
- Receive enquiries
- Call customers
- Plan customized itineraries
- Contact hotels
- Contact cab vendors
- Track costs
- Generate quotations
- Manage payments
- Track referrals
- Generate reports

---



## 1.3 Business Philosophy

The platform is **not** an OTA (Online Travel Agency) like MakeMyTrip.

Instead, it is a **Travel CRM**.

Customers never directly book.

The workflow is

```
Browse

↓

Enquiry

↓

Sales Discussion

↓

Customized Planning

↓

Quotation

↓

Advance Payment

↓

Booking Confirmation

```

---



# Chapter 2



# Business Workflow

This chapter defines the complete life cycle of a booking.

---



## Step 1

Visitor opens website.

↓

Searches packages.

↓

Reads itinerary.

↓

Clicks

```
Request Quote

```

or

```
WhatsApp Us

```

---



## Step 2

Enquiry Form

Fields

```
Name

Phone

Email

Destination

Package

Travel Month

Adults

Children

Message

Referral Code

```

Click

```
Submit

```

---

System automatically

Creates

```
Lead

```

Status

```
NEW

```

---



## Step 3

Lead Queue

Admin Dashboard

```
Today's Leads

1 Rahul

NEW

2 Sneha

NEW

3 Amit

NEW

```

Admin always works from top to bottom.

No enquiry is forgotten.

---



## Step 4

Admin opens lead.

Can

```
Call

WhatsApp

Email

```

Write notes.

Example

```
Needs

SUV

3 Star Hotel

Budget

70000

```

Lead Status

```
NEW

↓

CONTACTED

↓

DISCUSSION

↓

PLANNING

```

---



## Step 5

If interested

Admin clicks

```
Convert To Customer

```

Lead becomes

```
Customer

```

---



## Step 6

Admin creates Trip.

Trip Route

```
Mumbai

↓

Agra

↓

Mathura

↓

Vrindavan

↓

Delhi

↓

Mumbai

```

Each destination stores

- Nights
- Hotel
- Hotel Cost
- Hotel Advance
- Hotel Balance
- Notes

---



## Step 7

Admin calls hotel vendors.

Stores

```
Hotel

Phone

Rooms

Advance

Remaining

Status

```

---



## Step 8

Admin calls cab vendor.

Stores

```
Vehicle

Driver

Advance

Remaining

Pickup

Drop

```

---



## Step 9

System calculates

```
Hotel Cost

+

Cab Cost

+

Other Costs

=

Actual Cost

```

Admin adds

```
Profit

```

System generates

```
Final Quote

```

---



## Step 10

Quote sent

via

- WhatsApp
- Email
- PDF

---



## Step 11

Customer Decision

```
Accept

↓

Advance Paid

↓

Trip Confirmed

```

or

```
Rejected

↓

Closed

```

---



## Step 12

Trip Completed

System automatically

Generates

```
Referral Code

```

Customer shares

↓

Friend enquires

↓

Friend books

↓

Original customer receives

Travel Credit

---



# One improvement I'd make to your original idea

Instead of manually creating a customer after the phone call, **keep everything tied to the original lead**. When you click **"Convert to Customer"**, the system should automatically:

- Copy all enquiry details.
- Preserve the lead history and notes.
- Start the trip planning process without losing the enquiry record.

That way you always have a complete audit trail from the first website enquiry to the completed trip, which is extremely useful if you later have multiple sales executives or hundreds of enquiries.

---

Excellent. These two modules define the **customer-facing website**. I'm writing them as an SRS so you can later feed them into an AI IDE.

---



# MODULE 3 — PUBLIC WEBSITE



## 3.1 Overview

The public website is designed to generate high-quality travel enquiries. Visitors can explore tour packages, destination information, itineraries, and contact the travel agency. The website does **not** support instant booking; instead, it encourages users to request a personalized quotation.

---



# Website Pages

```
Home

About Us

Domestic Tours

International Tours (Future)

Religious Tours

Honeymoon Packages

Family Tours

Corporate Tours (Future)

Blogs

Gallery

Reviews

FAQ

Contact Us

Package Details

Search Results

Privacy Policy

Terms & Conditions

Refund Policy

```

---



# Navbar

```
Logo

Home

Packages

Destinations

Blogs

Reviews

About

Contact

Call Now Button

WhatsApp Button

```

Desktop

```
-------------------------------------------------------------
LOGO

Home  Packages  Blogs  Reviews  About  Contact

📞 Call Now

🟢 WhatsApp
-------------------------------------------------------------

```

Mobile

```
☰

Logo

Call Button

WhatsApp Button

```

---



# Floating Buttons

Visible on every page.

```
WhatsApp

Call

Scroll To Top

```

---



# WhatsApp Behaviour

Click

↓

Open

```
Hello,

I am interested in planning a trip.

Name :

Destination :

Travel Month :

People :

Please contact me.

```

If opened from package page

```
Hello,

I am interested in

Char Dham Package.

Please contact me.

```

---



# Home Page

Sections

```
Navbar

Hero Banner

Search

Popular Destinations

Featured Packages

Why Choose Us

Travel Process

Testimonials

Blogs

FAQ

Footer

```

---



# Hero Section

Large slider.

Contains

```
Background Image

Heading

Sub Heading

Search Button

Contact Button

```

Example

```
Explore India With Customized Travel Plans

Personalized Tours

Hotels

Cab

Family Packages

[View Packages]

[Contact Us]

```

---



# Search Box

Fields

```
Destination

Month

Duration

Category

```

Button

```
Search

```

Redirect

↓

Package Listing

---



# Popular Destinations

Cards

```
Goa

Kerala

Kashmir

Leh

Rajasthan

Char Dham

Andaman

Kanyakumari

```

Each card

```
Image

Destination Name

No of Packages

```

---



# Featured Packages

Card

```
Image

Package Name

Route

Duration

Highlights

Price On Request

View Details

```

---



# Why Choose Us

Icons

```
Customized Planning

Verified Hotels

Experienced Drivers

24x7 Support

Affordable Pricing

Trusted Agency

```

---



# Travel Process

```
Browse

↓

Submit Enquiry

↓

Call With Expert

↓

Receive Quote

↓

Pay Advance

↓

Enjoy Trip

```

---



# Testimonials

Card

```
Photo

Customer Name

Rating

Review

```

---



# Blogs

```
Top Places

Travel Tips

Pilgrimage Guides

Seasonal Guides

```

---



# Footer

```
Company

Quick Links

Contact

Email

Phone

Address

Social Media

WhatsApp

Copyright

```

---



# Package Listing

Filters

```
Destination

Category

Duration

Travel Month

Search

```

Card

```
Cover Image

Package Name

Route

Days

Nights

Starting City

Meal

Hotel Category

Transfer Included

View Details

```

---



# Package Detail Page

Sections

```
Gallery

Overview

Route

Day-wise Itinerary

Inclusions

Exclusions

Policies

FAQ

Reviews

Enquiry Form

```

---



# Route Section

Example

```
Mumbai

↓

Agra (2N)

↓

Mathura (1N)

↓

Vrindavan (1N)

↓

Delhi (2N)

↓

Mumbai

```

---



# Itinerary

Accordion

```
Day 1

Arrival

Hotel Check-in

Rest

Temple Visit

-------------------

Day 2

Agra Sightseeing

-------------------

Day 3

Travel To Mathura

```

---



# Enquiry Form

```
Name

Phone

Email

Travel Month

Adults

Children

Message

Referral Code

Submit

```

Validation

```
Phone Required

Name Required

Adults >0

```

---



# Contact Page

Contains

```
Office Address

Google Map

Phone

Email

WhatsApp

General Enquiry Form

```

---



# Reviews Page

List

```
Photo

Rating

Review

Trip

Date

```

---



# About Page

Sections

```
Company Story

Mission

Vision

Our Team

Achievements

```

---



# Gallery

Images

Grouped By

```
Destination

Trip

Category

```

---



# Blogs

Categories

```
Travel

Pilgrimage

Tips

News

```

---



# Search Result Page

Displays

```
Total Results

Applied Filters

Packages

```

---



# 404 Page

```
Page Not Found

Go Home

```

---



# MODULE 4 — ADMIN CRM

---



# Overview

This module is the operational heart of the platform. Every enquiry, customer, trip, payment, hotel booking, and cab booking is managed from here.

---



# Authentication

Roles

```
Super Admin

Admin

Sales Executive

Accountant

```

JWT Authentication

Password Hashing

Role Based Access

---



# Dashboard

Cards

```
Today's Leads

Pending Leads

Quote Pending

Advance Pending

Upcoming Trips

Completed Trips

Revenue

Monthly Profit

```

---

Charts

```
Monthly Leads

Monthly Bookings

Revenue

Popular Destinations

Lead Conversion

```

---



# Sidebar

```
Dashboard

Lead Queue

Leads

Customers

Trips

Packages

Hotels

Cab Vendors

Quotes

Payments

Referrals

Blogs

Reviews

Reports

Settings

Logout

```

---



# Lead Queue (Highest Priority)

Every new enquiry enters the queue.

Columns

```
Lead ID

Created Time

Customer

Phone

Destination

Package

Status

Assigned To

Actions

```

Priority Order

1. New
2. Follow-up Due
3. Discussion
4. Planning
5. Quote Pending

Status Flow

```
NEW

↓

CONTACTED

↓

FOLLOW UP

↓

DISCUSSION

↓

PLANNING

↓

QUOTE SENT

↓

WAITING ADVANCE

↓

CONVERTED

↓

CLOSED

```

Actions

```
Open

Call

WhatsApp

Email

Add Note

Change Status

Convert to Customer

Close

```

---



# Lead Details

Sections

### Basic Information

```
Name

Phone

Email

Package

Destination

Travel Month

Adults

Children

Referral Code

```

---



### Communication Timeline

```
29 Jun - Lead Created

29 Jun - WhatsApp Sent

30 Jun - Called

30 Jun - Customer Requested 3-Star Hotel

1 Jul - Follow-up Scheduled

```

---



### Notes

Free-form notes with timestamps.

---



### Follow-up

```
Next Call Date

Reminder

Priority

```

---



# Customer Module

After clicking **Convert to Customer**, the system automatically copies all lead information.

Customer Fields

```
Customer ID

Name

Phone

WhatsApp

Email

Address

City

State

Country

GST (Optional)

PAN (Optional)

Passport (Future)

Emergency Contact

```

Each customer can have multiple trips.

---



# Customer Profile

Tabs

```
Overview

Trips

Payments

Referrals

Timeline

Documents

Notes

```

---



# Trip Module

Every trip belongs to one customer.

Trip Status

```
Planning

Quote Sent

Advance Received

Confirmed

Traveling

Completed

Cancelled

```

Trip Overview

```
Trip Name

Travel Dates

Route

Adults

Children

Hotel Category

Vehicle

Budget

Sales Executive

```

---



# Route Builder

Dynamic route editor.

Example

```
Mumbai

↓

Agra (2N)

↓

Mathura (1N)

↓

Vrindavan (1N)

↓

Delhi (2N)

↓

Mumbai

```

Each stop contains

```
Destination

Arrival Date

Departure Date

Nights

Hotel

Room Count

Cab Details

Notes

```

Admin can

- Add destination
- Remove destination
- Reorder destinations using drag-and-drop
- Duplicate a stop

---



# Notifications

Dashboard alerts

```
🔴 New Lead

🟡 Follow-up Due

🟢 Advance Received

🔵 Trip Starts Tomorrow

🟠 Hotel Payment Pending

🟣 Cab Payment Pending

```

---



## Business Rules

1. Every enquiry creates a **Lead**, never a Customer.
2. A Lead can only become a Customer through **Convert to Customer**.
3. Every Customer can have multiple Trips.
4. Every Trip contains one or more Route Stops.
5. Every Route Stop can have a Hotel Booking and a Cab Assignment.
6. Every change (status, note, payment, quote) is recorded in the timeline for audit purposes.
7. Closed or rejected leads are never deleted—they remain searchable for future follow-ups and reporting.

---

These two modules establish the complete user-facing website and the CRM workflow. The next modules should focus on the operational side of the business:

- **Module 5:** Package Management & Itinerary Builder
- **Module 6:** Hotel Vendors, Cab Vendors, and Vendor Cost Management
- **Module 7:** Quote Generation, Payments, Referral System, Reports, MongoDB schema, and REST APIs

Those modules will define the core business logic that powers your travel agency.  

Excellent. These modules are the **core of your business**. This is where your travel agency differs from normal travel websites.

---



# MODULE 5 — PACKAGE MANAGEMENT & ITINERARY BUILDER

---



# 5.1 Overview

This module enables administrators to create, manage, publish, and reuse tour packages. These packages serve as templates and can later be customized for individual customers.

Packages are **not fixed bookings**. They are marketing templates that generate enquiries.

---



# Package Lifecycle

```text
Draft
      │
      ▼
Published
      │
      ▼
Customer Enquiry
      │
      ▼
Customized Trip
      │
      ▼
Archived

```

---



# Package List

Columns

```
Package Image

Package Name

Category

Destination

Duration

Status

Created By

Created Date

Actions

```

Actions

```
View

Edit

Duplicate

Archive

Delete

```

---



# Package Creation Wizard

Instead of one huge form.

```
Step 1

Basic Information

↓

Step 2

Route Builder

↓

Step 3

Day-wise Itinerary

↓

Step 4

Inclusions

↓

Step 5

Exclusions

↓

Step 6

Policies

↓

Step 7

Gallery

↓

Publish

```

---



# Step 1

Basic Information

```
Package Name

Slug

Category

Cover Image

Short Description

Overview

Tags

Destination Type

Domestic

International

Religious

Family

Honeymoon

```

---



# Step 2

Route Builder

Instead of typing

```
Agra Mathura Vrindavan

```

Admin clicks

```
+ Add Destination

```

Example

```
Mumbai

↓

Agra

2 Nights

↓

Mathura

1 Night

↓

Vrindavan

1 Night

↓

Delhi

2 Nights

↓

Mumbai

```

Each destination

```
Destination Name

Arrival

Departure

Nights

Notes

```

Admin can

```
Drag

Drop

Delete

Duplicate

```

---



# Step 3

Day-wise Itinerary

Every destination contains days.

Example

Agra

```
Day 1

Arrival

Hotel Check-in

Evening Market

```

```
Day 2

Taj Mahal

Fort

Shopping

```

Mathura

```
Day 3

Temple Visit

Transfer

```

---



# Step 4

Inclusions

Checkboxes

```
Hotel

Breakfast

Dinner

Transfers

Driver Allowance

Parking

Toll

Sightseeing

Guide

```

---



# Step 5

Exclusions

```
Flights

Lunch

Personal Expenses

Entry Tickets

GST

Travel Insurance

```

---



# Step 6

Policies

```
Booking Policy

Cancellation Policy

Refund Policy

Terms

Important Notes

```

---



# Step 7

Gallery

Upload

```
Cover

Gallery Images

Banner

```

---



# Package Status

```
Draft

Published

Archived

```

---



# Clone Package

Example

```
Char Dham 2026

↓

Duplicate

↓

Char Dham 2027

```

---



# Search

```
Destination

Category

Status

Duration

```

---



# PACKAGE DATABASE

```
Package

↓

Route

↓

Destination

↓

Day

↓

Gallery

↓

FAQ

```

---



# MODULE 6 — HOTEL & CAB VENDOR MANAGEMENT

---



# Purpose

Instead of searching WhatsApp every time,

store every hotel and vendor.

---



# Hotel Module

Hotel List

```
Hotel Name

City

Category

Phone

WhatsApp

Email

Rating

Status

```

---



# Hotel Details

```
Hotel Name

Address

Contact Person

Phone

WhatsApp

Email

Google Map

Category

Rooms

Check-in Time

Check-out Time

Notes

```

---



# Hotel Categories

```
Budget

2 Star

3 Star

4 Star

5 Star

Resort

Villa

```

---



# Hotel Pricing

Different seasons

```
Normal

Weekend

Festival

Peak Season

```

---



# Hotel Booking

Whenever trip created

↓

Assign Hotel

```
Trip

↓

Destination

↓

Hotel

↓

Rooms

↓

Adults

↓

Children

↓

Advance

↓

Remaining

↓

Payment Status

```

---



# Hotel Booking Status

```
Pending

Called

Availability Confirmed

Booked

Checked In

Completed

Cancelled

```

---



# Cab Vendor Module

Store every vendor.

```
Vendor Name

Phone

WhatsApp

Email

Address

GST

UPI

Bank Details

```

---



# Vehicle Types

```
Sedan

Ertiga

Innova

Crysta

Tempo Traveller

Mini Bus

Luxury Coach

```

---



# Vendor Vehicles

One vendor

↓

Multiple Vehicles

```
Vehicle Number

Type

Seats

Driver

Phone

```

---



# Cab Booking

```
Trip

Vehicle

Pickup

Drop

Advance

Remaining

Driver

Notes

```

---



# Cab Status

```
Pending

Confirmed

Driver Assigned

Completed

Cancelled

```

---



# Vendor Payment Tracker

Hotel

```
Hotel Cost

₹32000

Advance

₹5000

Remaining

₹27000

```

Cab

```
Vendor Cost

₹18000

Advance

₹3000

Remaining

₹15000

```

---

Dashboard

```
Today's Hotel Payments

Today's Cab Payments

Pending Vendor Payments

Upcoming Payments

```

---



# Vendor History

Every vendor

↓

Previous bookings

↓

Payment history

↓

Ratings

↓

Notes

---



# MODULE 7 — QUOTE, PAYMENT, REFERRAL & REPORTS

---



# Quote Generator

Purpose

No manual calculations.

---



# Cost Calculator

Admin enters

```
Hotel

28000

Cab

18000

Parking

2000

Toll

1500

Driver

3000

Food

6000

Misc

1000

```

---

System

```
Actual Cost

59500

```

---

Profit

Admin

```
Fixed

5000

```

OR

```
10%

```

---

System

```
Actual Cost

59500

+

Profit

7000

=

66500

```

---

Discount

Optional

```
2000

```

↓

Final

```
64500

```

---

GST

Optional

```
Add GST

No GST

```

---

Quote Summary

```
Customer

Trip

Duration

Route

Hotels

Vehicle

Meals

Inclusions

Exclusions

Total

Advance Required

```

---

Generate

```
PDF

Email

WhatsApp

```

---



# Payment Module

Customer

```
Total

₹65000

Advance

₹20000

Remaining

₹45000

```

---

Payment Methods

```
UPI

Bank

Cash

Razorpay

```

---

Customer Payment Status

```
Pending

Partially Paid

Paid

```

---

Vendor Payment Status

Separate

Hotel

```
Pending

Advance Paid

Paid

```

Cab

```
Pending

Advance Paid

Paid

```

---



# Invoice

Generate

```
Quotation

Advance Receipt

Final Invoice

Payment Receipt

```

PDF

---



# Referral Module

Generate

```
TRV8KJ21

```

Automatically after booking confirmation.

---

Referral Flow

```
Customer A

↓

Gets Referral Code

↓

Shares

↓

Friend B

↓

Uses Code

↓

Lead Created

↓

Books Trip

↓

Reward Generated

```

---

Rewards

```
₹1000

₹2000

5%

Custom

```

---

Reward Validity

```
30 Days

60 Days

90 Days

```

---

Referral Dashboard

```
Code

Owner

Friend

Status

Reward

Expiry

```

---



# Reports Module

Sales

```
Daily

Weekly

Monthly

Yearly

```

---

Lead Reports

```
Total Leads

Converted

Cancelled

Pending

Conversion %

```

---

Trip Reports

```
Destination Wise

Season Wise

Category Wise

```

---

Vendor Reports

```
Hotel Expenses

Cab Expenses

Vendor Payments

```

---

Profit Reports

```
Revenue

Actual Cost

Profit

Net Profit

```

---

Referral Reports

```
Codes Generated

Codes Used

Rewards Given

```

---



# Dashboard Analytics

```
Monthly Revenue

Monthly Profit

Lead Conversion Rate

Top Selling Package

Top Destination

Best Hotel Vendor

Best Cab Vendor

Repeat Customers

```

---



# Notifications

Admin receives alerts for:

```
New Lead

Follow-up Due

Quote Pending

Advance Received

Trip Starting Tomorrow

Hotel Payment Due

Cab Payment Due

Referral Redeemed

Customer Birthday (Future)

Package Expiring (Future)

```

---



# Business Rules (Critical)



## Package Rules

- Packages are templates only; they never represent confirmed bookings.
- A package can be duplicated to create seasonal variants.



## Lead Rules

- Every website enquiry creates a Lead.
- Leads are never deleted; they are archived when closed.



## Customer Rules

- Customers are created only by converting a Lead.
- One customer can have multiple trips over time.



## Trip Rules

- Every trip must have at least one destination stop.
- Every stop can have its own hotel and cab assignment.
- Vendor costs are tracked separately from customer charges.



## Financial Rules

- Customer payments and vendor payments are independent.
- Profit is calculated as: **Customer Total − Total Vendor Cost**.
- Every payment creates a transaction record and updates the outstanding balance.



## Referral Rules

- Referral rewards are granted only after the referred customer's trip is confirmed (or completed, depending on your business policy).
- Referral codes are unique and expire based on the configured validity period.

---



## My final recommendation for the SRS

Your platform should be treated as **two integrated systems**:

1. **Marketing Website** — attracts visitors, showcases packages, collects enquiries, and starts conversations through forms or WhatsApp.
2. **Travel Operations CRM** — manages the entire lifecycle from enquiry to completed trip, including planning, vendors, quotations, payments, and referrals.

This separation keeps the public website simple while making the CRM powerful enough to handle your daily operations as your travel business grows.    
  
  
  
MODULE 3 – PACKAGE MANAGEMENT

## 3.1 Purpose

The Package Management module allows the Admin to create, manage, publish, and reuse travel package templates displayed on the public website.

Packages are marketing templates only. They are not actual bookings.

When a customer submits an enquiry, the package serves as the starting point for creating a customized trip.

---

# 3.2 Package Lifecycle

Draft

↓

Published

↓

Customer Enquiry

↓

Used For Trip Planning

↓

Archived

Packages are never directly booked.

---

# 3.3 Package Categories

The system should support categories.

Examples

- Religious Tours
- Family Tours
- Honeymoon Tours
- Adventure Tours
- Hill Stations
- Beach Holidays
- Wildlife Tours
- Custom Tours

Developer should be able to add more categories later.

---

# 3.4 Package List

Columns

- Cover Image
- Package Name
- Category
- Route
- Duration
- Status
- Created Date
- Last Updated

Actions

- View
- Edit
- Duplicate
- Archive
- Delete

Search

- Package Name
- Destination
- Category
- Status

Filters

- Category
- Duration
- Destination
- Published
- Draft

---

# 3.5 Create Package Wizard

Instead of one long form, package creation uses a wizard.

Step 1

Basic Information

↓

Step 2

Route Builder

↓

Step 3

Day-wise Itinerary

↓

Step 4

Inclusions

↓

Step 5

Exclusions

↓

Step 6

Policies

↓

Step 7

Gallery

↓

Publish

---

# 3.6 Basic Information

Fields

Package Name

Package Slug

Short Description

Overview

Category

Duration

Starting Location

Ending Location

Package Highlights

Cover Image

Status

Draft / Published

---

# 3.7 Route Builder

A package may include multiple destinations.

Example

Mumbai

↓

Agra (2 Nights)

↓

Mathura (1 Night)

↓

Vrindavan (1 Night)

↓

Delhi (2 Nights)

↓

Mumbai

Each stop stores

- Destination
- Nights
- Arrival Sequence
- Notes

Admin can

- Add Destination
- Delete Destination
- Duplicate Destination
- Drag & Drop Reorder

---

# 3.8 Day-wise Itinerary

Each destination contains one or more days.

Example

Day 1

Arrival

Hotel Check-in

Evening Market

Day 2

Sightseeing

Temple Visit

Shopping

The itinerary shown on the website is informational only.

The final itinerary for the customer may differ.

---

# 3.9 Inclusions

Selectable items

- Hotel
- Breakfast
- Dinner
- Transfers
- Driver Allowance
- Toll
- Parking
- Sightseeing
- Pickup
- Drop

Developer should allow future additions.

---

# 3.10 Exclusions

Examples

- Flights
- Train Tickets
- Lunch
- Personal Expenses
- Monument Entry Fees
- Travel Insurance
- GST

---

# 3.11 Policies

Store

Booking Policy

Cancellation Policy

Refund Policy

Terms & Conditions

Important Notes

---

# 3.12 Gallery

Package supports

- Cover Image
- Banner Image
- Multiple Gallery Images

Images stored in Cloudinary.

---

# 3.13 Website Display

Package Card

Contains

Cover Image

Package Name

Route

Duration

Highlights

Price On Request

View Details

Request Quote

---

# 3.14 Business Rules

1. Packages are templates only.
2. Packages never store customer information.
3. Packages can be duplicated.
4. Archived packages are hidden from the website.
5. Deleting a package must not affect existing trips.

======================================================================

# MODULE 4 – TRIP MANAGEMENT

## 4.1 Purpose

Trip Management is the core module of the Travel CRM.

Every confirmed customer journey is managed as a Trip.

All operational activities are linked to the Trip.

The Trip is the central business entity.

---

# 4.2 Trip Lifecycle

Planning

↓

Vendor Selection

↓

Quote Generated

↓

Waiting Advance

↓

Confirmed

↓

Hotels Confirmed

↓

Cab Confirmed

↓

Travel Started

↓

Travel Completed

↓

Archived

---

# 4.3 Create Trip

Trips are created only after a Lead is converted into a Customer.

The Admin may

- Create a trip from a package template
- Create a completely custom trip

---

# 4.4 Trip Overview

Trip Information

- Trip ID
- Customer
- Travel Dates
- Adults
- Children
- Package Reference (Optional)
- Current Status
- Assigned Admin
- Internal Notes

---

# 4.5 Route Planner

The route is built destination by destination.

Example

Mumbai

↓

Agra

↓

Mathura

↓

Vrindavan

↓

Delhi

↓

Mumbai

Each destination stores

- Destination Name
- Arrival Date
- Departure Date
- Number of Nights
- Notes

Admin may

- Add Destination
- Remove Destination
- Reorder Route
- Duplicate Stop

---

# 4.6 Destination Details

Every destination has its own information.

- Hotel Assignment
- Room Count
- Cab Details
- Local Notes
- Customer Requests

Example

Agra

Hotel

Hotel Taj Residency

Rooms

2

Special Request

Early Check-In

---

# 4.7 Trip Tabs

Each Trip page contains tabs.

Overview

Route

Hotels

Cab

Vendor Costs

Customer Payments

Documents

Communication

Timeline

Internal Notes

This is the primary working screen for the Admin.

---

# 4.8 Trip Status

Planning

Vendor Discussion

Quote Ready

Waiting Payment

Confirmed

Travel Started

Travel Completed

Cancelled

Archived

---

# 4.9 Internal Notes

Examples

- Customer prefers Jain food.
- Driver should speak Hindi.
- Family with senior citizens.
- Avoid stairs.
- VIP customer.

Notes are visible only inside the CRM.

---

# 4.10 Activity Timeline

Every action creates an automatic timeline entry.

Examples

Lead Converted

Trip Created

Hotel Assigned

Cab Assigned

Quote Generated

Advance Received

Booking Confirmed

Final Itinerary Sent

Trip Completed

Timeline entries cannot be edited manually.

---

# 4.11 Trip Dashboard

The Trip page should display a quick summary.

Trip Progress

Route

Vendor Status

Customer Payment

Vendor Payment

Documents Sent

Upcoming Actions

---

# 4.12 Business Rules

1. Every Trip belongs to exactly one Customer.
2. One Customer can have multiple Trips.
3. Every Trip must contain at least one destination.
4. Every destination may have one Hotel Booking.
5. Every destination may have one Cab Assignment.
6. Hotels and Cab Vendors are referenced; they are not duplicated.
7. Every customer payment belongs to a specific Trip.
8. Every vendor payment belongs to a specific Trip.
9. Every document belongs to a specific Trip.
10. Every communication belongs to a specific Trip.
11. Deleting a Trip is not allowed; it should be archived instead.  
  
  
MODULE 5 – HOTEL MANAGEMENT & CAB VENDOR MANAGEMENT
  ## 5.1 Purpose
  This module manages all hotels, cab vendors, vehicles, and vendor bookings used in customer trips.
  Instead of searching WhatsApp or phone contacts every time, the CRM maintains a centralized vendor database.
  Hotels and Cab Vendors are reusable resources that can be assigned to multiple trips.
  ---
  # 5.2 Hotel Management
  The Hotel module stores all accommodation partners.
  ---
  ## Hotel Information
  Each hotel stores:
  - Hotel ID
  - Hotel Name
  - Category
  - City
  - State
  - Address
  - Google Maps Link
  - Contact Person
  - Phone Number
  - WhatsApp Number
  - Email
  - Website (Optional)
  - GST Number (Optional)
  - Check-In Time
  - Check-Out Time
  - Notes
  - Status (Active / Inactive)
  ---
  ## Hotel Categories
  - Budget
  - 2 Star
  - 3 Star
  - 4 Star
  - 5 Star
  - Resort
  - Villa
  - Homestay
  ---
  ## Hotel Pricing
  The system should allow multiple pricing records.
  Example
  - Standard Season
  - Weekend
  - Festival Season
  - Peak Season
  Each pricing record stores
  - Room Type
  - Price Per Night
  - Extra Bed Charges
  - Meal Plan
  ---
  ## Hotel List
  Columns
  - Hotel Name
  - City
  - Category
  - Contact Person
  - Phone
  - Status
  Actions
  - View
  - Edit
  - Disable
  - Delete (Only if never used)
  Filters
  - City
  - Category
  - Status
  Search
  - Hotel Name
  - Phone
  - Contact Person
  ---
  ## Hotel Assignment
  While planning a trip, the Admin selects a hotel.
  Each assignment stores:
  - Trip
  - Destination
  - Hotel
  - Room Type
  - Number of Rooms
  - Adults
  - Children
  - Check-In Date
  - Check-Out Date
  - Vendor Cost
  - Advance Paid
  - Remaining Amount
  - Booking Status
  - Booking Reference
  - Internal Notes
  ---
  ## Hotel Booking Status
  - Pending
  - Contacted
  - Availability Confirmed
  - Booked
  - Checked-In
  - Completed
  - Cancelled
  ---
  ## Hotel History
  Every hotel should display
  - Previous Trips
  - Total Bookings
  - Total Business Generated
  - Outstanding Payments
  - Internal Notes
  =====================================================================
  # 5.3 Cab Vendor Management
  The Cab Vendor module stores transportation providers.
  ---
  ## Vendor Information
  Each vendor stores:
  - Vendor ID
  - Vendor Name
  - Contact Person
  - Phone
  - WhatsApp
  - Email
  - Address
  - GST Number (Optional)
  - UPI ID
  - Bank Details
  - Notes
  - Status
  ---
  ## Vehicles
  One Vendor may own multiple vehicles.
  Each vehicle stores
  - Vehicle Number
  - Vehicle Type
  - Seating Capacity
  - AC / Non AC
  - Driver Name
  - Driver Phone
  - Vehicle Status
  Vehicle Types
  - Sedan
  - Ertiga
  - Innova
  - Innova Crysta
  - Tempo Traveller
  - Mini Bus
  - Luxury Coach
  ---
  ## Cab Assignment
  Each Trip may have one or more vehicles.
  Stores
  - Trip
  - Vendor
  - Vehicle
  - Driver
  - Pickup Location
  - Drop Location
  - Start Date
  - End Date
  - Vendor Cost
  - Advance Paid
  - Remaining Amount
  - Booking Status
  - Notes
  ---
  ## Cab Status
  - Pending
  - Contacted
  - Confirmed
  - Driver Assigned
  - Journey Started
  - Completed
  - Cancelled
  ---
  ## Vendor History
  Display
  - Previous Trips
  - Total Revenue
  - Pending Payments
  - Vehicle Usage
  - Internal Notes
  ---
  ## Business Rules
  1. Hotels are reusable resources.
  2. Cab Vendors are reusable resources.
  3. One Hotel may be assigned to multiple Trips.
  4. One Vendor may own multiple Vehicles.
  5. Vendor costs are independent of customer charges.
  6. Vendor records should never be duplicated.
  =====================================================================
  # MODULE 6 – PAYMENT MANAGEMENT & COST MANAGEMENT
  ## 6.1 Purpose
  This module tracks customer payments, vendor payments, trip costs, business profit, and payment history.
  The system does NOT process online payments.
  Payments are verified manually by the Admin.
  ---
  # 6.2 Payment Workflow
  Customer accepts quotation
  ↓
  Admin sends QR Code / Bank Details
  ↓
  Customer pays using
  - UPI
  - Bank Transfer
  - Cash
  - Cheque
  ↓
  Admin verifies payment
  ↓
  Payment Entry created
  ↓
  Receipt generated
  ↓
  Trip updated
  ---
  # 6.3 Customer Payment
  Every payment is stored as an individual record.
  Fields
  - Payment ID
  - Trip
  - Customer
  - Amount
  - Payment Date
  - Payment Mode
  - Reference Number
  - Verified By
  - Remarks
  Payment Modes
  - UPI
  - Bank Transfer
  - Cash
  - Cheque
  ---
  ## Multiple Payments
  A trip may have unlimited payment entries.
  Example
  Payment 1
  ₹20,000
  UPI
  Verified
  ---
  Payment 2
  ₹15,000
  Cash
  Verified
  ---
  Payment 3
  ₹30,000
  Pending
  The CRM automatically calculates
  - Total Paid
  - Remaining Balance
  ---
  ## Customer Payment Status
  - Pending
  - Advance Received
  - Partially Paid
  - Fully Paid
  - Refunded
  ---
  # 6.4 Vendor Payments
  Hotels and Cab Vendors have separate payment records.
  Each Vendor Payment stores
  - Vendor
  - Trip
  - Amount
  - Advance
  - Remaining
  - Payment Date
  - Payment Mode
  - Remarks
  Vendor Payment Status
  - Pending
  - Advance Paid
  - Fully Paid
  ---
  # 6.5 Trip Cost Calculator
  Admin enters
  Hotel Cost
  Cab Cost
  Parking
  Toll
  Driver Charges
  Miscellaneous Expenses
  Food (Optional)
  The system calculates
  Total Vendor Cost
  ---
  ## Profit
  Admin chooses
  Fixed Profit
  OR
  Percentage Profit
  System calculates
  Final Selling Price
  Example
  Vendor Cost
  ₹55,000
  Profit
  ₹7,000
  Final Price
  ₹62,000
  ---
  ## Discount
  Admin may apply
  - Fixed Discount
  - Percentage Discount
  The CRM recalculates the final amount automatically.
  ---
  # 6.6 Payment Verification Queue
  When a customer informs the agency that payment has been made, the trip appears in a verification queue.
  Each entry displays
  - Customer Name
  - Trip
  - Amount
  - Payment Mode
  - Screenshot Uploaded (Optional)
  - Verification Status
  Actions
  - Mark Received
  - Reject
  - Request Clarification
  ---
  # 6.7 Payment Summary
  Each Trip displays
  Trip Cost
  Total Received
  Remaining Balance
  Hotel Payments
  Cab Payments
  Profit
  Pending Vendor Payments
  ---
  # 6.8 Business Rules
  1. The system never accepts online payments directly.
  2. Every payment must be verified manually.
  3. Every payment belongs to a Trip.
  4. Customer payments and vendor payments are stored separately.
  5. Every payment creates an immutable payment history record.
  6. Profit is calculated from vendor costs, not estimated prices.
  7. Payment records cannot be deleted; incorrect entries should be reversed with an adjustment entry.
  8. The payment QR code is managed in Developer Settings and is reused across all quotations and payment requests.  
    
    
  MODULE 7 – DOCUMENT GENERATOR & COMMUNICATION CENTER
    ## 7.1 Purpose
    This module generates all customer-facing documents and centralizes every communication between the travel agency and the customer.
    Customers do not log into the system.
    Instead, every document is generated by the CRM and shared through:
    - WhatsApp
    - Email
    - Printed Copy (Optional)
    Every sent document is recorded in the system.
    ---
    # 7.2 Supported Documents
    The CRM shall support the following document types.
    - Quotation
    - Advance Payment Receipt
    - Booking Confirmation
    - Final Itinerary
    - Payment Statement
    - Final Invoice
    - Trip Completion Certificate (Optional)
    - Referral Letter
    Developer can add more templates in future.
    ---
    # 7.3 Quotation
    Generated after trip planning is completed.
    Contains
    - Company Logo
    - Company Details
    - Quotation Number
    - Customer Name
    - Trip Name
    - Travel Dates
    - Route Summary
    - Hotel Category
    - Vehicle Type
    - Inclusions
    - Exclusions
    - Total Cost
    - Discount
    - Advance Required
    - Terms & Conditions
    - QR Code
    - Valid Until
    Buttons
    - Preview
    - Generate PDF
    - Download
    - Send WhatsApp
    - Send Email
    ---
    # 7.4 Advance Receipt
    Generated after Admin verifies payment.
    Contains
    - Receipt Number
    - Customer Name
    - Trip
    - Amount Received
    - Payment Mode
    - Payment Date
    - Reference Number
    - Received By
    - Remaining Balance
    Buttons
    - Generate
    - Download
    - Send WhatsApp
    - Send Email
    ---
    # 7.5 Booking Confirmation
    Generated after required advance payment is received.
    Contains
    - Booking ID
    - Customer Details
    - Travel Dates
    - Route
    - Hotel Category
    - Vehicle
    - Booking Status
    - Important Instructions
    - Emergency Contact
    ---
    # 7.6 Final Itinerary
    Usually sent 1–2 days before travel.
    Contains
    - Trip Summary
    - Day-wise Itinerary
    - Hotel Details
    - Hotel Contact Numbers
    - Driver Name
    - Driver Phone
    - Pickup Time
    - Pickup Location
    - Emergency Contact
    - Important Guidelines
    ---
    # 7.7 Payment Statement
    Admin can generate anytime.
    Contains
    - Total Trip Cost
    - Payment History
    - Vendor Charges (Optional - Hidden by Default)
    - Total Paid
    - Remaining Balance
    Example
    Trip Cost
    ₹65,000
    Payment 1
    ₹20,000
    Payment 2
    ₹15,000
    Balance
    ₹30,000
    ---
    # 7.8 Final Invoice
    Generated after full payment.
    Contains
    - Invoice Number
    - Customer
    - Trip
    - Total Amount
    - Total Paid
    - Balance
    - GST (Optional)
    - Company Details
    ---
    # 7.9 Document Versioning
    Every generated document creates a new version.
    Example
    Quotation
    Version 1
    ↓
    Customer changes hotel
    ↓
    Quotation
    Version 2
    ↓
    Customer changes destination
    ↓
    Quotation
    Version 3
    Previous versions remain available.
    ---
    # 7.10 Document History
    Every document stores
    - Generated Date
    - Generated By
    - Sent Date
    - Sent By
    - Delivery Method
    - Version
    ---
    # 7.11 Communication Center
    Every Lead, Customer and Trip contains a Communication tab.
    Communication options
    - Call Customer
    - Open WhatsApp
    - Send Email
    - Send Quotation
    - Send Advance Receipt
    - Send Booking Confirmation
    - Send Final Itinerary
    - Send Payment Statement
    - Send Invoice
    - Send Referral
    ---
    # 7.12 WhatsApp Templates
    The CRM automatically prepares messages.
    Lead
    Hello {{CustomerName}},
    Thank you for contacting **{{CompanyName}}**.
    Our travel expert will contact you shortly.
    ---
    Quotation
    Hello {{CustomerName}},
    Please find your customized quotation attached.
    If you have any questions, feel free to contact us.
    ---
    Advance Reminder
    Hello {{CustomerName}},
    To confirm your booking, kindly complete the advance payment using the attached QR code.
    Thank you.
    ---
    Booking Confirmation
    Congratulations!
    Your booking has been confirmed.
    Booking ID:  
    {{BookingID}}
    Please find the confirmation attached.
    ---
    Final Itinerary
    Hello {{CustomerName}},
    Your journey starts soon.
    Please find your final itinerary attached.
    Driver details and hotel contacts are included.
    Have a wonderful trip.
    ---
    Referral
    Thank you for travelling with us.
    Your referral code is
    {{ReferralCode}}
    Share it with your friends to earn discounts.
    ---
    # 7.13 Email Templates
    The same templates should be available for email.
    Admin can edit the subject before sending.
    Attachments
    - PDF
    - Images (Optional)
    ---
    # 7.14 Communication History
    Every communication is logged.
    Stores
    - Date
    - Time
    - Type
    - Document
    - Sent By
    - Remarks
    Example
    29 Jun
    Quotation Sent
    WhatsApp
    ---
    30 Jun
    Receipt Sent
    Email
    ---
    9 Aug
    Final Itinerary Sent
    WhatsApp
    ---
    # 7.15 Business Rules
    1. Customers never download documents from a portal.
    2. Documents are generated only by Admin.
    3. Every generated document creates a version.
    4. Every communication is logged automatically.
    5. WhatsApp is the primary communication channel.
    6. Email is secondary.
    7. Documents cannot be permanently deleted.
    ======================================================================
    # MODULE 8 – REPORTS, REFERRALS & SETTINGS
    ## 8.1 Purpose
    This module provides business insights, referral tracking, company settings and system configuration.
    ---
    # 8.2 Dashboard Reports
    Dashboard cards
    - New Leads
    - Active Trips
    - Trips This Month
    - Completed Trips
    - Pending Customer Payments
    - Pending Vendor Payments
    - Monthly Revenue
    - Monthly Profit
    ---
    # 8.3 Lead Reports
    Displays
    - Total Leads
    - Converted Leads
    - Closed Leads
    - Pending Leads
    - Conversion Rate
    Filters
    - Date
    - Destination
    - Package
    - Travel Month
    ---
    # 8.4 Trip Reports
    Reports
    - Upcoming Trips
    - Ongoing Trips
    - Completed Trips
    - Cancelled Trips
    Filters
    - Date
    - Destination
    - Status
    ---
    # 8.5 Financial Reports
    Customer
    - Total Payments Received
    - Pending Payments
    Vendor
    - Hotel Payments
    - Cab Payments
    - Pending Vendor Payments
    Business
    - Revenue
    - Vendor Cost
    - Profit
    - Outstanding Amount
    ---
    # 8.6 Vendor Reports
    Hotel
    - Total Bookings
    - Revenue Generated
    - Pending Payments
    Cab Vendor
    - Trips Assigned
    - Vehicles Used
    - Outstanding Payments
    ---
    # 8.7 Referral System
    Referral code is generated after the first confirmed booking.
    Example
    TRV-8H2K9A
    Every code is unique.
    ---
    Referral Workflow
    Customer A
    ↓
    Gets Referral Code
    ↓
    Shares With Friend
    ↓
    Friend Uses Code
    ↓
    Lead Created
    ↓
    Friend Books Trip
    ↓
    Reward Generated
    ---
    Referral Information
    Stores
    - Referral Code
    - Owner
    - Friend
    - Booking Status
    - Reward
    - Expiry Date
    ---
    Referral Reward
    Supports
    - Fixed Amount
    - Percentage Discount
    - Custom Offer
    Reward becomes active only after the referred trip is confirmed.
    ---
    # 8.8 Referral Dashboard
    Displays
    - Total Referral Codes
    - Used Codes
    - Pending Rewards
    - Expired Codes
    Actions
    - View
    - Disable
    - Extend Expiry
    ---
    # 8.9 Business Settings
    Admin can configure
    Company Name
    Company Logo
    Phone Number
    Email
    Address
    Social Media
    Office Hours
    Google Maps Link
    ---
    # 8.10 Communication Settings
    Developer manages
    - WhatsApp Number
    - SMTP Configuration
    - Default Email
    - Default Message Templates
    ---
    # 8.11 Payment Settings
    Developer manages
    - Company QR Code
    - UPI ID
    - Bank Details
    - Default Advance Percentage (Optional)
    ---
    # 8.12 Website Settings
    Developer can
    - Change Hero Banner
    - Update Homepage Content
    - Manage Contact Details
    - Update Footer
    - Enable/Disable Blog
    - Enable/Disable Reviews
    ---
    # 8.13 Backup & Restore
    Developer only
    Functions
    - Manual Backup
    - Restore Backup
    - Download Backup
    - Backup History
    ---
    # 8.14 Activity Logs
    Every important action is recorded.
    Examples
    - Package Created
    - Lead Converted
    - Trip Created
    - Hotel Assigned
    - Payment Recorded
    - Quote Generated
    - Document Sent
    - Settings Updated
    ---
    # 8.15 Global Search
    Search from any page.
    Supports
    - Lead Name
    - Customer Name
    - Phone Number
    - Trip ID
    - Booking ID
    - Package Name
    - Hotel
    - Cab Vendor
    - Referral Code
    ---
    # 8.16 Business Rules
    1. Reports are read-only.
    2. Referral rewards are created only after a confirmed booking.
    3. Settings changes are logged.
    4. Only Developers can change system configurations.
    5. Admins can change business information only.
    6. Every generated report supports PDF export.
    7. Backup and Restore are Developer-only features.
    8. Global Search should return results from all major modules.

