// ============================================================
// HMC TRAINING APPLICATION — STEP 3 CUSTOM JS
// Paste into: Power Pages > Web Pages > application-step-3
//             > Advanced > Custom JavaScript
// ============================================================

$(document).ready(function () {
    console.log("HMC Step 3 — Adaptive Document Upload — Initializing...");
    initStep3();
});

// ============================================
// CONFIGURATION (Dynamically controlled via Site Settings)
// ============================================

const FLOW_A_URL = `/_api/cloudflow/v1.0/trigger/${window.HMC_Config.FlowA}`;
const FLOW_B_URL = `/_api/cloudflow/v1.0/trigger/${window.HMC_Config.FlowB}`;
const FLOW_C_URL = `/_api/cloudflow/v1.0/trigger/${window.HMC_Config.FlowC}`;

const MAX_FILE_SIZE_MB = window.HMC_Config.MaxFileMB || 3;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_EXTENSIONS = window.HMC_Config.AllowedExt 
    ? window.HMC_Config.AllowedExt.split(',').map(e => '.' + e.trim().replace(/^\./, '').toLowerCase()) 
    : ['.pdf', '.jpg', '.jpeg', '.png'];

// Master list of all possible upload fields (used for filesData init & listener setup)
const ALL_UPLOAD_FIELDS = [
    'universityCertificate', 'universityLetter', 'transcript',
    'qchpApproval', 'practiceLicense', 'healthCard',
    'passport', 'residentPermit', 'qid',
    'cv', 'experienceLetters',
    'ndaForm', 'medicalFitness', 'personalPhoto', 'mothersQid'
];

// Track selected files (keyed by field id)
let filesData = {};
ALL_UPLOAD_FIELDS.forEach(id => { filesData[id] = null; });

// ============================================
// ADAPTIVE DOCUMENT CONFIGURATION
// Returns per-field rules based on experience level
// ============================================

function getApplicantConfig(experienceLevel) {
    const isStudent = experienceLevel === 'Student';
    const isProfessional = experienceLevel === 'Professional';
    // Fresh Graduate is the default / fallback

    return {
        // ── Group 1: Identity & Personal ──
        passport: { visible: true, required: true, label: 'Passport' },
        personalPhoto: { visible: true, required: true, label: 'Personal Photo' },
        residentPermit: { visible: true, required: false, label: 'Resident Permit' },
        qid: { visible: true, required: false, label: 'Qatar ID (QID) Copy' },
        mothersQid: { visible: true, required: false, label: "Mother's QID" },

        // ── Group 2: Academic ──
        universityCertificate: {
            visible: true,
            required: true,
            label: isStudent ? 'Proof of Enrolment / University Certificate'
                : 'University Certificate'
        },
        universityLetter: {
            visible: isStudent,
            required: isStudent,
            label: 'University Letter'
        },
        transcript: {
            visible: !isProfessional,
            required: false,
            label: 'Academic Transcript'
        },

        // ── Group 3: Professional & Clinical ──
        qchpApproval: { visible: true, required: false, label: 'QCHP Approval' },
        practiceLicense: { visible: !isStudent, required: false, label: 'Practice License' },
        healthCard: { visible: true, required: false, label: 'Health Card' },
        cv: { visible: true, required: false, label: 'CV / Resume' },
        experienceLetters: { visible: true, required: false, label: 'Experience Letters' },

        // ── Group 4: Required Forms ──
        medicalFitness: { visible: true, required: true, label: 'Medical Fitness Form' },
        ndaForm: { visible: true, required: true, label: 'NDA Form' }
    };
}

// ============================================
// INITIALIZATION
// ============================================

