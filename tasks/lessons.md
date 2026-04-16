# Lessons Learned

## Power Pages Forms and Data Passing
- **Problem**: Passing data (like email addresses) directly from a standard Power Pages Entity Form to the next page using Local/Session Storage via Custom JS is unreliable because the forms (`{% entityform ... %}`) abstract the inputs and submission events.
- **Solution**: Use backend orchestration (Power Automate). When the form is submitted, trigger a Flow off the Dataverse/SharePoint record creation. Have the Flow send an email to the applicant containing a secure link to the next step, appending necessary variables as URL Query Parameters (e.g., `?email=user@example.com`).
- **Benefit**: Decouples the steps, avoids complex DOM hacking, and allows applicants to securely return to their application later.

## Authentication and Web Roles
- **Problem**: When a form is submitted (or via JS calling `/_api/cloudflow/`), you get the error: "The HTTP request was forbidden with client authentication scheme 'anonymous'".
- **Solution**: This happens because the unauthenticated (anonymous) user lacks permissions in Power Pages. 
  1. For Custom JS calling Power Automate via `/_api/cloudflow/`: You MUST go to the **Power Pages Management App** -> **Web Roles** -> **Anonymous Users** -> **Related** -> **Cloud Flows**, and add your Flow there so anonymous users have the "Invoke Cloud Flow" permission.
  3. For Standard Entity Forms attempting to upload directly to **SharePoint**: This is a core limitation. Power Pages relies on Server-Based SharePoint Integration, which passes the user context. SharePoint *strictly* forbids anonymous users from uploading or modifying documents via this integration, throwing the 403 Forbidden error. **The fix:** You cannot use the standard "Attach File" feature on a basic form for anonymous users if SharePoint is the storage backend. You *must* decouple it into a custom Document Upload page using the Web API + Power Automate method (Scenario 1), where the Flow runs as an authenticated service account to push the files to SharePoint.

## Virtual Tables and Anonymous Users
- **Problem**: When an anonymous user submits a standard Entity Form connected to a **SharePoint Virtual Table**, you get the error: "The HTTP request was forbidden with client authentication scheme 'anonymous'".
- **Solution**: Virtual Tables pass the calling user's secure context (which is anonymous) directly to the target data source (SharePoint). SharePoint's APIs categorically reject direct, unauthenticated "Create" operations. **You cannot have anonymous users submit directly to a SharePoint Virtual Table.**
- **Workaround**: 
  1. Change the Power Pages form to write to a standard, local Dataverse table (e.g., `Application Staging`).
  2. Give the **Anonymous Users** Web Role "Create" permissions to this standard Dataverse table.
  3. Create a Power Automate Flow triggered by "When a row is added" to this staging table. Configure the Flow's "Run as" setting to use the **Process Owner** (your admin connection).
  4. Have this Flow securely create the item in the SharePoint list using your authenticated connection.
  5. *(Optional but recommended to save Dataverse capacity)*: Have the Flow delete the Dataverse record after successfully moving it to SharePoint.
- **Power Pages Flow Integration**: When using `shell.ajaxSafePost` to trigger a Power Automate flow with the 'When Power Pages calls a flow' trigger, defining standard text inputs often causes an 'Expected Object but got String' schema error. To fix this, always pass the entire data object serialized as a string into a single text parameter named `eventData` in the Flow.

## Parsing Power Automate Responses in JS
- **Problem**: When a Flow responds via the "Respond to a Power Pages or PowerApp" action, the JavaScript client might fail to extract properties (like `itemId`) even if the Flow ran perfectly, causing downstream steps to break.
- **Solution**: Always use robust extraction in the client JavaScript. Power Automate might return variables with capitalized initials (e.g., `ItemId` instead of `itemId`), and Power Pages may sometimes double-stringify the JSON response depending on the trigger used. 
- **Pattern**: 
```javascript
  let result = typeof response === 'string' ? JSON.parse(response) : response;
  if (typeof result === 'string') { try { result = JSON.parse(result); } catch(e) {} }
  const itemId = result.itemId || result.ItemId || result.id || null;
```

## Referencing Trigger Inputs in Power Automate Expressions
- **Problem**: When using the "When Power Pages calls a flow" trigger, manually typing `triggerBody()?['MyVariableName']` inside an expression (like `base64ToBinary`) returns `Null`.
- **Solution**: Power Automate hides the actual underlying parameter names (e.g. `text_1`, `text_2`). `MyVariableName` is just the UI display title. You must let the UI generate the reference for you.
- **Pattern**: When you need an input variable inside a function like `base64ToBinary()`, type the function in the **Expression** tab, leave your cursor between the parentheses `()`, then switch to the **Dynamic content** tab and click your variable. It will inject the true internal name, resulting in something like `base64ToBinary(triggerBody()['text_2'])`.

## Project-Specific Configuration
- **SharePoint List Name**: The central database list where all Application submissions route to is officially named `HMC_Applications_TEST`. Ensure any future flows or documentation respect this exact title to avoid broken mappings.

## UI Safekeeping
- **Problem**: When bulk removing elements like "Navigations" or "Hamburger buttons" from a layout, the structural HTML/CSS (like Flexbox wrappers) can collapse or become unbalanced if trailing closing elements are accidentally removed.
- **Solution**: Always double-check matching `</div>` tags. A flex container like `justify-content: space-between` relies on having valid child components; if the container tag is un-closed, the layout will completely break and hide preserved elements (like logos).

## Code Replacement Precision
- **Problem**: When doing multi-line replacements on HTML/CSS files, trailing closing brackets (like a CSS `@media` query `}`) can be unintentionally removed if the TargetContent range overlaps with them. This causes the compiler/Liquid parser to reach EOF and crash with a `} expected` error.
- **Solution**: Always verify that the final lines of the ReplacementContent explicitly include any closing brackets/tags that existed in the TargetContent, preserving the nested structure perfectly.
