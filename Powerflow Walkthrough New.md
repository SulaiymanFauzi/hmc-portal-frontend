# ⚙️ HMC Portal — Power Automate Flows Walkthrough (New)

> This document supersedes the old walkthrough. It matches the **current JavaScript architecture** exactly — three flows, two of which are API flows called from the browser.

---

## 🏗️ Architecture at a Glance

```
Step 1 & 2 — Personal & Professional Info
  → Collected and held in sessionStorage only. No flow runs yet.

Step 3 — Documents & Submit (user clicks Submit)
  │
  ├─► FLOW A  ──  "Create Application Shell"
  │     Input:   All form text fields (FullName, Email, etc.)
  │     Action:  Creates the SharePoint list item
  │     Action:  Generates a Reference Code (e.g. HMC-K9P2)
  │     Returns: { itemId, referenceCode }
  │
  ├─► FLOW B  ──  "Attach File"  ← called once per uploaded file
  │     Input:   { ItemId, FileName, FileContent (base64) }
  │     Action:  Saves file to SharePoint Document Library
  │     Action:  Updates item's DocumentsFolder link
  │     Returns: { status: "success" }
  │
  ├─► FLOW C  ──  "Send Confirmation Email"  ← called once, after ALL files
  │     Input:   { Email, FullName, ReferenceCode }
  │     Action:  Sends a single confirmation email to the applicant
  │     Returns: { status: "sent" }
  │
  └─► Success screen shows Reference Code to applicant

Home Page — "Check My Status" widget
  │
  └─► FLOW 3  ──  "Status Lookup"
        Input:   { ReferenceCode }
        Action:  Looks up item in SharePoint
        Returns: { status, applicantName, approvalStage, message }
```

---

## 🛠️ Prerequisites — SharePoint Setup

Do this before building any flows.

### 1. List: `HMC_Applications`

| Column Name | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built-in. Store Email here. |
| `FullName` | Single line of text | |
| `Mobile` | Single line of text | |
| `Email` | Single line of text | |
| `PassportNumber` | Single line of text | |
| `QID` | Single line of text | |
| `Nationality` | Single line of text | |
| `InstitutionName` | Single line of text | |
| `ExperienceLevel` | Single line of text | Student / Fresh Graduate / Professional |
| `YearsOfExperience` | Single line of text | |
| `Source` | Single line of text | |
| `AvailableFrom` | Date and Time | |
| `AvailableTo` | Date and Time | |
| `ReferenceCode` | Single line of text | ⚠️ Set **Enforce unique values: Yes** |
| `ApprovalStage` | Single line of text | Default: `New Application` |
| `DocumentsFolder` | Hyperlink or Picture | Will auto-populate via Flow B |

### 2. Document Library: `Applicant Documents`

Create a new **Document Library** (not a list) named exactly **`Applicant Documents`**.  
Flow B will automatically create a per-applicant subfolder named after their email address.

---

## Flow A — Create Application Shell

*This is the first flow called on submit. It stores the form data in SharePoint and sends back the `itemId` and `referenceCode` that the browser needs to run Flow B.*

### Step 1 — Create the Flow (from Power Pages Studio)

> ⚠️ Always create portal API flows from **inside Power Pages Studio**, not from make.powerautomate.com directly. The trigger must be set up for anonymous users.

1. Open **Power Pages Design Studio**
2. Left sidebar → **Set up** → **Cloud flows**
3. Click **+ Add cloud flow** → **+ Create new flow**
4. Power Automate opens with **"When Power Pages calls a flow"** already selected ✅
5. Rename the flow: `HMC Portal - A. Create Application Shell`

### Step 2 — Add Trigger Inputs

In the trigger card, click **+ Add an input** → select **Text** for *each* of the following fields, exactly as named:

| # | Title |
|---|---|
| 1 | `FullName` |
| 2 | `Mobile` |
| 3 | `Email` |
| 4 | `PassportNumber` |
| 5 | `QID` |
| 6 | `Nationality` |
| 7 | `InstitutionName` |
| 8 | `ExperienceLevel` |
| 9 | `YearsOfExperience` |
| 10 | `Source` |
| 11 | `AvailableFrom` |
| 12 | `AvailableTo` |

The JavaScript sends a flat object with these exact keys inside the `eventData` payload, which the Power Pages proxy unpacks automatically and maps to these explicit trigger inputs. **There is no need for a Parse JSON step.**

### Step 3 — Generate the Reference Code

Add action: **Data Operations → Compose**

- Click inside **Inputs** → switch to the **Expression** tab → paste this exactly:
  ```
  concat('HMC-', toUpper(substring(guid(), 0, 4)))
  ```
  Click **OK**. Example output: `HMC-K9P2`

### Step 4 — Create the SharePoint List Item

Add action: **SharePoint → Create item**

