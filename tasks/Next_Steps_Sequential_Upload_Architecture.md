# Next Steps: Seamless Single-Page Application & Sequential Upload Architecture

## 🎯 Executive Summary
Based on client feedback, the current two-page application process (Form -> Document Upload) feels disjointed. Additionally, the Dataverse "Basic Form" approach has a 1-file limit and consumes expensive Dataverse storage capacity. 

To solve this, we are migrating to a **Single-Page Custom Application** where the user fills out their details and attaches all files on the same screen. To handle the large volume of documents (up to 50MB per applicant) without freezing the user's browser or timing out Power Automate, we will implement a **Sequential Upload Strategy with a Progress UI**.

All data and files will sit in SharePoint to act as the single source of truth, heavily reducing Dataverse storage costs while still maintaining visibility via Virtual Tables.

---

## 🏗️ The New Architecture

### 1. The Unified UI (Single Page)
- We will abandon the native Power Pages Dataverse "Basic Form".
- We will merge the application fields (Name, Track, etc.) and the Document Upload cards into a single cohesive custom HTML webpage.
- **Why?** It ensures external authenticated users experience a beautifully continuous and zero-friction journey.

### 2. The Sequential JavaScript Logic 
- When the user clicks **"Submit Application"**, the page does **not** freeze to bundle a massive 66MB Base64 payload.
- Instead, the page immediately displays a sleek loading modal: *"Creating your application profile..."*
- **Step 1:** JS sends only the text inputs (Name, Email, Track) to Power Automate to create the record.
- **Step 2:** Once the Application ID is returned, JS loops through the selected files. It converts and sends them **one by one** to Power Automate.
- **Step 3:** The UI dynamically updates: *"Uploading Passport (2 of 12 files)..."* with visual checkmarks as each completes.

### 3. The Power Automate Backend (Two Focused Flows)
To make sequential uploading work reliably, we replace the giant "All-In-One" upload flow with two distinct API flows:

#### Flow A: Initialize Application Record
- **Triggered via:** Power Pages custom JS (sending only text data).
- **Action 1:** Create new item in SharePoint List (`HMC_Applications`).
- **Action 2:** Generate the `ReferenceCode` (e.g., `HMC-K9P2`).
- **Action 3:** Create the dedicated Applicant Folder in the SharePoint Document Library.
- **Response:** Return the new `SharePoint Item ID`, `ReferenceCode`, and `Folder Path` to the webpage.

#### Flow B: Receive Single Document
- **Triggered via:** Power Pages custom JS (Runs inside a loop, once for every file).
- **Inputs:** `SharePoint Item ID`, `Folder Path`, `FileName`, `FileContent (Base64)`.
- **Action 1:** Converts Base64 to binary.
- **Action 2:** Creates the file directly inside the dedicated SharePoint Applicant Folder.
- **Action 3:** If it's the final file, updates the SharePoint List row with the `DocumentsFolder` hyperlink.
- **Response:** Return Success status to the webpage so JS can trigger the next file upload.

---

## 🛠️ Step-by-Step Implementation Plan

### Phase 1: Build the Unified HTML Interface
1. Migrate the input fields from `Clinical Application Form.en-US-webpage.html` into the styled `File Upload Cert and Resume` HTML wrapper.
2. Ensure the form fields pull authenticated user data using Liquid tags (`{{ user.fullname }}`, `{{ user.emailaddress1 }}`) to auto-fill known information.
3. Design the "Progress Modal" HTML/CSS overlay (hidden by default) that will handle the file upload step-by-step visuals.

### Phase 2: Create "Flow A" (Initialize Record)
1. Build a new Power Automate flow triggered by Power Pages.
2. Map the incoming text data parameters to the `HMC_Applications` SharePoint List.
3. Guarantee it successfully returns the ID and Folder Path securely back to the frontend.

### Phase 3: Create "Flow B" (Sequential File Receiver)
1. Build the secondary Power Automate flow.
2. Accept the specific file contents and the target folder path.
3. Implement the `base64ToBinary` logic and SharePoint `Create file` actions.

### Phase 4: Rewrite the JavaScript Upload Logic
1. Update `initFileUpload()` to capture both text fields and file arrays.
2. Build the async loop:
    - Call *Flow A* -> Get ID -> Show Progress Modal.
    - Loop files -> Call *Flow B* for File 1 -> Update UI -> Call *Flow B* for File 2 -> Update UI.
3. Display final success screen and redirect the user back to the Home/Status Check page.

---

## ✅ Final Result
- **Client Satisfaction:** Process is 100% unified. No jumping between pages.
- **Storage Saving:** 50MB per user goes entirely to SharePoint instead of expensive Dataverse capacity.
- **Browser Performance:** Sequential small requests eliminate browser freezing and avoid Power Automate HTTP payload limits.
- **User Trust:** Transparent upload progress bar removes anxiety.
