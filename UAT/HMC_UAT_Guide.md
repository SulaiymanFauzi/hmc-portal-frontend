# HMC Portal - Installation & UAT Guide

Welcome! This guide serves as the master document for the HMC Team. It will walk you through exactly how to install the new Training Application system, and then how to immediately test it to ensure everything is working perfectly.

You don't need any high-level technical experience—everything is written step-by-step!

---

## PART 1: Installing the System (Import)

Don't worry, installing this system into your own environment is like putting together a piece of IKEA furniture. You should have received two items from the dev team:
1. An Excel/CSV file called `HMC_Applications.csv`
2. A zipped folder ending in `.zip`

### Step 1: Set up your Database (SharePoint)
Our system needs two places in your SharePoint to store data: a **List** (for the application text) and a **Document Library** (for the uploaded files).

**A. Create the List**
1. Go to your company's Office 365, and open **SharePoint**.
2. Go to the site where you want the applications to live.
3. Click the **+ New** button near the top left, and click **List**.
4. A box will pop up. Choose **From CSV**.
5. Click **Upload file** and select the `HMC_Applications.csv` file we sent you. Click Next. 
6. Name the list EXACTLY: `HMC_Applications_TEST` (for testing) or `HMC_Applications` (for real use) and click **Create**.

> **[IMAGE: SharePoint List Creation Screen]**

7. **Crucial Column Check:** Verify that the following columns were created with the correct types. If you create it manually instead of from CSV, use this table:

| Column Name | Type | Notes |
|---|---|---|
| `Title` | Single line of text | Built-in. Store Applicant Email here. |
| `FullName` | Single line of text | |
| `Mobile` | Single line of text | |
| `Email` | Single line of text | |
| `PassportNumber` | Single line of text | |
| `QID` | Single line of text | Optional |
| `Nationality` | Single line of text | |
| `InstitutionName` | Single line of text | |
| `ExperienceLevel` | Single line of text | |
| `YearsOfExperience` | Single line of text | |
| `Source` | Single line of text | |
| `AvailableFrom` | **Date and Time** | |
| `AvailableTo` | **Date and Time** | |
| `ReferenceCode` | Single line of text | ⚠️ Set **Enforce unique values: Yes** |
| `ApprovalStage` | Single line of text | Default: `New Application` |
| `DocumentsFolder` | **Hyperlink or Picture** | |


**B. Create the Document Library**
1. Go back to the SharePoint site home page.
2. Click the **+ New** button and this time click **Document library**.
3. Name it EXACTLY: `Applicant Documents` and click **Create**. 
*(The robots will automatically organize files into subfolders in this library later!)*

### Step 2: Import the System (and Fix the Plugs)
Now we upload the actual website and robots. During this process, a wizard will ask you to map the system to your company.
1. Go to your Power Apps center: `make.powerapps.com`.
2. Look at the top right corner and make sure you are in your correct environment.
3. On the left side menu, click **Solutions**.
4. At the top, click **Import solution**.
5. A panel opens. Click **Browse** and select that `.zip` file we sent you. Click **Next**.
6. **Connections:** The wizard will ask you to sign in to your SharePoint and Email. Click "Sign in" for both and verify your account. Click Next.
7. **Environment Variables:** The wizard will now ask you three important questions. This connects the robots directly to your setup!
   - *HR_Manager_Email:* Type the actual email address of the HR Manager who should receive alerts.
   - *HMC_SharePoint_Site:* Select your SharePoint site from the dropdown.
   - *HMC_Applications_List:* Select the `HMC_Applications` list from the dropdown.

> **[IMAGE: Solution Import Wizard — Filling in Environment Variables]**

8. Click **Import**.
9. *Go get a cup of coffee. This takes about 5 to 10 minutes. Wait for the green success bar at the top!*

### Step 3: Configure Portal Settings (Site Settings)
Now we must link the website to the robots. This requires copying "ID codes" from one screen and pasting them into another.

**A. Open the Portal Management App**
1. Look at the very top of your internet browser (the window you are currently looking at). You will see a small **plus (+)** symbol next to your current tab. **Click that plus (+) symbol** to open a brand new empty page (a "New Tab").
2. In the long white bar at the top of this new page, type `make.powerapps.com` and press the **Enter** key on your keyboard.
3. On the left-hand side of the screen, find the word **Apps** and click it with your mouse.
4. Look through the list of apps for one named **Portal Management**. **Click the name "Portal Management"** once to open it.
5. On the far left-hand side of this new screen, scroll down until you see the words **Site Settings**. **Click "Site Settings"**.

**B. How to find your Flow ID codes (GUIDs)**
*You will need to go back and forth between your tabs for this!*
1. Go back to your **other tab** where you have the "Power Pages Studio" open (where you saw your website earlier).
2. On the far left menu, click the **Set up** icon (it looks like a gear or a toolbox).
3. Click on the words **Cloud flows**.
4. You will see your 4 flows listed (Flow A, B, C, and 3). 
6. **Click on "Flow A"** once. A panel will slide out from the right.
7. Look for a box labeled **HTTP Request URL**. Inside that box is a very long link. Within that link is a long code of numbers and letters (for example: `f8e7bd72-252a-f121-88b2-6045bd569234`). 

> **[IMAGE: Copying the ID from the HTTP Request URL]**

8. **Highlight that specific code** with your mouse, right-click it, and click **Copy**. 