- **Site Address:** Your SharePoint site
- **List Name:** `HMC_Applications`

Map every field using **dynamic content** directly from the trigger inputs:

| SharePoint Column | Dynamic Content / Value |
|---|---|
| Title | `Email` |
| FullName | `FullName` |
| Mobile | `Mobile` |
| Email | `Email` |
| PassportNumber | `PassportNumber` |
| QID | `QID` |
| Nationality | `Nationality` |
| InstitutionName | `InstitutionName` |
| ExperienceLevel | `ExperienceLevel` |
| YearsOfExperience | `YearsOfExperience` |
| Source | `Source` |
| AvailableFrom | `AvailableFrom` |
| AvailableTo | `AvailableTo` |
| ReferenceCode | `Outputs` ← from the **Compose** action (Step 3) |
| ApprovalStage | `New Application` ← type this as a static value |

### Step 5 — Respond to Power Pages

Add action: **Power Pages → Respond to a Power Pages or PowerApp**

- **Status Code:** `200`
- Click **+ Add an output** → **Text** — add both of the following:

| Output Name | Expression (paste in Expression tab) |
|---|---|
| `itemId` | `outputs('Create_item')?['body/ID']` |
| `referenceCode` | `outputs('Compose')` |

> ⚠️ The JS at line 315 reads `shellResult.itemId` and `shellResult.referenceCode` from this response. The names must match **exactly** — case-sensitive.

### Step 6 — Wire the GUID

