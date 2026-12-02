
// ========================================
// PDFChat AI - AUTHENTICATION GUARD
// Protect the main dashboard
// ========================================

(async function protectDashboard() {
    const client = window.supabaseClient;

    if (!client) {
        document.body.innerHTML =
            "<h2>Authentication service unavailable. Please refresh.</h2>";
        return;
    }

    const { data, error } = await client.auth.getSession();

    if (error || !data.session) {
        window.location.replace("/auth.html");
        return;
    }

    // Show dashboard only after checking the session
    document.body.style.visibility = "visible";
})();
