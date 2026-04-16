# HMC Clinical Attachment Management Portal — Internal Briefing

**Prepared for:** Project Team (Internal Use Only)
**Date:** April 6, 2026
**Status:** Pre-UAT — Sprint 7

---

## 1. What We Are Building and Why

HMC (Hamad Medical Corporation) runs a Clinical and Non-Clinical Attachment Programme that allows students, fresh graduates, and licensed professionals to apply for supervised training placements at HMC hospitals and specialist centres across Qatar.

Before this project, the entire process was managed manually:
- Applicants emailed documents directly to the L&D (Learning & Development) department
- L&D staff tracked everything in a shared Excel spreadsheet with colour-coded rows and named staff columns ("Hamad", "Lama", "Sara") indicating who was handling each case
- Document verification was done by opening email attachments one by one
- Status communication (approved, rejected, pending) was done via individual reply emails
- There was no unique reference code system — applicants had no way to check their status without calling or emailing

**The outcome we're delivering:** A publicly accessible web portal where applicants can submit their application and upload all required documents entirely online, with automatic routing into SharePoint, automated reference code generation, and a live status check widget — without requiring the applicant to have an HMC Microsoft account.

---

## 2. System Architecture

### 2.1 Technology Stack

```mermaid
graph TD
    subgraph "Applicant-Facing (Public Internet)"
        A["Power Pages Portal\nCustom HTML + JavaScript\nNo login required"]
    end

    subgraph "Automation Layer"
        B["Power Automate\nFlow A: Create Shell\nFlow B: Attach File\nFlow 3: Status Lookup\nFlow 4: Dept. Routing (planned)"]
    end

    subgraph "Data Layer (HMC Microsoft 365 Tenant)"
        C["SharePoint List\nHMC_Applications_TEST\n(structured form data)"]
        D["SharePoint Document Library\nApplicant Documents\n(all uploaded files)"]
    end

    subgraph "Internal Staff"
        E["L&D Department\nSharePoint Kanban Board\nGrid view + manual columns"]
        F["Department Focal Point\nReceives email notification\nApproves or rejects"]
    end

    A -->|"Form submit via\najaxSafePost"| B
    B -->|"Creates list item"| C
    B -->|"Creates file in subfolder"| D
    C -->|"Triggers approval routing"| B
    B -->|"Email notification"| F
    F -->|"Updates ApprovalStage"| C
    C -->|"Displayed in views"| E
    B -->|"Status response"| A
```

### 2.2 Why These Tools

| Tool | Role | Why Chosen |
|---|---|---|
| **Power Pages** | The external portal | Only Microsoft tool that allows anonymous (non-authenticated) external users to interact with M365 data via custom forms |
| **Custom HTML/JS** | Portal UI | Power Pages' native form builder is too rigid for the adaptive document upload logic and the multi-step UX we needed |
| **Power Automate** | Middleware | Acts as a secure bridge between anonymous portal users and the internal SharePoint environment — anonymous users cannot write to SharePoint directly |
| **SharePoint List** | Application database | Replaces the Excel tracker; gives L&D a Kanban view, filterable grid view, and colour-coded status badges they can read at a glance |
| **SharePoint Document Library** | File storage | Keeps uploaded documents inside HMC's existing M365 tenant with proper permissions, rather than going to a third-party storage service |

### 2.3 Architecture Decision History

**Sprint 4:** Original plan was to use a Power Apps Model Driven App as the applicant-facing portal. This was abandoned because Model Driven Apps require authenticated Microsoft accounts — external applicants cannot use them.

**Sprint 5–6:** Rebuilt entirely in Power Pages with custom JavaScript. An initial 2-page design was built: Page 1 collected form data, Page 2 handled document uploads. A reference code was generated via a background Power Automate flow that triggered on SharePoint item creation.

**Sprint 7 (current):** Identified two critical structural failures in that approach and rebuilt:

1. The single background flow meant applicants had no reference code during the upload step — there was a race condition where an applicant could upload documents before the flow had finished writing the reference code back to SharePoint.
2. Bundling all files into one JSON payload hit Power Pages' 2MB request body limit silently — submissions with more than 3 files would time out and partially save, with the applicant receiving no error message.

The current architecture fixes both by splitting submission into two synchronous API calls per the pattern described in Section 4.

---

## 3. The Three-Step Applicant Journey