1. **Save** the flow → **Turn it on**
2. In Power Pages Studio → Cloud flows → confirm it appears
3. Click the flow → copy the **GUID** from the trigger URL  
   *(it's the string between `/trigger/` and `/run` in the URL)*
4. Open `Application Step 3 - Documents and Submit.en-US.customjs.js`
5. **Line 17** — replace the placeholder:

```js
// BEFORE
const FLOW_A_URL = "/_api/cloudflow/v1.0/trigger/{REPLACE_WITH_FLOW_A_CREATE_SHELL_GUID}";

// AFTER
const FLOW_A_URL = "/_api/cloudflow/v1.0/trigger/YOUR-FLOW-A-GUID-HERE";
```

---

## Flow B — Attach File

*Called once per uploaded file (could be called up to ~12 times for a full submission). Receives a single file as base64, saves it to the Document Library, and updates the SharePoint item's folder link.*

### Step 1 — Create the Flow

Power Pages Studio → Set up → Cloud flows → **+ Add cloud flow** → **+ Create new flow**

Rename to: `HMC Portal - B. Attach File`

### Step 2 — Add Trigger Inputs

Click **+ Add an input** → select **Text** for *each* of the following fields exactly as named:

| # | Title |
|---|---|
| 1 | `ItemId` |
| 2 | `FileName` |
| 3 | `FileContent` |

> ⚠️ For Flow B, all inputs are text, even `ItemId`. Flow dynamically converts `ItemId` to an integer when querying SharePoint.

### Step 3 — Get the Existing SharePoint Item

Add action: **SharePoint → Get item**

- **Site Address:** Your SharePoint site
- **List Name:** `HMC_Applications`
- **Id:** `ItemId` ← dynamic content directly from the Trigger

*This retrieves the applicant's email so we can build the folder path.*

### Step 4 — Save the File to SharePoint

Add action: **SharePoint → Create file**

- **Site Address:** Your SharePoint site
- **Folder Path:** Switch to Expression tab and type:
  ```
  concat('/Applicant Documents/', outputs('Get_item')?['body/Email'])
  ```
- **File Name:** `FileName` ← dynamic content from the Trigger
- **File Content:** 
  1. Click inside the **File Content** field.
  2. Switch to the **Expression** tab and type `base64ToBinary()` (leave your cursor between the parentheses).
  3. Switch back to the **Dynamic content** tab and click the **FileContent** trigger variable.
  4. It should automatically insert the correct dynamic reference, looking something like this: `base64ToBinary(triggerBody()['text_2'])`. Note that `text_2` (or similar) is the internal name Power Automate uses for your 3rd trigger input.
  5. Click **OK**.

> The subfolder is created automatically if it doesn't exist yet — no pre-setup needed.

### Step 5 — Update the Item's Folder Link

Add action: **SharePoint → Update item**

- **Site Address:** Your SharePoint site
- **List Name:** `HMC_Applications`
- **Id:** `ItemId` ← from the Trigger
- **Title:** `Title` ← from the **Get item** output *(required field — must be re-populated)*
- **DocumentsFolder — Url:** Switch to Expression tab:
  ```
  concat('https://[TENANT].sharepoint.com/sites/[SITE]/Applicant Documents/', outputs('Get_item')?['body/Email'])
  ```
  Replace `[TENANT]` and `[SITE]` with your actual values.

### Step 6 — Respond to Power Pages

Add action: **Power Pages → Respond to a Power Pages or PowerApp**

- **Status Code:** `200`
- Add one **Text** output:

| Output Name | Value |
|---|---|
| `status` | `success` ← static text |

### Step 7 — Wire the GUID

1. Save → Turn on → Register in Power Pages Studio
2. Copy the GUID from the trigger URL
3. **Line 18** of `Application Step 3 - Documents and Submit.en-US.customjs.js`:

```js
// BEFORE
const FLOW_B_URL = "/_api/cloudflow/v1.0/trigger/{REPLACE_WITH_FLOW_B_ATTACH_FILE_GUID}";

// AFTER
const FLOW_B_URL = "/_api/cloudflow/v1.0/trigger/YOUR-FLOW-B-GUID-HERE";
```

---

## Flow C — Send Confirmation Email

*Called once by the browser after all files have finished uploading. Sends a single, polished confirmation email to the applicant containing their Reference Code.*

### Step 1 — Create the Flow

Power Pages Studio → Set up → Cloud flows → **+ Add cloud flow** → **+ Create new flow**

Rename to: `HMC Portal - C. Send Confirmation Email`

### Step 2 — Add Trigger Inputs

Click **+ Add an input** → select **Text** for *each* of the following fields exactly as named:

| # | Title |
|---|---|
| 1 | `Email` |
| 2 | `FullName` |
| 3 | `ReferenceCode` |

### Step 3 — Send the Email

Add action: **Office 365 Outlook → Send an email (V2)**

- **To:** `Email` ← dynamic content directly from the Trigger
- **Subject:** `HMC Training Application — Submission Confirmed`
- **Body** *(switch to HTML mode)*:

```html
<p>Dear <strong>[FullName]</strong>,</p>

<p>Thank you for submitting your HMC Training Application. We have successfully received your application and all uploaded documents.</p>

<p><strong>Your Reference Code: <span style="color:#003C71;">[ReferenceCode]</span></strong></p>

<p>Please save this code — you can use it at any time to check your application status on the HMC portal home page.</p>

<p>Our team will review your application and be in touch with next steps.</p>

<p>Regards,<br>HMC Learning &amp; Development</p>
```

> Replace `[FullName]` and `[ReferenceCode]` with the dynamic content tokens from Parse JSON.

### Step 4 (Cont.) — Notify HR Manager

Add a **second** email action immediately after Step 3 (before the Respond step).

Add action: **Office 365 Outlook → Send an email (V2)**

> ⚠️ **UAT HANDOVER TODO:** The `To` address below is hardcoded to a test email for local development. **Before handing over for UAT, replace it with the real HR manager's email address.**

- **To:** `ahmadisnotthebest@gmail.com` ← *🔴 REPLACE WITH HR MANAGER EMAIL BEFORE UAT*
- **Subject:** `[New Application] [ReferenceCode] — [FullName]`
  - Switch to Expression tab: `concat('[New Application] ', triggerBody()?['ReferenceCode'], ' — ', triggerBody()?['FullName'])`
- **Body** *(switch to HTML mode)*:

```html
<p>A new training application has been submitted and is ready for review.</p>

<table style="border-collapse:collapse; font-family:Arial, sans-serif; font-size:14px;">
  <tr><td style="padding:6px 12px; font-weight:bold; background:#f0f4f8;">Reference Code</td><td style="padding:6px 12px;">[ReferenceCode]</td></tr>
  <tr><td style="padding:6px 12px; font-weight:bold; background:#f0f4f8;">Applicant Name</td><td style="padding:6px 12px;">[FullName]</td></tr>
  <tr><td style="padding:6px 12px; font-weight:bold; background:#f0f4f8;">Email</td><td style="padding:6px 12px;">[Email]</td></tr>
</table>

<p>Please log in to the HMC SharePoint list to review the full application and uploaded documents.</p>

<p>— HMC Portal (automated notification)</p>
```

> Replace `[ReferenceCode]`, `[FullName]`, and `[Email]` with the dynamic content tokens directly from the Trigger.

### Step 5 — Respond to Power Pages

Add action: **Power Pages → Respond to a Power Pages or PowerApp**

- **Status Code:** `200`
- Add one **Text** output:

| Output Name | Value |
|---|---|
| `status` | `sent` ← static text |

### Step 6 — Wire the GUID

1. Save → Turn on → Register in Power Pages Studio
2. Copy the GUID from the trigger URL
3. **Line 19** of `Application Step 3 - Documents and Submit.en-US.customjs.js`:

```js
// BEFORE
const FLOW_C_URL = "/_api/cloudflow/v1.0/trigger/{REPLACE_WITH_FLOW_C_CONFIRM_EMAIL_GUID}";

// AFTER
const FLOW_C_URL = "/_api/cloudflow/v1.0/trigger/YOUR-FLOW-C-GUID-HERE";
```

> ⚠️ The JS calls Flow C **after all files finish uploading**, so the email is only sent on a complete submission. If the email flow fails, the success screen still appears — the error is logged to the console but does not block the applicant.

---

## Flow 3 — Status Lookup

*Powers the "Check My Status" widget on the Home page. Anonymous users enter their Reference Code and this flow returns their live application stage.*

> 📍 **Home Page Integration:** The widget is already built into `Home.en-US.webpage.copy.html` — an input field and "Check Status" button sit inline with the "Start Application" button in the hero section. The JS handler in `Home.en-US.customjs.js` (line 62) calls this flow via `shell.ajaxSafePost` and renders the result card below the hero buttons.

### Step 1 — Create the Flow

Power Pages Studio → Set up → Cloud flows → **+ Add cloud flow** → **+ Create new flow**

Rename to: `HMC Portal - 3. Status Lookup`

### Step 2 — Add Trigger Inputs

Click **+ Add an input** → select **Text** for the following field, exactly as named:

| # | Title |
|---|---|
| 1 | `ReferenceCode` |

### Step 3 — Look Up the Application

Add action: **SharePoint → Get items**

- **Site Address:** Your SharePoint site
- **List Name:** `HMC_Applications`
- **Filter Query:**
  ```
  ReferenceCode eq '@{triggerBody()?['ReferenceCode']}'
  ```
  *(The single quotes wrapping the expression are required for OData text filtering)*
- **Top Count:** `1`

### Step 4 — Branch on the Result

Add action: **Control → Condition**

- **Left side** (Expression): `length(body('Get_items')?['value'])`
- **Operator:** `is greater than`
- **Right side:** `0`

---

#### ✅ If Yes — Application Found

Add action: **Power Pages → Respond to a Power Pages or PowerApp**

- **Status Code:** `200`
- Add four **Text** outputs:

| Output Name | Value / Expression |
|---|---|
| `status` | `found` ← static |
| `applicantName` | Expression: `first(outputs('Get_items')?['body/value'])?['FullName']` |
| `approvalStage` | Expression: `first(outputs('Get_items')?['body/value'])?['ApprovalStage']` |
| `message` | `Your application is securely stored and pending further updates.` ← static |

> 💡 In the new Power Automate designer, paste expressions **without** the outer `@{ }` wrapper. Just type the raw expression and click OK.

---

#### ❌ If No — Not Found

Add action: **Power Pages → Respond to a Power Pages or PowerApp**

- **Status Code:** `200`
- Add the **exact same four outputs** with blank/static fallback values:

| Output Name | Value |
|---|---|
| `status` | `not_found` |
| `applicantName` | *(leave blank)* |
| `approvalStage` | *(leave blank)* |
| `message` | *(leave blank)* |

> ⚠️ Both branches **must define the exact same output names**. Power Automate will not save if the schemas differ.

---

### Step 6 — Wire the GUID

The Home page JS already has a GUID wired at line 79 of `Home/Home.en-US.customjs.js`:

```js
const _url = "/_api/cloudflow/v1.0/trigger/f8e7bd72-2520-f111-88b2-6045bd569497";
```

If you're rebuilding from scratch, copy your new flow's GUID and replace that value.  
If the existing flow is still live and working, no change is needed.

---

## ✅ Final Checklist

| # | Task | Done |
|---|---|---|
| 1 | `HMC_Applications` list created with all columns above | ☐ |
| 2 | `Applicant Documents` Document Library created | ☐ |
| 3 | **Flow A** built, saved, and turned on | ☐ |
| 4 | Flow A registered in Power Pages Studio | ☐ |
| 5 | Flow A GUID pasted into `customjs.js` **line 17** | ☐ |
| 6 | **Flow B** built, saved, and turned on | ☐ |
| 7 | Flow B registered in Power Pages Studio | ☐ |
| 8 | Flow B GUID pasted into `customjs.js` **line 18** | ☐ |
| 9 | **Flow C** built, saved, and turned on | ☐ |
| 10 | Flow C registered in Power Pages Studio | ☐ |
| 11 | Flow C GUID pasted into `customjs.js` **line 19** | ☐ |
| 12 | **Flow 3** built, saved, and turned on | ☐ |
| 13 | Flow 3 registered in Power Pages Studio | ☐ |
| 14 | Flow 3 GUID confirmed in `Home.en-US.customjs.js` **line 79** | ☐ |
| 15 | End-to-end test: Submit a test application, verify all 4 flows run | ☐ |
| 16 | Verify files appear in SharePoint under correct email subfolder | ☐ |
| 17 | Verify Reference Code is returned and displayed on success screen | ☐ |
| 18 | Verify confirmation email is received with correct Reference Code | ☐ |
| 19 | Verify status check on Home page returns correct approval stage | ☐ |