function initStep3() {

    // ── Guard: redirect to Step 1 if session data is missing ──
    const requiredKeys = ['hmc_fieldFullName', 'hmc_fieldEmail', 'hmc_fieldInstitution'];
    const missingData = requiredKeys.some(k => !sessionStorage.getItem(k));
    if (missingData) {
        console.warn('HMC: Session data missing — redirecting to Step 1.');
        // IMPORTANT: Replace with actual Step 1 URL
        window.location.href = '/application-step-1';
        return;
    }

    // ── Read experience level from sessionStorage ──
    const experienceLevel = sessionStorage.getItem('hmc_fieldExperience') || 'Fresh Graduate';
    const config = getApplicantConfig(experienceLevel);

    // ── Apply adaptive UI ──
    applyAdaptiveUI(config, experienceLevel);

    // ── Render applicant type banner ──
    renderApplicantBanner(experienceLevel, config);

    // ── File input listeners (all fields, even hidden — no-op since hidden) ──
    ALL_UPLOAD_FIELDS.forEach(fieldId => {
        $(`#${fieldId}Input`).on('change', function () {
            handleFileSelect(this, fieldId);
        });
    });

    // Custom upload button → trigger hidden input
    $('.custom-file-label').on('click', function (e) {
        e.preventDefault();
        $('#' + $(this).attr('for')).click();
    });

    // ── Submit ──
    $('#submitBtn').on('click', function (e) {
        e.preventDefault();
        submitApplication(config);
    });

    // ── Back button ──
    window.goBack = function () {
        // IMPORTANT: Replace with actual Step 2 URL
        window.location.href = '/application-step-2';
    };

    // ── Warn on page leave while uploading ──
    window._isUploading = false;
    $(window).on('beforeunload', function (e) {
        if (window._isUploading) {
            e.preventDefault();
            e.returnValue = '';
            return 'Your application is still uploading. Are you sure you want to leave?';
        }
    });
}

// ============================================
// ADAPTIVE UI
// ============================================

function applyAdaptiveUI(config, experienceLevel) {
    Object.entries(config).forEach(([fieldId, fieldConfig]) => {
        const $block = $(`#block-${fieldId}`);
        if (!$block.length) return;

        // Hide block if not visible for this applicant type
        if (!fieldConfig.visible) {
            $block.hide();
            return;
        }

        // Update required/optional badge
        const $badge = $block.find('.required-badge, .optional-badge');
        if ($badge.length) {
            if (fieldConfig.required) {
                $badge.removeClass('optional-badge').addClass('required-badge').text('Required');
            }
        }
    });

    // Update University Certificate label and description for Students
    if (experienceLevel === 'Student') {
        $('#univCertLabel').text('Proof of Enrolment / University Certificate');
        $('#univCertDesc').text('A copy of your university certificate, degree, or official proof of enrolment.');
    }
}

function renderApplicantBanner(experienceLevel, config) {
    const requiredCount = Object.values(config).filter(c => c.visible && c.required).length;
    const totalVisible = Object.values(config).filter(c => c.visible).length;

    const icons = {
        'Student': '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 10 3 12 0v-5"></path></svg>',
        'Fresh Graduate': '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
        'Professional': '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>'
    };
    const icon = icons[experienceLevel] || '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    const html = `
        <div class="hmc-applicant-banner">
            <span style="display:flex; align-items:center; justify-content:center; color: var(--hmc-navy);">${icon}</span>
            <div>
                Showing <strong>${totalVisible} documents</strong> for
                <span class="appl-tag">${experienceLevel}</span>
            </div>
        </div>`;

    $('#applicantTypeBanner').html(html);
}

// ============================================
// FILE HANDLING
// ============================================

function handleFileSelect(input, fieldId) {
    const files = input.files;
    if (!files.length) return;

    const file = files[0];

    if (file.size > MAX_FILE_SIZE_BYTES) {
        alert(`"${file.name}" exceeds the ${MAX_FILE_SIZE_MB} MB limit. Please compress it and try again.`);
        input.value = '';
        return;
    }

    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        alert(`File type "${ext}" is not supported. Please upload PDF, JPG, or PNG.`);
        input.value = '';
        return;
    }

    filesData[fieldId] = file;
    displayFileStatus(fieldId, file);
    input.value = '';
}

function displayFileStatus(fieldId, file) {
    const $list = $(`#${fieldId}FileList`);
    const sizeKB = (file.size / 1024).toFixed(1);
    $list.empty().append($('<span>').html(`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px;"><polyline points="20 6 9 17 4 12"/></svg> ${file.name} (${sizeKB} KB)`));
}