```mermaid
sequenceDiagram
    autonumber
    actor App as Applicant

    App->>+Step1: Opens portal, fills Personal Info
    Note over Step1: Full Name, Mobile, Email,<br/>Nationality, Passport No., QID
    Step1-->>App: Saves to sessionStorage
    App->>+Step2: Navigates to Step 2
    Note over Step2: Institution, Experience Level,<br/>Years of Exp, Track, Dates
    Step2-->>App: Saves to sessionStorage
    App->>+Step3: Navigates to Step 3
    Note over Step3: Adaptive document list<br/>changes based on experience level
    App->>Step3: Selects and validates files
    App->>Step3: Clicks Submit

    Step3->>+FlowA: POST all text fields (via ajaxSafePost)
    FlowA->>SharePoint: Creates list item
    FlowA-->>-Step3: Returns itemId + referenceCode

    loop For each uploaded file
        Step3->>+FlowB: POST itemId + fileName + base64
        FlowB->>SharePoint: Creates file in /Applicant Documents/[email]/
        FlowB->>SharePoint: Updates DocumentsFolder link on item
        FlowB-->>-Step3: Returns status: success
    end

    Step3-->>App: Shows success screen with Reference Code
    Note over App: e.g. HMC-K9P2
```

### 3.1 What sessionStorage Does

sessionStorage is a browser-native key/value store that persists data for the duration of a single browser tab session. We use it to pass data between the three Power Pages web pages without requiring a database write at each step.

Each form field is saved under a namespaced key (`hmc_fieldFullName`, `hmc_fieldEmail`, etc.) when the user clicks Next. Step 3 reads all of these keys before submitting. If any key is missing (e.g. the user navigated directly to Step 3 without completing Step 1), the JS redirects them back to Step 1 automatically.

### 3.2 Adaptive Document Logic

The document list on Step 3 is not static. It changes based on the applicant's experience level, which was captured in Step 2:

| Applicant Type | Key Changes to Document List |
|---|---|
| **Student** | University Letter becomes **Required**; Proof of Enrolment replaces Certificate label; Practice License hidden |
| **Fresh Graduate** | University Letter hidden; Certificate Required; Transcript shown as optional |
| **Professional** | University Letter hidden; Transcript hidden; Practice License shown |

All three types always require: Passport, Personal Photo, Medical Fitness Form, NDA Form, University Certificate.

---

## 4. The Three Power Automate Flows

```mermaid
flowchart LR
    subgraph Browser
        JS["Step 3 JavaScript"]
    end

    subgraph "Power Automate"
        FA["Flow A\nCreate Shell\nReturns itemId + refCode"]
        FB["Flow B\nAttach File\nCalled once per file"]
        F3["Flow 3\nStatus Lookup\nHome page widget"]
    end

    subgraph SharePoint
        SL["HMC_Applications_TEST List"]
        DL["Applicant Documents Library"]
    end

    JS -->|"POST: all form fields"| FA
    FA --> SL
    FA -->|"itemId + referenceCode"| JS
    JS -->|"POST: itemId + file (×N)"| FB
    FB --> DL
    FB --> SL
    F3 -->|"Filter by ReferenceCode"| SL
    JS -->|"POST: ReferenceCode"| F3
    F3 -->|"applicantName + approvalStage"| JS
```

### Flow A — Create Application Shell
- **Trigger:** Power Pages API call (anonymous)
- **Input:** One `eventData` text field containing all form fields as JSON
- **Actions:** Parse JSON → Compose reference code → SharePoint Create item → Respond
- **Output:** `{ itemId: 42, referenceCode: "HMC-K9P2" }`
- **GUID location:** `customjs.js` line 17

### Flow B — Attach File
- **Trigger:** Power Pages API call (anonymous)
- **Input:** One `eventData` text field containing `ItemId`, `FileName`, `FileContent` (base64)
- **Actions:** Parse JSON → SharePoint Get item → SharePoint Create file → SharePoint Update item → Respond
- **Output:** `{ status: "success" }`
- **GUID location:** `customjs.js` line 18
- **Called:** Once per uploaded file (up to ~12 times per submission)

### Flow 3 — Status Lookup
- **Trigger:** Power Pages API call (anonymous)
- **Input:** One `eventData` text field containing `ReferenceCode`
- **Actions:** Parse JSON → SharePoint Get items (filter by ReferenceCode) → Condition → Respond
- **Output:** `{ status: "found", applicantName: "...", approvalStage: "...", message: "..." }`
- **GUID location:** `Home.en-US.customjs.js` line 79

---

## 5. The SharePoint Data Model

### 5.1 HMC_Applications_TEST List

This is the central database. Every row is one application.

