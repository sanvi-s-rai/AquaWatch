# 💧 AquaWatch – Smart Water Leakage Reporting & Monitoring System

> **Detect. Report. Resolve. Conserve.**  
> *A modern, responsive, and fully functional web application built for college hackathons to streamline campus water leakage reporting, maintenance task dispatch, and water conservation tracking.*

---

## 📌 Project Overview

AquaWatch is a software platform designed for educational institutions, hostels, university campuses, and residential communities. It empowers students, faculty, and residents to report plumbing issues (dripping taps, burst pipes, overflowing tanks) in seconds, while providing maintenance staff with a centralized dashboard to track tickets, assign plumbers, update repair statuses, and monitor estimated water savings.

> ℹ️ **Software Prototype Notice**: AquaWatch is a 100% software-driven solution requiring **zero IoT hardware or physical sensors**. Water leakage complaints are submitted manually by users, and water conservation statistics are computed using an interactive, illustrative mathematical model.

---

## 🛠️ Technology Stack

- **Frontend Structure**: HTML5 (Semantic, accessible markup)
- **Styling & Design System**: Modern CSS3 (CSS Custom Properties, Flexbox, CSS Grid, Glassmorphism, Responsive Media Queries)
- **Application Logic**: Vanilla JavaScript (ES6+, clean modular architecture, zero frameworks)
- **Data Persistence**: Browser `localStorage` (Synchronized in real-time across all application pages)
- **Data Visualizations**: Pure HTML5 Canvas API (100% offline, zero CDN or npm dependencies)
- **Icons & Branding**: Custom inline vector SVGs and SVG Logo

---

## 📂 Project Directory Structure

```text
AquaWatch/
│
├── index.html              # Module 1: Landing Page with live stats, workflow & impact highlights
├── report.html             # Module 2: Leakage Reporting form with client-side photo compression
├── tracking.html           # Module 3: 4-Stage visual status stepper & ticket lookup
├── dashboard.html          # Module 4 & 5: Admin management hub, canvas analytics & conservation model
├── README.md               # Complete project documentation & testing manual
│
├── css/
│   └── style.css           # Complete design system, theme variables, animations & responsive rules
│
├── js/
│   ├── app.js              # Shared LocalStorage engine, demo seeding, toasts, modals & image compressor
│   ├── reports.js          # Form validation, drag-and-drop uploader, and ID generation
│   ├── tracking.js         # Status lookup, query parameter parsing, and 4-step progress stepper
│   └── dashboard.js        # KPI cards, table filters, staff assignment, canvas charts & water model
│
└── assets/
    └── images/
        └── logo.svg        # Custom water-drop vector logo and favicon
```

---

## 🚀 How to Run the Application in VS Code

AquaWatch runs locally without any build steps or backend servers.

### Option A: Using VS Code "Live Server" Extension (Recommended)
1. Open **Visual Studio Code**.
2. Go to **File → Open Folder...** and select:
   ```text
   C:\Users\sanvi\.gemini\antigravity\scratch\AquaWatch
   ```
3. Install the **Live Server** extension by *Ritwick Dey* (if not already installed).
4. Right-click on `index.html` in the explorer sidebar and select **"Open with Live Server"**.
5. Your default browser will launch at:
   ```text
   http://127.0.0.1:5500/index.html
   ```

### Option B: Using Python's Built-in HTTP Server
Open your terminal in the `AquaWatch` folder and execute:
```bash
python -m http.server 8000
```
Then navigate to:
```text
http://localhost:8000/index.html
```

### Option C: Direct File Execution
You can double-click `index.html` to open it in Chrome, Edge, Brave, or Firefox. All features (LocalStorage, forms, charts, modals) function out-of-the-box!

---

## 🧪 Comprehensive End-to-End Testing Guide

Verify the complete 10-step hackathon evaluation workflow:

### **TEST 1: Navigation & Home Page**
- Open `index.html`.
- Verify the navigation bar (`Home`, `Report Leakage`, `Track Reports`, `Admin Dashboard`).
- Observe the live KPI banner (`Total Reports`, `Pending Review`, `In Progress`, `Resolved Reports`, `Litres Saved`) loaded from storage.
- Click **"Report a Leakage"** button to navigate to `report.html`.

### **TEST 2 & 3: Submit a Report & Auto-Generate Unique ID**
- In `report.html`, fill in the form:
  - **Reporter Name**: `Rohan Sharma`
  - **Campus Location**: `College Block A`
  - **Specific Location**: `2nd Floor, Room 204 Restroom`
  - **Leakage Category**: `Broken Pipe`
  - **Severity**: Select `High` (gushing/flooding)
  - **Description**: `Main washbasin pipe cracked and spraying water across the floor.`
  - *(Optional)* Upload a JPG or PNG photo (notice instant client-side canvas compression to < 50KB to protect storage quota).
- Click **"Submit Report"**.
- Verify that a success modal appears displaying a unique generated ID (e.g. `AW-1006`).
- Click **"Copy Report ID"** to copy the ticket number.

### **TEST 4: Inspect Report on Admin Dashboard**
- Open `dashboard.html`.
- Verify that report `AW-1006` appears at the top of the **Reports Management Table**.
- Check that the **Total Reports** counter and **High Severity** KPI card incremented by 1.
- Observe the HTML5 canvas charts dynamically reflecting the new ticket.