// ============================================
// VALIDATION
// ============================================

function validateStep3(config) {
    const errors = [];

    // Verify critical session data exists
    const sessionCheck = {
        'hmc_fieldFullName': 'Full Name (Step 1)',
        'hmc_fieldEmail': 'Email Address (Step 1)',
        'hmc_fieldInstitution': 'Institution (Step 2)'
    };
    Object.entries(sessionCheck).forEach(([key, label]) => {
        if (!sessionStorage.getItem(key)) {
            errors.push(`${label} — please go back and complete this field`);
        }
    });

    // Required document uploads (per applicant type)
    Object.entries(config).forEach(([fieldId, fieldConfig]) => {
        if (fieldConfig.visible && fieldConfig.required && !filesData[fieldId]) {
            errors.push(`${fieldConfig.label} (document)`);
        }
    });

    if (errors.length > 0) {
        alert('Please complete the following before submitting:\n\n• ' + errors.join('\n• '));
        return false;
    }
    return true;
}

// ============================================
// READ FROM SESSIONSTORAGE
// ============================================

function buildTextPayload() {
    const get = key => sessionStorage.getItem('hmc_' + key) || '';
    return {
        FullName: get('fieldFullName'),
        Mobile: get('fieldMobile'),
        Email: get('fieldEmail'),
        PassportNumber: get('fieldPassport'),
        QID: get('fieldQID'),
        Nationality: get('fieldNationality'),
        InstitutionName: get('fieldInstitution'),
        ExperienceLevel: get('fieldExperience'),
        YearsOfExperience: get('fieldYearsExp'),
        Source: get('fieldSource'),
        AvailableFrom: get('fieldAvailableFrom'),
        AvailableTo: get('fieldAvailableTo')
    };
}

// ============================================
// SUBMISSION
// ============================================

async function submitApplication(config) {
    if (!validateStep3(config)) return;

    window._isUploading = true;
    const $submitBtn = $('#submitBtn').prop('disabled', true);

    // Only upload files that were actually selected
    const selectedFiles = ALL_UPLOAD_FIELDS
        .filter(id => filesData[id] !== null)
        .map(id => ({ id, label: config[id] ? config[id].label : id }));

    buildProgressModal(selectedFiles);
    showProgressModal();

    try {
        // ── STEP 1: Create Application Shell ──
        updateProgressStep('create-shell', 'active');
        const shellResponse = await callFlow(FLOW_A_URL, buildTextPayload());
        let shellResult = typeof shellResponse === 'string'
            ? JSON.parse(shellResponse) : shellResponse;

        // Handle double-stringified JSON which can happen with Power Pages responses
        if (typeof shellResult === 'string') {
            try { shellResult = JSON.parse(shellResult); } catch (e) { }
        }

        // Robustly look for the ID and Reference Code with various casings
        const itemId = shellResult.itemid || shellResult.itemId || shellResult.ItemId || shellResult.id || shellResult.ID || (shellResult.d && shellResult.d.itemId) || null;
        const referenceCode = shellResult.referencecode || shellResult.ReferenceCode || shellResult.referencecode || 'N/A';

        if (!itemId) {
            console.error('Failed to create application record. Flow response missing itemId. Response received:', shellResult);
            throw new Error('Failed to create application record. Please try again.');
        }

        updateProgressStep('create-shell', 'done');

        // ── STEP 2: Upload each selected file ──
        const failedFiles = [];

        for (const field of selectedFiles) {
            const stepId = `file-${field.id}`;
            updateProgressStep(stepId, 'active');

            try {
                await uploadFile(field, itemId);
                updateProgressStep(stepId, 'done');
            } catch (err) {
                console.error(`Upload failed for ${field.label}:`, err);
                // Retry once
                try {
                    await uploadFile(field, itemId);
                    updateProgressStep(stepId, 'done');
                } catch (retryErr) {
                    console.error(`Retry failed for ${field.label}:`, retryErr);
                    updateProgressStep(stepId, 'error');
                    failedFiles.push(field.label);
                }
            }
        }

        // ── STEP 3: Send confirmation email ──
        try {
            const emailPayload = {
                Email: sessionStorage.getItem('hmc_fieldEmail') || '',
                FullName: sessionStorage.getItem('hmc_fieldFullName') || '',
                ReferenceCode: referenceCode
            };
            await callFlow(FLOW_C_URL, emailPayload);
        } catch (emailErr) {
            // Non-fatal — log but don't block the success screen
            console.warn('Confirmation email flow failed (non-fatal):', emailErr);
        }

        // ── STEP 4: Clear session and show success ──
        clearSession();
        hideProgressModal();
        showSuccessScreen(referenceCode, failedFiles);

    } catch (error) {
        console.error('Submission error:', error);
        hideProgressModal();
        alert('An error occurred:\n\n' + error.message + '\n\nPlease try again or contact support.');
        $submitBtn.prop('disabled', false);
    } finally {
        window._isUploading = false;
    }
}