```mermaid
erDiagram
    HMC_APPLICATIONS {
        Text Title PK "Email (unique, used as lookup key)"
        Text ApplicantFullName
        Text Mobile
        Text Email
        Text PassportNumber
        Text QID
        Text Nationality
        Text InstitutionName
        Choice ExperienceLevel "Student | Fresh Graduate | Professional"
        Text YearsOfExperience
        Text Source
        DateTime AvailableFrom
        DateTime AvailableTo
        Text ReferenceCode "Unique. e.g. HMC-K9P2"
        Choice ApprovalStage "New Application | Requested to Focal Point | Focal Point Approved | Focal Point Rejected | Documents Invalid"
        Boolean DocumentsValid
        Hyperlink DocumentsFolder "Link to Applicant Documents subfolder"
    }

    APPLICANT_DOCUMENTS {
        Folder EmailSubfolder "Named after applicant email"
        File PassportCopy
        File UniversityCertificate
        File NDAForm
        File OtherDocuments "..."
    }

    HMC_APPLICATIONS ||--o{ APPLICANT_DOCUMENTS : "DocumentsFolder links to"
```

### 5.2 Approval Stage Values

These are the valid values for `ApprovalStage`. The SharePoint column is a Choice type with colour formatting applied:

| Stage | Colour | Set By |
|---|---|---|
| `New Application` | Blue | Flow A (automatically on submission) |
| `Requested to Focal Point` | Purple | L&D staff manually after document verification |
| `Focal Point Approved` | Green | Flow 4 / Focal Point (planned) |
| `Focal Point Rejected` | Red | Flow 4 / Focal Point (planned) |
| `Documents Invalid` | Grey | L&D staff manually if docs don't pass check |

### 5.3 Internal Staff Columns (To Be Added — Gap Item)

The client's Excel tracker contains workflow tracking columns that do not yet exist in SharePoint. These need to be added as internal-only columns — they are never touched by the portal or any flow, only by L&D staff manually:

| Column to Add | SharePoint Type | Was in Excel As |
|---|---|---|
| `AssignedTo` | Person | "Assigned To" |
| `MedicalStatus` | Choice | "Medical Status" |
| `SiteAccessGranted` | Yes/No | "Site Access" |
| `HandledBy` | Person | "Hamad" / "Lama" / "Sara" columns |
| `ExtensionStartDate` | Date | Extension "Start Date" |
| `ExtensionEndDate` | Date | Extension "End Date" |

---

## 6. The Three Stakeholders

```mermaid
graph TD
    App["🎓 Applicant\n(External, anonymous)\nUses: Power Pages portal\nHas: Reference Code only"]
    LD["🏥 L&D Department\n(Internal HMC staff)\nUses: SharePoint Kanban + Grid view\nVerifies documents, routes to Focal Point"]
    FP["🏢 Department Focal Point\n(Internal HMC staff)\nUses: Email approval link\nApproves or rejects the placement"]

    App -->|"Submits application + uploads docs"| LD
    LD -->|"Sends memo / routes for approval"| FP
    FP -->|"Approves / Rejects"| LD
    LD -->|"Final confirmation email (automated)"| App
```

**Applicant:** Has no HMC account. Accesses the portal anonymously. Can only check their status via their 4-character Reference Code on the Home page. Cannot see any other applicant's data.

**L&D Department:** Aisha Salem Al Mazroai and Akram Mostafa Ibraheem Gad are the primary stakeholders. They live in the SharePoint list — Kanban view for at-a-glance status management, grid view for bulk operations. They manually update ApprovalStage and flag documents as valid/invalid.

**Department Focal Point:** The liaison inside the specific hospital department (e.g. Cardiology at Hamad General, Nursing at Rumaila). In the MVP, they receive an email from L&D asking for approval. Flow 4 (planned) will automate this routing.

---

## 7. What Is Built vs. What Is Pending

