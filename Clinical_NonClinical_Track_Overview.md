# Clinical and Non-Clinical Attachment Track Overview

Welcome! This document provides an easy-to-understand overview of how the **Clinical and Non-Clinical Attachment Track** works. Recently, we have modernized the process by moving away from manual back-and-forth emails to a streamlined, automated system powered by Microsoft 365 (including Power Pages, SharePoint, Dataverse, and Power Automate).

---

## 🏗️ 1. System Architecture (The Microsoft 365 Ecosystem)

The new system relies on a set of connected Microsoft products that work together seamlessly behind the scenes. Here is a high-level view of how the pieces fit together:

```mermaid
flowchart TD
    %% Define styles
    classDef user fill:#e1f5fe,stroke:#039be5,stroke-width:2px;
    classDef portal fill:#fff3e0,stroke:#fb8c00,stroke-width:2px;
    classDef data fill:#e8f5e9,stroke:#43a047,stroke-width:2px;
    classDef auto fill:#f3e5f5,stroke:#8e24aa,stroke-width:2px;

    %% Nodes
    A([Applicant]) ::: user
    B([L&D / Focal Points]) ::: user
    
    C(Power Pages Portal\nThe Public Facing Website) ::: portal
    
    D[(Dataverse & SharePoint Lists\nThe Secure Database)] ::: data
    
    E{Power Automate\nThe Automation Engine} ::: auto
    
    %% Connections
    A -->|Submits Application & \nUploads Documents| C
    C -->|Stores Data Securely| D
    D -->|Triggers Workflows| E
    E -->|Sends Approvals, \nNotifications, Memos| B
    B -->|Reviews & Updates Status| D
    E -->|Automated Email Updates| A
```

### What do these tools do?
- **Power Pages Portal:** The external website where applicants browse information, fill out their application forms, and upload required documents (like Passports, CVs, and Health Cards) securely.
- **Dataverse & SharePoint Lists:** These act as the secure, digital filing cabinets. When an applicant submits a form, all their data and documents are safely stored here, accessible only to authorized staff.
- **Power Automate:** Think of this as the invisible digital assistant. Once a new application lands in SharePoint/Dataverse, Power Automate takes over—sending email notifications, requesting approvals from the L&D team and Department Focal Points, and updating application statuses automatically.

---

## 👥 2. The Three Key Stakeholders

This system involves three main groups of people interacting to make the program a success:

1. **Applicant (The Candidate):** The individual seeking to join a Clinical or Non-Clinical attachment program to observe or practice at HMC.
2. **L&D Department (Learning & Development):** The central HR administrative team that manages the program, verifies documents, coordinates medical fitness checks, and issues official completion certificates.
3. **Department Focal Point:** The liaison inside the specific hospital department where the applicant wishes to train. They review the applicant's qualifications and approve/reject the attachment based on their department's capacity.

---

## 🚀 3. Minimum Viable Product (MVP) Workflow

The MVP focuses on solving the biggest pain point first: digitizing the application, document collection, and initial approval routing. Integration with the Staff Clinic (Hayakom) will be introduced in a future phase. For the MVP, medical fitness checks are handled outside the automated system once the department approves.

### MVP Process Diagram

```mermaid
sequenceDiagram
    autonumber
    actor App as Applicant
    participant Portal as Power Pages Portal
    participant PA as Power Automate
    participant LD as L&D Department
    participant FP as Department Focal Point

    App->>Portal: Fills Application Form & Uploads Documents
    Portal->>PA: Saves to Dataverse/SharePoint & Triggers Flow
    PA->>LD: Alerts L&D of New Complete Application
    
    Note over LD, PA: Document Verification & Initial Review
    LD->>PA: Submits Memo with L&D Approval (System)
    PA->>FP: Forwards Request to Department Focal Point

    Note over FP: Departmental Review
    FP-->>PA: Approves or Rejects Request
    
    alt If Approved
        PA->>LD: Notifies L&D of Department Approval
        Note over LD, App: (Manual Step) L&D coordinates Medical Check offline
        
        LD->>FP: Coordinates Training Period & Site Access
        FP-->>LD: Confirms Training Information
        LD->>PA: Issues Final Approval Memo (System)
        PA->>App: Sends Official Approval & Site Access Details
        
    else If Rejected
        PA->>App: Sends Rejection Notice
    end
```

### MVP Process Breakdown:

1. **Submission:** The **Applicant** goes to the **Power Pages Portal**, fills out their digital application, and securely uploads all required documents.
2. **Notification:** **Power Automate** catches the entry in SharePoint/Dataverse and automatically alerts the **L&D Department**.
3. **Initial L&D Review:** The **L&D Department** reviews the submitted documents. Once verified, they update the system, and **Power Automate** routes the request to the **Department Focal Point**.
4. **Departmental Approval:** The **Department Focal Point** reviews the request and submits their approval or rejection through the system.
5. **Medical Fitness (Offline for MVP):** If approved by the department, the **L&D Department** handles the Hayakom medical check scheduling manually outside the system.
6. **Site Access & Final Go-Ahead:** Once confirmed medically fit, **L&D** works with the **Department Focal Point** to arrange site access dates. **L&D** acts in the system to send an automated final approval memo to the **Applicant**.

---

## 🔄 4. The Complete Future Workflow (Post-MVP)

*For reference, below is the full vision of the workflow, including the automated integration with the Staff Clinic (Hayakom) and certificate generation, which will be added in subsequent phases.*

```mermaid
sequenceDiagram
    autonumber
    actor App as Applicant
    participant Portal as Power Pages Portal
    participant PA as Power Automate
    participant LD as L&D Department
    participant FP as Department Focal Point
    participant Clinic as Staff Clinic (Hayakom)

    App->>Portal: Fills Application Form & Uploads Documents
    Portal->>PA: Saves to Dataverse/SharePoint & Triggers Flow
    PA->>LD: Alerts L&D of New Complete Application
    
    Note over LD, PA: Document Verification & Initial Review
    LD->>PA: Submits Memo with L&D Approval
    PA->>FP: Forwards Request to Department Focal Point

    Note over FP: Departmental Review
    FP-->>PA: Approves or Rejects Request
    
    alt If Approved
        PA->>LD: Notifies L&D of Department Approval
        LD->>Clinic: Sends Medical Fitness request to Hayakom (Automated)
        Clinic-->>LD: Returns Medical Fitness Results
        
        alt Medically Fit
            LD->>FP: Coordinates Training Period & Site Access
            FP-->>LD: Confirms Training Information
            LD->>PA: Issues Final Approval Memo
            PA->>App: Sends Official Approval & Site Access Details
            
            Note over App, LD: Training Period Commences & Concludes
            LD->>App: Issues Certificate of Completion & Evaluation
            
        else Medically Unfit
            LD->>PA: Updates Status to Cancelled
            PA->>App: Sends Cancellation Notice
        end
        
    else If Rejected
        PA->>App: Sends Rejection Notice
    end
```

---
*By transitioning to this Microsoft 365 workflow, we eliminate lost emails, provide real-time status updates, and ensure a smooth, professional experience for our trainees and staff alike.*