async function uploadFile(field, itemId) {
    const base64 = await getFileBase64(filesData[field.id]);
    return callFlow(FLOW_B_URL, {
        ItemId: itemId,
        FileName: filesData[field.id].name,
        FileContent: base64
    });
}

function clearSession() {
    ['fieldFullName', 'fieldMobile', 'fieldEmail', 'fieldNationality', 'fieldPassport', 'fieldQID',
        'fieldInstitution', 'fieldExperience', 'fieldYearsExp', 'fieldSource', 'fieldAvailableFrom', 'fieldAvailableTo']
        .forEach(k => sessionStorage.removeItem('hmc_' + k));
}

// ============================================
// POWER AUTOMATE COMMUNICATION
// Official Microsoft pattern for "When Power Pages calls a flow":
//   data key = trigger input display title ("eventData")
//   data value = JSON.stringify(payload)
//   No contentType / processData overrides needed
// Ref: learn.microsoft.com/power-pages/configure/cloud-flow-integration
// ============================================
function callFlow(url, data) {
    return new Promise(function (resolve, reject) {
        shell.ajaxSafePost({
            type: 'POST',
            url: url,
            data: { eventData: JSON.stringify(data) }
        })
            .done(resolve)
            .fail(function (err) {
                reject(new Error(
                    (err.responseJSON && err.responseJSON.Message) ||
                    err.statusText ||
                    'Network error'
                ));
            });
    });
}

// ============================================
// FILE CONVERSION
// ============================================

function getFileBase64(file) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ============================================
// PROGRESS MODAL
// ============================================

function buildProgressModal(selectedFiles) {
    const $list = $('#progressList').empty();

    $list.append(`
        <li id="progress-create-shell" class="pending">
            <span class="step-icon">⬚</span>
            <span>Creating your application profile...</span>
        </li>`);

    selectedFiles.forEach(field => {
        $list.append(`
            <li id="progress-file-${field.id}" class="pending">
                <span class="step-icon">⬚</span>
                <span>Uploading ${field.label}...</span>
            </li>`);
    });
}

function updateProgressStep(stepId, status) {
    const $li = $(`#progress-${stepId}`).removeClass('pending active done error').addClass(status);
    const $icon = $li.find('.step-icon');

    switch (status) {
        case 'active': $icon.html('<div class="hmc-spinner"></div>'); break;
        case 'done': $icon.html('<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'); break;
        case 'error': $icon.html('⚠️'); break;
        default: $icon.html('⬚');
    }
}

function showProgressModal() { $('#progressModal').addClass('active').attr('style', 'display: flex !important;'); }
function hideProgressModal() { $('#progressModal').removeClass('active'); }

// ============================================
// SUCCESS SCREEN
// ============================================

function showSuccessScreen(referenceCode, failedFiles) {
    window._isUploading = false; // Prevent beforeunload warning

    const failedQuery = failedFiles.length > 0 
        ? '&failed=' + encodeURIComponent(failedFiles.join(',')) 
        : '';
    window.location.href = '/application-confirmation?refCode=' + encodeURIComponent(referenceCode) + failedQuery;
}
