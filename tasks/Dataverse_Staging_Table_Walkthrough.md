# Walkthrough: Bypassing SharePoint Anonymous Upload Limits with Dataverse Staging

This guide explains how to replace the SharePoint Virtual Table with a standard, low-cost Dataverse table to accept anonymous applicant submissions, and then securely copy that data to SharePoint in the background using Power Automate.

## Phase 1: Create the Dataverse Staging Table
Because anonymous users cannot write to a SharePoint Virtual Table directly, we will use a native Dataverse table as a temporary holding zone (a "Staging" table).

1. In the **Power Pages Design Studio**, navigate to the **Data** workspace on the left menu.
2. Click **+ New Table**.
3. Name it **Application Staging** (or something similar). Ensure it is a standard table, *not* a virtual table.
4. **Create Columns:** Add columns to match the fields in your application form (e.g., Applicant Name, Email Address, Chosen Track, etc.). *Do not enable attachments for this table, as files are handled via your separate custom API script.*
5. **Create a Form:**
   - Under the newly created table, select **Forms** and create a new **Main Form**.
   - Drag and drop your newly created columns onto the canvas.
   - Save and Publish the form. This is the UI layout Power Pages will render to the user.

## Phase 2: Connect Power Pages to the Staging Table
Now, we point your existing application webpage to the new Dataverse form instead of the old Virtual Table form.

1. Go to the **Pages** workspace in the Design Studio.
2. Open your first-step page (e.g., "Clinical Application Form").
3. Select your existing form component (or add a new one if you deleted it) and click **Edit Form**.
4. In the configuration panel:
   - Change the **Table** to your new **Application Staging** table.
   - Change the **Form** to the Main Form you created in Phase 1.
   - Keep the mode as **Insert** (creating a new record).
   - Under the **On Success** tab, ensure the user is redirected to the "Document Upload" page (Step 2).

## Phase 3: Grant Table Permissions (Crucial Step)
Even native Dataverse tables require explicit permission before an anonymous user can save data to them.

1. In the Design Studio, go to the **Set up** workspace (gear icon), then **Table Permissions**.
2. Click **+ New permission**.
3. Name it something like "Allow Anonymous Application Submission".
4. Select the **Application Staging** table.
5. Set the **Access type** to **Global**.
6. Check only the **Create** permission. *(Do not check Read, Update, or Delete to ensure security).*
7. Click **+ Add Roles** and assign the **Anonymous Users** web role.
8. Save the permission.

## Phase 4: Build the Background Automation (Dataverse to SharePoint)
When an applicant submits the form, the row lands in Dataverse safely. We now need a flow to move it to SharePoint so HMC staff can review it on the backend.

1. Go to **Power Automate** (make sure you are in the same environment as your Power Pages site).
2. Create an **Automated Cloud Flow**.
3. Choose the trigger: **"When a row is added, modified or deleted"** (Microsoft Dataverse).
   - **Change type:** Added
   - **Table name:** Application Staging
   - **Scope:** Organization
   - *Important:* Click the three dots (Advanced Options) on the trigger, look for "Run as," and ensure it is set to **Process Owner** (which is your admin account). If it's left as "Calling User", the flow will fail because it inherits the restricted Anonymous user context.
4. Add an action: **"Create item"** (SharePoint).
   - Select your HMC SharePoint Site and List.
   - Map the dynamic content from the Dataverse trigger (Name, Email, Track, etc.) into the corresponding SharePoint columns.
5. Add a final action: **"Delete a row"** (Microsoft Dataverse).
   - **Table name:** Application Staging
   - **Row ID:** The dynamic `Application Staging` GUID from the trigger.
   - *Why?* Deleting the row immediately after it reaches SharePoint keeps your Dataverse storage virtually at zero, preventing any expensive capacity scaling charges.

## Validation Checklist
- [ ] Submitted a test application while completely logged out (Anonymous/Incognito mode).
- [ ] The "HTTP request was forbidden" error did not appear.
- [ ] User was successfully redirected to Step 2.
- [ ] The Power Automate flow ran successfully.
- [ ] The data appeared in the SharePoint List.
- [ ] The temporary record in Dataverse was successfully deleted.
