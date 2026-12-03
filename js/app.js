
/* =====================================================
   PDFCHAT AI - MAIN APPLICATION
   Theme | Navigation | Chat | Summary | Key Points | Quiz
   Supabase Database + Authentication Integration
===================================================== */


/* =====================================================
   1. ELEMENTS
===================================================== */

const themeToggle = document.getElementById("themeToggle");
const settingsThemeToggle = document.getElementById("settingsThemeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

const mobileMenu = document.getElementById("mobileMenu");
const sidebar = document.querySelector(".sidebar");

const pageTitle = document.getElementById("pageTitle");
const navigationLinks = document.querySelectorAll(".nav-link");

const workspace = document.getElementById("workspace");

const chatWindow = document.getElementById("chatWindow");
const questionInput = document.getElementById("questionInput");
const sendQuestion = document.getElementById("sendQuestion");
const newChatBtn = document.getElementById("newChatBtn");
const conversationSelect = document.getElementById("conversationSelect");
const editChatBtn = document.getElementById("editChatBtn");

const summarySelect = document.getElementById("summarySelect");
const generateSummary = document.getElementById("generateSummary");
const summaryOutput = document.getElementById("summaryOutput");

const keypointsSelect = document.getElementById("keypointsSelect");
const generateKeypoints = document.getElementById("generateKeypoints");
const keypointsOutput = document.getElementById("keypointsOutput");

const quizSelect = document.getElementById("quizSelect");
const generateQuiz = document.getElementById("generateQuiz");
const quizOutput = document.getElementById("quizOutput");


/* =====================================================
   2. SUPABASE AND CHAT VARIABLES
===================================================== */

const databaseClient = window.supabaseClient;

let currentConversation = [];
let conversationCounter = 0;
let chatHistory = [];

let currentConversationId = null;
let currentDatabaseDocumentId = null;
let currentUserId = null;


/* =====================================================
   3. SUPABASE AUTHENTICATION HEADERS
===================================================== */

// GET CURRENT USER'S ACCESS TOKEN
async function getAuthHeaders() {

    if (!databaseClient) {
        throw new Error("Supabase is not initialized. Please refresh the page.");
    }

    const { data, error } = await databaseClient.auth.getSession();

    if (error) {
        throw error;
    }

    const token = data.session?.access_token;

    if (!token) {
        throw new Error("Your session has expired. Please log in again.");
    }

    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };

}


/* =====================================================
   4. THEME TOGGLE
===================================================== */

function applyTheme(theme) {

    document.body.classList.toggle("dark-mode", theme === "dark");

    if (themeIcon) {
        themeIcon.className = theme === "dark"
            ? "fa-solid fa-sun"
            : "fa-solid fa-moon";
    }

    if (themeText) {
        themeText.textContent = theme === "dark"
            ? "Light Mode"
            : "Dark Mode";
    }

    if (settingsThemeToggle) {

        const settingsIcon = settingsThemeToggle.querySelector("i");

        if (settingsIcon) {
            settingsIcon.className = theme === "dark"
                ? "fa-solid fa-sun"
                : "fa-solid fa-moon";
        }

        const textNode = Array.from(settingsThemeToggle.childNodes)
            .find(node => node.nodeType === Node.TEXT_NODE);

        if (textNode) {
            textNode.textContent = theme === "dark"
                ? " Light Mode"
                : " Dark Mode";
        }
    }

    localStorage.setItem("pdfchat-theme", theme);

}


// LOAD SAVED THEME
const savedTheme = localStorage.getItem("pdfchat-theme") || "light";

applyTheme(savedTheme);


// MAIN THEME BUTTON
if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const newTheme = document.body.classList.contains("dark-mode")
            ? "light"
            : "dark";

        applyTheme(newTheme);

    });

}


// SETTINGS THEME BUTTON
if (settingsThemeToggle) {

    settingsThemeToggle.addEventListener("click", () => {

        const newTheme = document.body.classList.contains("dark-mode")
            ? "light"
            : "dark";

        applyTheme(newTheme);

    });

}


/* =====================================================
   5. PAGE NAVIGATION
===================================================== */

const pageNames = {
    workspace: "Chat with PDF",
    summary: "AI PDF Summarizer",
    keypoints: "Important Key Points",
    quiz: "AI Quiz Generator",
    documents: "My Documents",
    history: "Chat History",
    settings: "Settings"
};


