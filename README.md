# HMC Clinical Attachment Management Portal

![Status: Production-Ready](https://img.shields.io/badge/Status-Production--Ready-green)
![Platform: Power Platform](https://img.shields.io/badge/Platform-Power%20Platform-blue)

A modern, streamlined application portal for **Hamad Medical Corporation (HMC)** to manage Clinical and Non-Clinical Attachment Programmes. This solution replaces manual email-based workflows with a secure, automated, and user-friendly digital journey for global applicants.

## 🚀 Overview

The portal allows students, fresh graduates, and professionals to apply for training placements at HMC without requiring an HMC Microsoft account. It features a responsive 3-step application process with intelligent document requirements based on the applicant's experience level.

### Key Features
- **Anonymous External Access**: Fully public-facing portal using Power Pages.
- **Intelligent 3-Step Journey**:
  - **Step 1**: Personal Information capture.
  - **Step 2**: Professional Details & Track selection (Clinical/Non-Clinical).
  - **Step 3**: Adaptive Document Upload (UX changes based on Step 2 input).
- **Secure File Handling**: Bypasses Power Platform payload limits using a decoupled, sequential upload architecture.
- **Reference Code System**: Instant generation of unique reference codes (e.g., `HMC-K9P2`) for tracking.
- **Live Status Widget**: Applicants can check their application status in real-time from the home page.
- **Internal Kanban Management**: Automated routing into a SharePoint-based management system for L&D staff.

---

## 🏗️ Architecture

The system is built on a high-availability "Middleware" architecture to bridge anonymous external users with HMC's internal secure tenant.

- **Frontend**: Power Pages (Custom HTML5, CSS3, JavaScript/jQuery, Liquid).
- **Middleware**: Power Automate Cloud Flows (4-Flow Orchestration).
- **Backend/Data**: SharePoint Online (Lists for data, Document Libraries for files).
- **Configuration**: Power Platform Environment Variables & Portal Site Settings.

---

## 🛠️ Technical Implementation

### The 4-Flow System
1. **Flow A (Shell Creation)**: Synchronously creates the SharePoint record and returns the Reference Code.
2. **Flow B (File Upload)**: Handles individual document uploads in sequence to ensure stability.
3. **Flow C (Notifications)**: Sends confirmation emails to the applicant and internal alerts to HR managers.
4. **Flow 3 (Status Lookup)**: Provides secure, filtered access to "Approval Stage" data for applicants.

### Dynamic Configuration
The application is **environment-agnostic**. All critical GUIDs, file size limits, and API endpoints are managed via **Portal Site Settings** (`HMC/FlowA_GUID`, etc.). This allows administrators to update the system without touching the source code.

---

## 📦 Getting Started

### Prerequisites
- Power Pages License (authenticated or anonymous).
- SharePoint Online access.
- Power Automate Premium (for HTTP triggers).

### Deployment
Detailed instructions are provided in the `/UAT` directory:
1. **SharePoint Setup**: Initialize lists using `HMC_Applications_TEST.csv`.
2. **Solution Import**: Import the `.zip` managed solution into your Power Platform environment.
3. **Variable Mapping**: Configure Environment Variables (`HR_Manager_Email`, etc.).
4. **Site Settings**: Map the Flow GUIDs in the Power Pages Management App.

Refer to the [Installation & UAT Guide](file:///Users/ahmadsully/Downloads/Power-Pages---Custom-HTML-Code-and-File-upload-JScript-main/UAT/HMC_UAT_Guide.md) for a full walkthrough.

---

## 📄 Documentation
- [Internal Briefing](./Internal%20Briefing.md): Deep dive into why and how the portal was built.
- [Powerflow Walkthrough](./Powerflow%20Walkthrough%20New.md): Technical blueprints for the automation tier.
- [Reflective Report](./Reflective_Report_HMC_Portal.md): A comprehensive look at the project journey.

---

## 🤝 Project Team
- **Ekaterina Demenkova**: Client Lead & UI/UX Design.
- **Sulaiyman Ahmad Fauzi**: Technical Lead & Backend Architect.
- **Abdallah Almana**: Team Lead & Documentation Specialist.

---
*Developed for Hamad Medical Corporation — Learning & Development Department.*
