
// ========================================
// PDFChat AI - AUTHENTICATION
// Supabase Registration and Login
// ========================================

const supabaseClient = window.supabaseClient;

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");

const message = document.getElementById("message");

// Switch to Registration
showRegister.addEventListener("click", () => {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    message.textContent = "";
});

// Switch to Login
showLogin.addEventListener("click", () => {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
    message.textContent = "";
});

// ========================================
// USER REGISTRATION
// ========================================

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    if (!name || !email || password.length < 8) {
        message.textContent = "Enter valid details. Password must contain at least 8 characters.";
        message.style.color = "red";
        return;
    }

    const button = registerForm.querySelector("button");
    button.disabled = true;
    button.textContent = "Creating Account...";

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: name
                },
                emailRedirectTo: `${window.location.origin}/index.html`
            }
        });

        if (error) throw error;

        if (data.session) {
            message.style.color = "green";
            message.textContent = "Registration successful! Opening PDFChat AI...";

            setTimeout(() => {
                window.location.href = "/index.html";
            }, 1000);
        } else {
            message.style.color = "green";
            message.textContent = "Registration successful! Check your email to confirm your account, then log in.";
        }

        registerForm.reset();

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Register";
    }
});

// ========================================
// USER LOGIN
// ========================================

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const button = loginForm.querySelector("button");
    button.disabled = true;
    button.textContent = "Logging In...";

    try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        message.style.color = "green";
        message.textContent = "Login successful! Opening PDFChat AI...";

        setTimeout(() => {
            window.location.href = "/index.html";
        }, 700);

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    } finally {
        button.disabled = false;
        button.textContent = "Login";
    }
});

// ========================================
// CHECK EXISTING SESSION
// ========================================

(async () => {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        message.style.color = "red";
        message.textContent = error.message;
        return;
    }

    if (data.session) {
        window.location.href = "/index.html";
    }
})();