**C. Paste the codes into the Settings**
1. Switch back to your **Portal Management** tab (the one you opened in Part A).
2. Click the **+ New** button at the top of the screen.
3. Fill in the boxes exactly like this:
   - **Name:** Type `HMC/FlowA_GUID`
   - **Website:** Click the magnifying glass and select your website name.
   - **Value:** Right-click inside this box and click **Paste** (this puts in the code you just copied).
4. Click the **Save & Close** button at the top.
5. **Repeat these steps** for Flow B, Flow C, and Flow 3 using the names below:
   - `HMC/FlowB_GUID`
   - `HMC/FlowC_GUID`
   - `HMC/Flow3_GUID`
   - `HMC/MaxFileUploadMB` (For this one, just type the number `3` in the Value box)
   - `HMC/AllowedExtensions` (For this one, type `pdf,jpg,jpeg,png` in the Value box)
4. Click **Save & Close** for each one. 

> **[IMAGE: Finished Site Settings List in Portal Management]**

### Step 4: Final Security Check (Permissions)
The system is anonymous, so we must explicitly tell Power Pages that "Anonymous Users" are allowed to trigger these specific flows.
1. In **Portal Management**, click **Web Roles** on the left menu.
2. Open the **Anonymous Users** role.
3. Click the **Related** tab at the top -> click **Cloud Flows**.
4. Click **+ Add Existing Cloud Flow**.
5. Search for and add all 4 HMC Flows (A, B, C, and 3). 
6. Click **Add**.

### Step 5: Turn it On!
1. Go to `make.powerapps.com` and click **Power Pages** (or **Sites**) on the bottom left.
2. You should see your brand new website here.
3. Click **Preview** or **Edit** to launch it.
4. You are ready! Proceed to Part 2 below to begin testing!

---

## PART 2: User Acceptance Testing (UAT)

Now that the system is installed, we need to take it for a test drive.

### What you need:
- Open the Excel file `HMC_UAT_Checklist.csv` we provided alongside this guide. You will use it to check off tests as you go.
- A couple of random files on your computer to test the upload system (like a dummy PDF and a standard image file). *Please do not upload real, sensitive ID documents for this test.*

### Phase 1: Test The Application Forms (Front-end)

**1. Go to the Website**
- Open your web browser and go to the link exactly as it launched in Step 4 above.
- Click the button to start a new application.

**2. Test the Enforcers (Validation)**
- On "Step 1", try to click the `Next` button without typing anything. 
- **What should happen:** The website should stop you, highlight the missing mandatory boxes in red, and tell you to fill them in.
- **Your Job:** Check this off as a "Pass" on your Excel list if it stopped you.

**3. Use Dummy Data (But a Real Email!)**
- Now, fill it out. Use fake data for names, but **use an email address you actually have access to** (like your work email). You will need this to test the notification system later!
  - First Name: `Testy`
  - Last Name: `McTesterson`
  - Email: `your.real.email@hmc.com` (So you receive the test email)
- Click `Next` and make sure it takes you to Step 2.
- Do exactly the same thing on Step 2. Try to skip, get stopped, fill in fake data, and proceed.

### Phase 2: Test File Uploads

**4. Upload your dummy files**
- On Step 3 (The Document Upload page), try to upload your dummy PDF or image.
- **Bonus Test:** Try uploading a file that we don't allow, like a video file (`.mp4`) or a program (`.exe`). The system should block it and show an error.

**5. Hit Submit!**
- Once your correct dummy files are uploaded, click `Submit`.
- **What should happen:** A "Please wait" box should appear. The website should NOT ask "Are you sure you want to leave this page?" in an ugly browser popup.
- Finally, you should land on a beautiful Confirmation Page telling you that you are done.

> **[IMAGE: Successful Application Confirmation Page]**

### Phase 3: Test Tracking & Backend

**6. Copy your Reference Code**
- On the Confirmation Page, you will see a unique Reference Code (e.g. `APP-12345`). 
- Click the little "Copy" button next to it. Try pasting it into Notepad or Word to make sure the copy button worked.

**7. Check Application Status**
- Go back to the "Home" page of the website.
- Find the "Check Status" box.
- Paste your Reference Code in and click the button. 
- **What should happen:** It should successfully look up your record and tell you it's "Submitted".

> **[IMAGE: Status Lookup Result Widget on Home Page]**

**8. The Ultimate Check (The SharePoint Backend)**
- Now, open another tab and go to your company SharePoint site.
- Find the list called `HMC_Applications_TEST`. Look for the row that has your fake name (`Testy McTesterson`).
- **What should happen:** All the data you typed should be perfectly recorded in the columns, and there should be a folder link under the `DocumentsFolder` column.
- Next, check the **Applicant Documents** document library on SharePoint.
- **What should happen:** There should be a subfolder named exactly after the email address you entered, and inside it should be all the dummy files you uploaded!

> **[IMAGE: Subfolder with Uploaded Files in SharePoint]**

### Phase 4: Test Notifications (Email)

**9. Check your own Email (Applicant Notification)**
- Open the email inbox for the address you typed into "Step 1".
- **What should happen:** You must receive an automated confirmation email titled "HMC Training Application — Submission Confirmed" containing your exact Reference Code.

**10. Check the HR Manager Alert**
- Ask the person running the UAT testing to check the designated "HR Manager" inbox.
- **What should happen:** The HR team should have received an automated alert email saying a new application was submitted, listing your fake name and Reference Code.

---

### Finished! 
Did everything work? Make sure all rows on your Excel checklist say "Pass". If anything acted weird, write down what happened in the "Tester Notes" column of the Excel file and send it back to the tech team!