### **TEST 5: Assign Maintenance Staff**
- In the table row for `AW-1006`, click the **"✏️ Edit"** button.
- In the modal, change **Maintenance Status** from `Pending` to `Assigned`.
- Select **Assign Maintenance Personnel**: `Rajesh Kumar (Plumbing Team A)`.
- Click **"Save Changes"**.
- Confirm that the status badge changes to blue `Assigned` and staff name displays in the table.

### **TEST 6: Update Status to In Progress and Resolved**
- Click **"✏️ Edit"** again on `AW-1006`.
- Change status to `In Progress` → Save changes.
- Click **"✏️ Edit"** again and change status to `Resolved` → Save changes.
- Check the KPI cards: **Resolved** count increases and **Resolution Rate %** recalculates.

### **TEST 7: Public Report Tracking**
- Open `tracking.html`.
- Enter `AW-1006` in the search box (or open `tracking.html?id=AW-1006`).
- Click **"Track Ticket"**.
- Verify that the **4-Stage Progress Stepper** highlights all steps as `Completed (✓)` and displays:
  - Campus location & category.
  - Assigned technician (`Rajesh Kumar`).
  - Submission date & last update date.
  - Green resolution verification banner.

### **TEST 8: Persistence on Browser Refresh**
- Hard refresh the page (`Ctrl + F5` or `Cmd + Shift + R`).
- Confirm that all reports, changes, and statuses remain saved in `localStorage`.

### **TEST 9: Search, Filtering & Delete Functionality**
- Go to `dashboard.html`.
- Type `Block A` in the search box: verify the table filters to only Block A reports.
- Filter by **Severity: High**: verify only high-severity tickets display.
- Filter by **Status: Resolved**: verify only resolved tickets display.
- Click **"Reset Filters"**: all records restore.
- Click **"🗑️" (Delete)** on a test ticket → confirm deletion modal → verify the ticket is removed and KPI cards update immediately.
- Click **"Load Demo Data"** to restore standard test records.

### **TEST 10: Responsive Mobile & Tablet Testing**
- Open browser DevTools (`F12`) and toggle Mobile Device View (`Ctrl + Shift + M`).
- Test on Mobile (375px), Tablet (768px), and Desktop (1200px):
  - Hamburger drawer menu expands and collapses smoothly.
  - Form adapts to single-column without horizontal scrolling.
  - Tables scroll horizontally with clear fixed headers.
  - Analytics charts fit canvas width responsively.

---

## 💧 Module 5: Water Conservation Estimation Model

To make the platform impactful for college campuses, AquaWatch includes a configurable conservation impact model:

$$\text{Estimated Water Conserved (Litres)} = \text{Resolved Reports} \times \text{Assumed Daily Litres Saved} \times \text{Days Saved Before Detection}$$

- **Assumed Litres Saved / Day**: Configurable via slider (Default: 350 L/day, representative of an average fixture leak).
- **Days Saved**: Configurable via slider (Default: 3 days saved before routine monthly inspection would have detected it).
- **Tanker Equivalent**: Automatically converts litres to campus water tankers ($\approx 5{,}000\text{ L}$ capacity).
- **Hotspot Highlighting**: Ranks the top 3 campus locations with the most frequent leaks to guide preventative plumbing overhauls.

---

## 🔒 Security & Input Validation

1. **XSS Protection**: All user-provided fields (names, locations, descriptions) are escaped through `AquaUI.escapeHTML()` before being rendered into the DOM.
2. **File Upload Safety**:
   - File extensions restricted to `.jpg`, `.jpeg`, and `.png`.
   - Client-side canvas compression downscales images to a maximum dimension of 800px with 75% JPEG quality, ensuring base64 strings stay under 50KB to eliminate `QUOTA_EXCEEDED_ERR` in `localStorage`.
3. **Delete Safeguards**: Destructive actions (deleting individual reports, clearing all data) require explicit confirmation dialogs.

---

## 📋 Evaluation Summary

| Requirement | Implementation Status | Location |
| :--- | :---: | :--- |
| **Home Page with live stats & CTA** | ✅ Fully Functional | `index.html` |
| **Leakage Reporting with validation** | ✅ Fully Functional | `report.html`, `js/reports.js` |
| **Client-Side Photo Compression** | ✅ Fully Functional | `js/app.js` (`compressImage`) |
| **Unique ID Generation (`AW-XXXX`)** | ✅ Fully Functional | `js/app.js` (`generateNextId`) |
| **Public Status Tracker (4-Stage Stepper)** | ✅ Fully Functional | `tracking.html`, `js/tracking.js` |
| **Admin Management Table & Filters** | ✅ Fully Functional | `dashboard.html`, `js/dashboard.js` |
| **Staff Assignment & Status Update** | ✅ Fully Functional | `dashboard.html`, `js/dashboard.js` |
| **Dynamic HTML5 Canvas Charts** | ✅ Fully Functional | `js/dashboard.js` (`renderCharts`) |
| **Water Conservation Calculator** | ✅ Fully Functional | `dashboard.html`, `js/dashboard.js` |
| **LocalStorage Persistence & Demo Seed**| ✅ Fully Functional | `js/app.js` (`AquaStorage`) |
| **Floating Bottom Role Switcher Dock** | ✅ Fully Functional | All Pages (Fixed bottom dock) |
| **Dual Role Launchers (User vs Admin)** | ✅ Fully Functional | `index.html` (Bottom portal section) |
| **Responsive Mobile Layout** | ✅ Fully Functional | `css/style.css` |
