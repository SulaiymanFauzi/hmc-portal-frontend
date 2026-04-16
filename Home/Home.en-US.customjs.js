$(document).ready(function () {
    $('#entitylist-filters').prepend('<div class="filter-group"></div>');
    $('.entitylist-filter-option-group').appendTo($('.filter-group'));
    $('.pull-right > .btn-entitylist-filter-submit').appendTo($('.filter-group'));
    $('.entitylist-search').appendTo($('#entitylist-filters'));

    $('.filter-group').css({
        "display": "flex",
    })

    $('#entitylist-filters').css({
        "display": "flex",
        "align-items": "center",
        "justify-content": "space-between"
    })

    $('.btn-entitylist-filter-submit').css({
        "align-self": "self-end",
        "margin-left": "30px"
    });

    $('.entitylist-search').css({
        "align-self": "self-end",
        "margin-left": "30px"
    })

    $('.entitylist-search > input').css({
        "border-radius": "10px",
        "width": "228px",
        "height": "40px",
        "color": "#2a2c2e",
        "padding": "10px",
        "gap": "10px",
        "border": "var(--portalThemeColor1) 2px solid",
        "font-size": "15px",
        "margin-right": "-60px",
    });

    $('#entitylist-filters > div.input-group.pull-left.view-search.entitylist-search > input').css({
        "background-color": "transparent !important"
    })

    $('.input-group-btn:last-child>.btn, .input-group-btn:last-child>.btn-group').css({
        "background-color": "transparent",
        "margin-left": -"70px",
        "border": "none",
        "color": "var(--portalBasicTheme1)",
        "font-size": "22px"
    });

    $('#entitylist-filters > div.filter-group > li > ul > li > div > span').css({
        "display": "none"
    });

    $('#dropdown_0').css({
        "background-color": "transparent",
        "border": "1px solid var(--portalThemeColor1)",
        "border-radius": "10px"
    });

    // --- Application Status Check Logic ---
    $('#btnCheckStatus').on('click', function (e) {
        e.preventDefault();

        var refCode = $('#statusRefCode').val().trim();
        if (!refCode) {
            alert('Please enter your reference code.');
            return;
        }

        var $btn = $(this);
        var originalText = $btn.text();
        $btn.text('Checking...').prop('disabled', true);

        // Hide result container initially
        $('#statusResultContainer').slideUp(200);

        // Fetch the configured Status Check flow GUID from Site Settings
        const _url = `/_api/cloudflow/v1.0/trigger/${window.HMC_Config.Flow3}`;

        const data1 = {
            ReferenceCode: refCode
        };

        shell.ajaxSafePost({
            type: "POST",
            url: _url,
            data: data1   // flat object — ReferenceCode key must match PA trigger input title
        })
            .done(function (response) {
                // Suppose the flow returns JSON: { "status": "found", "applicantName": "John Doe", "approvalStage": "New Application", "message": "Pending further review" }
                try {
                    var res = typeof response === 'string' ? JSON.parse(response) : response;

                    if (res.status === "found") {
                        $('#statusApplicantName').text(res.applicantName || 'Applicant');
                        $('#statusStageText').text(res.approvalStage || 'Pending');
                        $('#statusMessage').text(res.message || 'Your application is securely stored and pending further updates.');

                        // Specific coloring based on stage
                        var badge = $('#statusBadge');
                        if (res.approvalStage === 'Focal Point Approved') {
                            badge.css({ "background": "#ECFDF5", "color": "#059669" });
                        } else if (res.approvalStage === 'Focal Point Rejected') {
                            badge.css({ "background": "#FEF2F2", "color": "#DC2626" });
                        } else if (res.approvalStage === 'Documents Invalid') {
                            badge.css({ "background": "#FFFBEB", "color": "#D97706" });
                        } else {
                            badge.css({ "background": "#EAF6FA", "color": "#007A87" }); // Default Active
                        }

                        $('#statusResultContainer').slideDown(300);
                    } else {
                        alert('Application not found. Please verify your reference code.');
                    }
                } catch (err) {
                    console.error("Error parsing response", err);
                    alert("An error occurred trying to check your status.");
                }
            })
            .fail(function (error) {
                console.error('API Error checking status', error);
                alert('Could not verify status at this time. Please try again later.');
            })
            .always(function () {
                $btn.text(originalText).prop('disabled', false);
            });
    });
});