```mermaid
gantt
    title HMC Portal — Feature Status
    dateFormat  YYYY-MM-DD
    section Applicant Portal
    Step 1 Personal Info form          :done,    s1, 2026-03-20, 2026-03-25
    Step 2 Professional Details form   :done,    s2, 2026-03-20, 2026-03-25
    Step 3 Document upload + submit    :done,    s3, 2026-03-25, 2026-04-05
    Adaptive document logic (3 types)  :done,    ad, 2026-03-28, 2026-04-05
    Progress modal + retry logic       :done,    pm, 2026-04-01, 2026-04-05
    Home page status check widget      :done,    sc, 2026-03-20, 2026-03-28

    section Power Automate
    Flow A  Create Application Shell   :active,  fa, 2026-04-05, 2026-04-09
    Flow B  Attach File                :active,  fb, 2026-04-05, 2026-04-09
    Flow 3  Status Lookup              :done,    f3, 2026-03-20, 2026-03-28
    Flow 4  Dept Routing (planned)     :         f4, 2026-04-09, 2026-04-15

    section SharePoint
    HMC_Applications list + views      :done,    sp, 2026-03-10, 2026-03-15
    Kanban board with colour stages    :done,    kb, 2026-03-10, 2026-03-15
    Internal staff columns (gap)       :active,  ic, 2026-04-06, 2026-04-09

    section UAT
    UAT package preparation            :active,  uat, 2026-04-05, 2026-04-09
    UAT delivery to HMC                :milestone, 2026-04-09, 0d
```

### Built and Working
- 3-step multi-page applicant portal (HTML/CSS/JS)
- Adaptive document list logic (per experience level)
- Progress modal with per-file status and retry
- Home page "Check My Status" widget (Flow 3)
- SharePoint list with Kanban + grid views and colour-coded stage badges
- Full Powerflow walkthrough documentation for client IT handoff

### In Progress (this week)
- Flow A and Flow B — flows are designed and documented; GUIDs need to be wired once the client's Power Automate environment is confirmed
- UAT testing package (Abdallah, due Wednesday)
- Internal staff columns to be added to SharePoint list

### Planned (post-UAT)
- Flow 4: Department Focal Point routing — automated email to Focal Point when L&D verifies documents
- Field alignment decision: 6 fields in the live SharePoint list (Gender, Training Area, Job Category, Request Type, Attendance Objectives, Student Type) are not yet collected by the portal form — pending scope decision from Lama
- Confirmation email on document upload (optional, inside Flow B)
- Technical handoff document for HMC IT team

---

## 8. Key Technical Constraints and How We Solved Them

### Anonymous Users Cannot Write to SharePoint Directly
SharePoint's API requires an authenticated M365 session. External applicants do not have HMC accounts.

**Solution:** Power Pages' `shell.ajaxSafePost()` function acts as a secure authenticated proxy. The browser calls a Power Automate flow endpoint that is registered to the portal, and Power Automate (running under a licensed service account inside HMC's tenant) does the SharePoint write on behalf of the anonymous user.

### Power Pages Request Body Limit (~2MB)
A single JSON payload containing 12 documents at 3MB each would be ~36MB. Even a modest 4-file submission at 3MB each exceeds the limit.

**Solution:** Flow B is called once per file. Each individual call is well under 3MB. The JS awaits each call sequentially and updates the progress modal in real time.

### Power Automate Flow Output Schema Must Match in Both Branches
When a Condition action has True/False branches that both respond to Power Pages, both branches must define exactly the same output field names and types. If they differ, Power Automate refuses to save the flow.

**Solution:** Documented explicitly in the Powerflow Walkthrough — both the "found" and "not_found" response branches define all four fields (`status`, `applicantName`, `approvalStage`, `message`), with the not-found branch leaving string fields blank.

### Reference Code Race Condition (Old Architecture)
In the old design, the reference code was generated by a background flow that triggered on SharePoint item creation. If the applicant finished uploading documents before that flow completed, the reference code column would still be empty on the item they were linked to.

**Solution:** Flow A is now a synchronous API call that returns the reference code directly to the browser in its HTTP response. The applicant sees their code on the success screen because Flow A finished before the success screen was shown — not because a background job ran at some indeterminate time later.

---

## 9. Open Questions Before UAT

1. **Field alignment** — The live `HMC_Applications_TEST` SharePoint list has 6 required fields not currently collected by the portal: `Gender`, `TrainingArea`, `JobCategory`, `RequestType`, `AttendanceObjectives`, `StudentType`. Decision needed from Lama: add to form now, or Phase 2?

2. **Staff tracking columns** — The original Excel had named staff columns ("Hamad", "Lama", "Sara"). Decision needed: single `AssignedTo` person picker in SharePoint, or separate boolean/text columns per person?

3. **Flow GUIDs** — Flows A and B are documented and ready to build. Once built in the client's Power Automate tenant, their GUIDs need to be pasted into `customjs.js` lines 17 and 18. This is a 2-minute task but requires access to HMC's tenant.

4. **Confirmation emails** — Flow A and Flow B can each optionally send an Office 365 email to the applicant. Currently not wired. Decision needed on whether to include this in UAT scope.
