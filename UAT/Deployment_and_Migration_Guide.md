# Developer Export Guide: HMC Portal

This document is strictly for the Developer. It covers the instructions on how to package and EXPORT the system prior to handover.

---

## Export Instructions

When you are ready to wrap up your work and send it to the client, you need to package it all into a "Solution".

### 1. Create a Solution Wrapper
1. Go to `make.powerapps.com`. Make sure you are in the correct dev environment at the top right.
2. On the left menu, click **Solutions**.
3. Click **+ New solution**. 
4. Name it `HMC_Portal_System`. Choose a publisher (or create a default one), and click Create.

### 2. Add Everything to the Solution
1. Open your new `HMC_Portal_System` solution.
2. Click **Add existing** > **Site** > Choose the Power Pages website we built.
3. Click **Add existing** > **Automation** > **Cloud flow** > Add all the Power Automate flows involved (Flow A, Flow B, Flow C, Flow 3).
4. Click **Add existing** > **Table** (If we used any Dataverse tables, otherwise skip this).

### 3. Configure Environment Variables (Pre-Export)
Before exporting, you must configure the following Environment Variables in your solution so the client is automatically prompted for them upon import:
1. Inside your `HMC_Portal_System` solution, click **+ New** > **More** > **Environment Variable**.
2. Create the following three variables:
   - **`HR_Manager_Email`**: Data Type `Text`. (Put test email in Default Value, leave Current Value blank).
   - **`HMC_SharePoint_Site`**: Data Type `Data source`, Connector `SharePoint`, Parameter type `Site`.
   - **`HMC_Applications_List`**: Data Type `Data source`, Connector `SharePoint`, Parameter type `List`.
3. Open all your flows (Flow A, B, C, 3) and replace the hardcoded SharePoint dropdowns and HR Email address blocks with these dynamic variables.

### 4. Provide the SharePoint Structure
- The flows rely on a SharePoint list. Since SharePoint lists don't package into Dataverse Solutions natively, you MUST export a blank `.csv` with exactly matching column headers of the SharePoint list (`HMC_Applications.csv`). 

**Column Reference for CSV:**
| Column Name | Type |
|---|---|
| `Title` | Single line of text |
| `FullName` | Single line of text |
| `Mobile` | Single line of text |
| `Email` | Single line of text |
| `PassportNumber` | Single line of text |
| `QID` | Single line of text |
| `Nationality` | Single line of text |
| `InstitutionName` | Single line of text |
| `ExperienceLevel` | Single line of text |
| `YearsOfExperience` | Single line of text |
| `Source` | Single line of text |
| `AvailableFrom` | **Date and Time** |
| `AvailableTo` | **Date and Time** |
| `ReferenceCode` | Single line of text |
| `ApprovalStage` | Single line of text |
| `DocumentsFolder` | **Hyperlink or Picture** |

- You will send this CSV to the client alongside the zip file.

### 5. Export the Package
1. Inside your solution, click **Publish all customizations**.
2. Click **Export solution** at the top.
3. A panel will slide out. Click next. 
4. Important: Export it as **Managed** if this is going straight to their production environment for UAT. Export it as **Unmanaged** ONLY if they have their own developer who intends to edit the code directly.
5. Click Export. It will download a `.zip` file to your computer.
