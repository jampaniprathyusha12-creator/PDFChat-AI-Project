
// ========================================
// PDFChat AI - LOGOUT FUNCTIONALITY
// ========================================

document.addEventListener("DOMContentLoaded", () => {
    const logoutButton = document.createElement("button");

    logoutButton.id = "logoutButton";
    logoutButton.textContent = "Logout";

    logoutButton.style.cssText = `
        position: fixed;
        top: 15px;
        right: 20px;
        z-index: 9999;
        padding: 10px 20px;
        background: #dc2626;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-size: 14px;
    `;

    document.body.appendChild(logoutButton);

    logoutButton.addEventListener("click", async () => {
        const confirmLogout = confirm("Are you sure you want to log out?");

        if (!confirmLogout) return;

        logoutButton.disabled = true;
        logoutButton.textContent = "Logging out...";

        try {
            const { error } = await window.supabaseClient.auth.signOut();

            if (error) throw error;

            window.location.replace("/auth.html");

        } catch (error) {
            alert("Logout failed: " + error.message);
            logoutButton.disabled = false;
            logoutButton.textContent = "Logout";
        }
    });
});