function showPage(pageName) {

    document.querySelectorAll(".feature-page").forEach(page => {
        page.hidden = true;
    });

    if (pageName === "workspace") {

        workspace.hidden = false;

    } else {

        workspace.hidden = true;

        const selectedPage = document.getElementById(pageName);

        if (selectedPage) {
            selectedPage.hidden = false;
        }
    }

    if (pageTitle) {
        pageTitle.textContent = pageNames[pageName] || "PDFChat AI";
    }

    navigationLinks.forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );

    });

    if (sidebar) {
        sidebar.classList.remove("open");
    }

}


// SIDEBAR NAVIGATION
navigationLinks.forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const pageName = link.dataset.page;

        if (pageName) {
            showPage(pageName);
        }

    });

});


// MOBILE SIDEBAR
if (mobileMenu && sidebar) {

    mobileMenu.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

}


/* =====================================================
   6. CHAT MESSAGE FUNCTIONS
===================================================== */

function addMessage(message, sender) {

    const messageContainer = document.createElement("div");

    messageContainer.className = sender === "user"
        ? "user-message"
        : "ai-message";

    if (sender === "ai") {

        const avatar = document.createElement("div");

        avatar.className = "message-avatar";
        avatar.innerHTML = '<i class="fa-solid fa-brain"></i>';

        messageContainer.appendChild(avatar);

    }

    const bubble = document.createElement("div");

    bubble.className = "message-bubble";

    const paragraph = document.createElement("p");

    paragraph.textContent = message;

    bubble.appendChild(paragraph);

    messageContainer.appendChild(bubble);

    chatWindow.appendChild(messageContainer);

    chatWindow.scrollTop = chatWindow.scrollHeight;

    return messageContainer;

}


function showWelcomeScreen() {

    chatWindow.innerHTML = `
        <div class="welcome-screen" id="welcomeScreen">

            <div class="welcome-icons">

                <div class="welcome-icon purple">
                    <i class="fa-solid fa-file-pdf"></i>
                </div>

                <div class="welcome-icon orange">
                    <i class="fa-solid fa-brain"></i>
                </div>

                <div class="welcome-icon blue">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>

            </div>

            <h1>How can I help you today?</h1>

            <p>
                Upload a PDF and let AI help you understand your document.
            </p>

            <div class="suggestion-cards">

                <button class="suggestion-card"
                    data-prompt="Summarize this PDF document">

                    <i class="fa-solid fa-file-lines"></i>
                    <span>Summarize this PDF</span>

                </button>

                <button class="suggestion-card"
                    data-prompt="Explain the important points in this document">

                    <i class="fa-solid fa-lightbulb"></i>
                    <span>Find important points</span>

                </button>

                <button class="suggestion-card"
                    data-prompt="Generate quiz questions from this PDF">

                    <i class="fa-solid fa-circle-question"></i>
                    <span>Generate quiz questions</span>

                </button>

            </div>

        </div>
    `;

    attachSuggestionEvents();

}


// CHECK PDF BEFORE AI ACTION
function checkSelectedPdf() {

    if (!window.currentPdf) {

        addMessage(
            "Please upload a PDF document first so I can help you.",
            "ai"
        );

        return false;
    }

    if (!window.currentPdfText) {

        addMessage(
            "Your PDF is still being processed. Please wait and try again.",
            "ai"
        );

        return false;
    }

    return true;

}


/* =====================================================
   7. SUPABASE CONVERSATION FUNCTIONS
===================================================== */

// CREATE OR REUSE A DATABASE CONVERSATION
async function ensureDatabaseConversation() {

    const { data: sessionData, error: sessionError } =
        await databaseClient.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;

    if (!user) {
        throw new Error("Please log in again.");
    }

    currentUserId = user.id;

    if (currentConversationId) {
        return currentConversationId;
    }

    const documentId = window.currentPdf?.databaseId || null;

    const firstMessage = currentConversation.find(
        message => message.role === "user"
    );

    const title = firstMessage
        ? firstMessage.content.substring(0, 45)
        : "New Chat";

    const { data, error } = await databaseClient
        .from("conversations")
        .insert({
            user_id: user.id,
            document_id: documentId,
            title: title
        })
        .select()
        .single();

    if (error) throw error;

    currentConversationId = data.id;
    currentDatabaseDocumentId = documentId;

    return data.id;

}


