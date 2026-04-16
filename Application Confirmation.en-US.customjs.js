// ============================================================
// HMC TRAINING APPLICATION — CONFIRMATION PAGE CUSTOM JS
// Paste into: Power Pages > Web Pages > application-confirmation
//             > Advanced > Custom JavaScript
// ============================================================

$(document).ready(function () {
    console.log("HMC Confirmation Page Initializing...");
    initConfirmationPage();
});

function initConfirmationPage() {
    // Read the refCode from the URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('refCode');
    const failedFiles = urlParams.get('failed');

    if (refCode) {
        $('#displayRefCode').text(refCode);
    } else {
        $('#displayRefCode').text('Code Not Found');
        $('#refCodeBox').css('pointer-events', 'none'); 
    }

    if (failedFiles) {
        // Find the success message and append a warning
        const filesList = failedFiles.split(',').join(', ');
        $('.hmc-success-card h3').after(`<div style="display:inline-flex; align-items:center; gap:6px; background:#FFFBEB; color:#D97706; padding:8px 16px; border-radius:8px; margin-bottom: 24px; font-weight: 500; font-size: 14px;">⚠️ Warning: You successfully submitted your application, but the following files failed to upload: ${filesList}. Please email us to provide them.</div>`);
    }
}

// Global function to copy reference code to clipboard
window.copyRefCode = function() {
    const textToCopy = $('#displayRefCode').text();
    if (!textToCopy || textToCopy === 'Code Not Found') return;

    // Use modern clipboard API if available
    if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy).then(function() {
            showToast();
        }).catch(function(err) {
            console.error('Copy failed', err);
            fallbackCopy(textToCopy);
        });
    } else {
        fallbackCopy(textToCopy);
    }
};

function fallbackCopy(text) {
    const tempInput = document.createElement("input");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
        document.execCommand("copy");
        showToast();
    } catch (err) {
        console.error('Fallback copy failed', err);
    }
    document.body.removeChild(tempInput);
}

function showToast() {
    const $toast = $('#toastMessage');
    $toast.addClass('show');
    setTimeout(function() {
        $toast.removeClass('show');
    }, 3000);
}
