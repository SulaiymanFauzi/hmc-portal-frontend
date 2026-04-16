# HMC Training Application — Multi-Page Split Guide

The single long form has been split into **3 separate Power Pages web pages**, each persisting data to `sessionStorage` so nothing is lost between steps.

---

## New Files Created

| File | Power Pages Web Page |
|---|---|
| `Application Step 1 - Personal Info.en-US.webpage.copy.html` | `application-step-1` |
| `Application Step 2 - Professional Details.en-US.webpage.copy.html` | `application-step-2` |
| `Application Step 3 - Documents and Submit.en-US.webpage.copy.html` | `application-step-3` |
| `Application Step 3 - Documents and Submit.en-US.customjs.js` | Step 3 Custom JavaScript |

The original `File Upload Cert and Resume.en-US.webpage.copy.html` is **untouched** as a backup.

---

## sessionStorage Data Flow

Keys stored per step (all prefixed `hmc_`):

| Step | Keys |
|---|---|
| Step 1 | `fieldFullName`, `fieldMobile`, `fieldEmail`, `fieldNationality`, `fieldPassport`, `fieldQID` |
| Step 2 | `fieldInstitution`, `fieldExperience`, `fieldYearsExp`, `fieldSource`, `fieldAvailableFrom`, `fieldAvailableTo` |
| Step 3 | Reads ALL 12 keys at submission, then clears them after success |

`sessionStorage` is per-tab/per-origin — survives page navigation in the same tab.

---

## Step Progress Indicator

Each page shows a 3-step stepper bar below the header. Completed steps show a green checkmark, the active step is in teal, and future steps are greyed.

---

## Power Pages Deployment Steps

### 1. Create 3 new Web Pages in Power Pages Studio

| Page Name | Partial URL |
|---|---|
| Application Step 1 | `application-step-1` |
| Application Step 2 | `application-step-2` |
| Application Step 3 | `application-step-3` |

### 2. Paste the HTML into each page

Open each web page in the Design Studio, switch to **HTML** source mode (`</>` button), and paste the corresponding `.webpage.copy.html` contents.

### 3. Add Custom JS for Step 3 only

**Advanced** > **Custom JavaScript** > paste `Application Step 3 - Documents and Submit.en-US.customjs.js`

Steps 1 and 2 have their JS inline — no separate file needed.

### 4. Update Navigation URLs

Search for `// IMPORTANT: Replace` in each file (5 instances total) and update the `window.location.href` values to match your actual Power Pages slugs.

### 5. Update Flow URLs (Step 3 JS)

```javascript
const FLOW_A_URL = "/_api/cloudflow/v1.0/trigger/{REPLACE_WITH_FLOW_A_CREATE_SHELL_GUID}";
const FLOW_B_URL = "/_api/cloudflow/v1.0/trigger/{REPLACE_WITH_FLOW_B_ATTACH_FILE_GUID}";
```

Same GUIDs as the original single-page form.

---

## Guard: Missing Session Data

Step 3 checks on load whether Step 1 keys are in `sessionStorage`. If missing, it redirects the user back to Step 1 automatically.

---

## Back Navigation

- **Step 2 → Back**: goes to Step 1; all fields restore from sessionStorage
- **Step 3 → Back**: goes to Step 2; all fields restore from sessionStorage
- File objects cannot be stored in sessionStorage (browser restriction), so users must re-select files if they navigate away from Step 3. This is standard behaviour.