// SAVE USER OR AI MESSAGE
async function saveDatabaseMessage(role, content) {

    const conversationId = await ensureDatabaseConversation();

    const { error } = await databaseClient
        .from("messages")
        .insert({
            conversation_id: conversationId,
            user_id: currentUserId,
            role: role,
            content: content
        });

    if (error) throw error;

}


/* =====================================================
   8. CHAT WITH PDF
===================================================== */

async function askQuestion() {

    const question = questionInput.value.trim();

    if (!question) return;

    if (!checkSelectedPdf()) return;

    addMessage(question, "user");

    currentConversation.push({
        role: "user",
        content: question
    });

    questionInput.value = "";

    const loadingMessage = addMessage(
        "Thinking about your document...",
        "ai"
    );

    sendQuestion.disabled = true;

    try {

        // SAVE USER QUESTION
        await saveDatabaseMessage("user", question);

        // GET SUPABASE ACCESS TOKEN
        const authHeaders = await getAuthHeaders();

        // SEND QUESTION TO GEMINI BACKEND
       const response = await fetch("https://pdfchat-ai-project.onrender.com/api/chat", {

            method: "POST",

            headers: authHeaders,

            body: JSON.stringify({

                question: question,
                documentText: window.currentPdfText,
                documentName: window.currentPdf.name

            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to get AI response.");
        }

        const answer = data.answer || "No answer was returned.";

        loadingMessage.querySelector(".message-bubble p").textContent =
            answer;

        currentConversation.push({
            role: "assistant",
            content: answer
        });

        // SAVE AI RESPONSE
        await saveDatabaseMessage("assistant", answer);

        // REFRESH DATABASE CHAT HISTORY
        await saveCurrentConversation();

    } catch (error) {

        loadingMessage.querySelector(".message-bubble p").textContent =
            "Error: " + error.message;

        console.error("Chat or database error:", error);

    } finally {

        sendQuestion.disabled = false;

        chatWindow.scrollTop = chatWindow.scrollHeight;

    }

}


// SEND BUTTON
if (sendQuestion) {

    sendQuestion.addEventListener("click", event => {

        event.preventDefault();

        askQuestion();

    });

}


// ENTER KEY
if (questionInput) {

    questionInput.addEventListener("keydown", event => {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            askQuestion();

        }

    });

}


/* =====================================================
   9. SUGGESTED QUESTIONS
===================================================== */

function attachSuggestionEvents() {

    document.querySelectorAll(".suggestion-card").forEach(button => {

        button.addEventListener("click", () => {

            questionInput.value = button.dataset.prompt || "";

            questionInput.focus();

        });

    });

}

attachSuggestionEvents();


/* =====================================================
   10. NEW CHAT
===================================================== */

if (newChatBtn) {

    newChatBtn.addEventListener("click", async () => {

        if (currentConversation.length > 0) {
            await saveCurrentConversation();
        }

        currentConversation = [];

        currentConversationId = null;

        currentDatabaseDocumentId =
            window.currentPdf?.databaseId || null;

        conversationCounter++;

        conversationSelect.value = "";

        showWelcomeScreen();

        questionInput.value = "";

    });

}


/* =====================================================
   11. SUPABASE CHAT HISTORY
===================================================== */

// REFRESH CURRENT CONVERSATION HISTORY
async function saveCurrentConversation() {

    if (!currentConversationId) return;

    try {

        await loadConversationHistory();

    } catch (error) {

        console.error("Unable to refresh chat history:", error);

    }

}


// LOAD CONVERSATIONS FROM SUPABASE
async function loadConversationHistory() {

    try {

        const { data: sessionData, error: sessionError } =
            await databaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) {
            chatHistory = [];
            updateConversationDropdown();
            renderChatHistory();
            return;
        }

        currentUserId = user.id;

        const { data, error } = await databaseClient
            .from("conversations")
            .select("id, title, created_at, document_id")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(30);

        if (error) throw error;

        chatHistory = (data || []).map(conversation => ({

            id: conversation.id,

            title: conversation.title || "New Chat",

            date: new Date(
                conversation.created_at
            ).toLocaleString(),

            documentId: conversation.document_id,

            messages: []

        }));

        updateConversationDropdown();

        renderChatHistory();

        console.log("Supabase chat history loaded successfully.");

    } catch (error) {

        console.error("Unable to load chat history:", error);

    }

}


// UPDATE CONVERSATION DROPDOWN
function updateConversationDropdown() {

    if (!conversationSelect) return;

    conversationSelect.innerHTML =
        '<option value="">Select conversation</option>';

    chatHistory.forEach(conversation => {

        const option = document.createElement("option");

        option.value = conversation.id;

        option.textContent = conversation.title;

        conversationSelect.appendChild(option);

    });

}


// DISPLAY CHAT HISTORY
function renderChatHistory() {

    const historyOutput = document.getElementById("historyOutput");

    if (!historyOutput) return;

    historyOutput.innerHTML = "";

    if (chatHistory.length === 0) {

        historyOutput.textContent =
            "No previous conversations yet.";

        return;

    }

    chatHistory.forEach(conversation => {

        const item = document.createElement("div");

        item.className = "history-item";

        const title = document.createElement("h3");

        title.textContent = conversation.title;

        const date = document.createElement("p");

        date.textContent = conversation.date;

        const openButton = document.createElement("button");

        openButton.className = "secondary-btn";

        openButton.textContent = "Open Conversation";

        openButton.addEventListener("click", () => {

            openConversation(conversation.id);

        });

        item.appendChild(title);

        item.appendChild(date);

        item.appendChild(openButton);

        historyOutput.appendChild(item);

    });

}


// OPEN CONVERSATION FROM SUPABASE
async function openConversation(conversationId) {

    try {

        const { data, error } = await databaseClient
            .from("messages")
            .select("role, content")
            .eq("conversation_id", conversationId)
            .order("created_at", { ascending: true });

        if (error) throw error;

        if (!data || data.length === 0) {

            alert("No messages found in this conversation.");

            return;

        }

        currentConversationId = conversationId;

        currentConversation = data.map(message => ({

            role: message.role,

            content: message.content

        }));

        const selectedConversation = chatHistory.find(
            item => item.id === conversationId
        );

        currentDatabaseDocumentId =
            selectedConversation?.documentId || null;

        chatWindow.innerHTML = "";

        currentConversation.forEach(message => {

            addMessage(
                message.content,
                message.role === "user" ? "user" : "ai"
            );

        });

        conversationSelect.value = conversationId;

        showPage("workspace");

    } catch (error) {

        console.error("Unable to open conversation:", error);

        alert("Unable to load this conversation. Please try again.");

    }

}


// CONVERSATION DROPDOWN
if (conversationSelect) {

    conversationSelect.addEventListener("change", () => {

        const conversationId = conversationSelect.value;

        if (conversationId) {
            openConversation(conversationId);
        }

    });

}


// EDIT CHAT TITLE IN SUPABASE
if (editChatBtn) {

    editChatBtn.addEventListener("click", async () => {

        const conversationId = conversationSelect.value;

        if (!conversationId) {

            alert("Please select a conversation first.");

            return;

        }

        const conversation = chatHistory.find(
            item => item.id === conversationId
        );

        if (!conversation) return;

        const newTitle = prompt(
            "Enter a new conversation title:",
            conversation.title
        );

        if (!newTitle || !newTitle.trim()) return;

        try {

            const updatedTitle = newTitle.trim();

            const { error } = await databaseClient
                .from("conversations")
                .update({ title: updatedTitle })
                .eq("id", conversationId);

            if (error) throw error;

            conversation.title = updatedTitle;

            updateConversationDropdown();

            renderChatHistory();

            conversationSelect.value = conversationId;

            alert("Conversation title updated successfully.");

        } catch (error) {

            console.error("Title update error:", error);

            alert("Unable to update conversation title.");

        }

    });

}


/* =====================================================
   12. AI FEATURE API FUNCTION
===================================================== */

async function runDocumentFeature(
    endpoint,
    selector,
    output,
    button,
    loadingText
) {

    const documentId = selector.value;

    const selectedDocument = window.pdfDocuments.find(
        doc => doc.id === documentId
    );

    if (!selectedDocument) {

        output.textContent = "Please select a PDF document first.";

        return;

    }

    if (!selectedDocument.text) {

        output.textContent =
            "Please wait until PDF text extraction is complete.";

        return;

    }

    const originalButtonText = button.innerHTML;

    button.disabled = true;

    button.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

    output.textContent = loadingText;

    try {

        // GET SUPABASE ACCESS TOKEN
        const authHeaders = await getAuthHeaders();

        // SEND AUTHENTICATED REQUEST TO BACKEND
        const response = await fetch(endpoint, {

            method: "POST",

            headers: authHeaders,

            body: JSON.stringify({

                documentText: selectedDocument.text,

                documentName: selectedDocument.name

            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Feature request failed.");
        }

        output.textContent =
            data.result ||
            data.summary ||
            data.keypoints ||
            data.quiz ||
            "No result was returned.";

    } catch (error) {

        output.textContent =
            "Unable to generate the result: " + error.message;

        console.error("Document feature error:", error);

    } finally {

        button.disabled = false;

        button.innerHTML = originalButtonText;

    }

}


/* =====================================================
   13. SUMMARY GENERATOR
===================================================== */

if (generateSummary) {

    generateSummary.addEventListener("click", () => {

        runDocumentFeature(
            "https://pdfchat-ai-project.onrender.com/api/summarize",
            summarySelect,
            summaryOutput,
            generateSummary,
            "Generating your PDF summary..."
        );

    });

}


/* =====================================================
   14. IMPORTANT POINTS
===================================================== */

if (generateKeypoints) {

    generateKeypoints.addEventListener("click", () => {

        runDocumentFeature(
            "https://pdfchat-ai-project.onrender.com/api/keypoints",
            keypointsSelect,
            keypointsOutput,
            generateKeypoints,
            "Extracting important points..."
        );

    });

}


/* =====================================================
   15. QUIZ GENERATOR
===================================================== */

if (generateQuiz) {

    generateQuiz.addEventListener("click", () => {

        runDocumentFeature(
            "https://pdfchat-ai-project.onrender.com/api/quiz",
            quizSelect,
            quizOutput,
            generateQuiz,
            "Generating quiz questions..."
        );

    });

}


/* =====================================================
   16. INITIALIZE APPLICATION
===================================================== */

showPage("workspace");

showWelcomeScreen();

loadConversationHistory();

console.log("PDFChat AI application loaded successfully.");


/* =====================================================
   17. DOWNLOAD AI SUMMARY AS PDF
===================================================== */

const downloadSummaryBtn =
    document.getElementById("downloadSummaryBtn");

if (downloadSummaryBtn) {

    downloadSummaryBtn.addEventListener("click", () => {

        const summaryText = summaryOutput.innerText.trim();

        if (
            !summaryText ||
            summaryText === "Your PDF summary will appear here." ||
            summaryText === "Generating your PDF summary..."
        ) {

            alert("Please generate a PDF summary before downloading.");

            return;

        }

        if (!window.jspdf || !window.jspdf.jsPDF) {

            alert("PDF download library is not available. Please refresh the page.");

            return;

        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });

        const selectedId = summarySelect.value;

        const selectedDocument = window.pdfDocuments.find(
            doc => doc.id === selectedId
        );

        const documentName = selectedDocument
            ? selectedDocument.name
            : "Uploaded Document";

        pdf.setFont("helvetica", "bold");

        pdf.setFontSize(20);

        pdf.text("PDFChat AI", 20, 20);

        pdf.setFontSize(15);

        pdf.text("AI Generated Summary", 20, 32);

        pdf.setFont("helvetica", "normal");

        pdf.setFontSize(10);

        pdf.text("Document: " + documentName, 20, 42);

        pdf.text(
            "Generated on: " + new Date().toLocaleDateString(),
            20,
            49
        );

        pdf.setDrawColor(180, 180, 180);

        pdf.line(20, 55, 190, 55);

        pdf.setFont("helvetica", "normal");

        pdf.setFontSize(11);

        const lines = pdf.splitTextToSize(summaryText, 170);

        let y = 65;

        lines.forEach(line => {

            if (y > 275) {

                pdf.addPage();

                y = 20;

            }

            pdf.text(line, 20, y);

            y += 7;

        });

        const pageCount = pdf.internal.getNumberOfPages();

        for (let i = 1; i <= pageCount; i++) {

            pdf.setPage(i);

            pdf.setFontSize(9);

            pdf.text("Generated using PDFChat AI", 20, 290);

            pdf.text(
                "Page " + i + " of " + pageCount,
                170,
                290
            );

        }

        const safeName = documentName
            .replace(/\.pdf$/i, "")
            .replace(/[^a-z0-9-_]/gi, "_");

        pdf.save(safeName + "_AI_Summary.pdf");

        console.log("Summary PDF downloaded successfully.");

    });

}


/* =====================================================
   18. DOWNLOAD IMPORTANT POINTS AND QUIZ AS PDF
===================================================== */

function downloadTextAsPDF(content, title, fileName) {

    if (!content || content.trim() === "") {

        alert("Please generate the content before downloading.");

        return;

    }

    if (!window.jspdf || !window.jspdf.jsPDF) {

        alert("PDF library is not available. Please refresh the page.");

        return;

    }

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });

    pdf.setFont("helvetica", "bold");

    pdf.setFontSize(20);

    pdf.text("PDFChat AI", 20, 20);

    pdf.setFontSize(15);

    pdf.text(title, 20, 32);

    pdf.setFont("helvetica", "normal");

    pdf.setFontSize(10);

    pdf.text(
        "Generated on: " + new Date().toLocaleDateString(),
        20,
        42
    );

    pdf.line(20, 48, 190, 48);

    pdf.setFontSize(11);

    const lines = pdf.splitTextToSize(content, 170);

    let y = 58;

    lines.forEach(line => {

        if (y > 275) {

            pdf.addPage();

            y = 20;

        }

        pdf.text(line, 20, y);

        y += 7;

    });

    const pageCount = pdf.internal.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {

        pdf.setPage(i);

        pdf.setFontSize(9);

        pdf.text("Generated using PDFChat AI", 20, 290);

        pdf.text(
            "Page " + i + " of " + pageCount,
            170,
            290
        );

    }

    pdf.save(fileName);

}


// DOWNLOAD IMPORTANT POINTS
const downloadKeypointsBtn =
    document.getElementById("downloadKeypointsBtn");

if (downloadKeypointsBtn) {

    downloadKeypointsBtn.addEventListener("click", () => {

        downloadTextAsPDF(
            keypointsOutput.innerText,
            "Important Key Points",
            "PDFChat_AI_Important_Points.pdf"
        );

    });

}


// DOWNLOAD QUIZ
const downloadQuizBtn =
    document.getElementById("downloadQuizBtn");

if (downloadQuizBtn) {

    downloadQuizBtn.addEventListener("click", () => {

        downloadTextAsPDF(
            quizOutput.innerText,
            "AI Generated Quiz",
            "PDFChat_AI_Quiz.pdf"
        );

    });

}


/* =====================================================
   19. DOWNLOAD CHAT CONVERSATION AS PDF
===================================================== */

const downloadChatBtn =
    document.getElementById("downloadChatBtn");

if (downloadChatBtn) {

    downloadChatBtn.addEventListener("click", () => {

        if (currentConversation.length === 0) {

            alert("There is no conversation to download.");

            return;

        }

        if (!window.jspdf || !window.jspdf.jsPDF) {

            alert("PDF library is not available. Please refresh the page.");

            return;

        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });

        pdf.setFont("helvetica", "bold");

        pdf.setFontSize(20);

        pdf.text("PDFChat AI", 20, 20);

        pdf.setFontSize(14);

        pdf.text("Chat Conversation", 20, 32);

        pdf.setFont("helvetica", "normal");

        pdf.setFontSize(10);

        pdf.text(
            "Date: " + new Date().toLocaleDateString(),
            20,
            42
        );

        pdf.line(20, 48, 190, 48);

        let y = 60;

        currentConversation.forEach(message => {

            const role = message.role === "user"
                ? "You"
                : "PDFChat AI";

            pdf.setFont("helvetica", "bold");

            pdf.setFontSize(11);

            if (y > 270) {

                pdf.addPage();

                y = 20;

            }

            pdf.text(role + ":", 20, y);

            y += 7;

            pdf.setFont("helvetica", "normal");

            pdf.setFontSize(10);

            const lines = pdf.splitTextToSize(
                message.content,
                165
            );

            lines.forEach(line => {

                if (y > 275) {

                    pdf.addPage();

                    y = 20;

                }

                pdf.text(line, 20, y);

                y += 6;

            });

            y += 8;

        });

        const pageCount = pdf.internal.getNumberOfPages();

        for (let i = 1; i <= pageCount; i++) {

            pdf.setPage(i);

            pdf.setFontSize(9);

            pdf.text("Generated using PDFChat AI", 20, 290);

            pdf.text(
                "Page " + i + " of " + pageCount,
                170,
                290
            );

        }

        pdf.save("PDFChat_AI_Conversation.pdf");

    });

}


console.log("PDFChat AI application initialized.");

