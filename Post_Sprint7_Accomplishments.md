# Post-Sprint 7 Accomplishments: HMC Portal

Since the completion of Sprint 7, the HMC Training Application portal has evolved from a functionally sound UI into a complete, enterprise-ready, and production-grade solution. The system has undergone significant enhancement across its backend flows, configuration structure, front-end architecture, and handover documentation. 

Here is a summary of the major steps forward:

## 1. Complete Redo of Power Automate Orchestration (The 4-Flow System)
Based on the updated `Powerflow Walkthrough New.md`, the backend was completely rebuilt to decouple heavy file uploads from standard data submission, ensuring stability and introducing an intelligent automation tier:
* **Flow A (Create Application Shell):** Now exclusively handles text data from Steps 1 and 2, parsing it directly into the `HMC_Applications` SharePoint list and instantly generating a secure, anonymous Reference Code (e.g., `HMC-K9P2`).
* **Flow B (Attach File):** Now handles files individually in parallel triggers. It organizes files cleanly by dynamically creating a subfolder in the `Applicant Documents` library named after the applicant's email, ending the messy "dump all files in one folder" problem.
* **Flow C (Send Confirmation Email):** A brand new flow that fires only when all uploads succeed. It sends a highly polished HTML email to the applicant containing their Reference Code, while simultaneously firing an internal alert to the HR Manager for review.
* **Flow 3 (Status Lookup):** A brand new flow built specifically to drive the new Home Page "Check Status" widget. It queries SharePoint securely and returns the applicant's real-time `ApprovalStage` without giving them full list access.

## 2. Dynamic, "No-Code" Configuration (Site Settings)
We entirely removed hardcoded GUIDs and configuration limits from the Portal's JavaScript codebase. 
* By leveraging Power Pages **Site Settings** (e.g., `HMC/FlowA_GUID`, `HMC/MaxFileUploadMB`, `HMC/AllowedExtensions`), we injected all environment-specific variables globally into a `window.HMC_Config` object.
* **Why this matters:** HMC's IT or HR admins can now change the maximum file size limit, adjust permitted extensions, or remap API flow endpoints in production directly via the Portal Management app without ever needing to touch or recompile the raw JavaScript.

## 3. The Reference Code Lifecycle & Standalone Confirmation
We eliminated the messy pseudo-paginated "Success Modal" and implemented a proper routing architecture:
* Upon successful upload (via Flow A and B), users are now routed cleanly to a brand new standalone page: `/application-confirmation`.
* The `refCode` and any `failed` files are passed securely through URL query parameters.
* This confirmation page includes a tailored "Copy to Clipboard" utility for the generated Reference Code, completing the applicant's lifecycle.

## 4. Upgraded Intelligent Adaptive UI (Step 3)
The `getApplicantConfig` logic was tightened significantly to handle edge cases based on the user's selected track in Step 2:
* Labels now change dynamically (e.g., "University Certificate" changes its description/label for "Students" to emphasize "Proof of Enrolment").
* Hard rule enforcements were applied to files like "NDA Forms" and "Medical Fitness Forms," including direct secure download links embedded into the upload cards.

## 5. Professional Handover & UAT Packages
To facilitate a smooth handover before the final sprint ends, we created comprehensive, non-technical implementation documentation:
* **`HMC_UAT_Guide.md`:** A beautifully formatted, step-by-step installation manual covering SharePoint list initialization from CSV, importing the `.zip` solution, mapping Environment Variables (like `HR_Manager_Email`), and pasting Site Settings.
* **UAT Checklists:** Accompanied by a dedicated CSV/XLSX checklist and dummy data protocols so the HMC team can test edge cases (file size limits, bad file extensions, missing fields) safely in their own tenant.
* **`Deployment_and_Migration_Guide.md`:** Step-by-step guides for moving from dev to production environments.

*Overall, these changes ensure the HMC Training Application is robust against submission failures, dynamically configurable by non-developers, automated with intelligent notifications, and comprehensively documented for the impending handover.*
