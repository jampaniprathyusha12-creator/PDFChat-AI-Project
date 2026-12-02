
/* =====================================================
   PDFCHAT AI - PDF UPLOAD, EXTRACTION AND RESTORATION
===================================================== */


/* =====================================================
   1. ELEMENTS
===================================================== */

const pdfInput = document.getElementById("pdfInput");
const browseBtn = document.getElementById("browseBtn");
const emptyUploadBtn = document.getElementById("emptyUploadBtn");
const attachBtn = document.getElementById("attachBtn");

const dropZone = document.getElementById("dropZone");
const pdfViewer = document.getElementById("pdfViewer");
const pdfEmptyState = document.getElementById("pdfEmptyState");

const documentSelect = document.getElementById("documentSelect");
const pdfFileName = document.getElementById("pdfFileName");
const pdfPageInfo = document.getElementById("pdfPageInfo");

const uploadedDocuments = document.getElementById("uploadedDocuments");
const chatDocumentName = document.getElementById("chatDocumentName");

const renameBtn = document.getElementById("renameBtn");


/* =====================================================
   2. GLOBAL DOCUMENT STORAGE
===================================================== */

window.pdfDocuments = [];
window.currentPdfText = "";
window.currentPdf = null;

let documentCounter = 0;
let pdfJsPromise = null;


/* =====================================================
   3. LOAD PDF.JS LIBRARY
===================================================== */

async function loadPdfJs() {

    if (!pdfJsPromise) {

        pdfJsPromise = import(
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs"
        ).then((pdfjsLib) => {

            pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

            return pdfjsLib;

        });

    }

    return pdfJsPromise;
}


/* =====================================================
   4. OPEN FILE PICKER
===================================================== */

browseBtn?.addEventListener("click", () => {
    pdfInput.click();
});

emptyUploadBtn?.addEventListener("click", () => {
    pdfInput.click();
});

attachBtn?.addEventListener("click", () => {
    pdfInput.click();
});


/* =====================================================
   5. FILE SELECTION
===================================================== */

pdfInput?.addEventListener("change", (event) => {

    const files = Array.from(event.target.files);

    files.forEach((file) => {
        uploadPdf(file);
    });

    pdfInput.value = "";

});


/* =====================================================
   6. UPLOAD PDF TO SUPABASE
===================================================== */

async function uploadPdf(file) {

    if (!file) return;

    if (
        file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        alert("Please select a valid PDF file.");
        return;
    }

    if (file.size > 25 * 1024 * 1024) {
        alert("Please upload a PDF smaller than 25 MB.");
        return;
    }

    const duplicate = window.pdfDocuments.find(
        doc =>
            doc.originalName === file.name &&
            doc.file?.size === file.size
    );

    if (duplicate) {

        selectDocument(duplicate.id);

        alert("This PDF is already uploaded.");

        return;
    }

    const client = window.supabaseClient;

    if (!client) {
        alert("Supabase is not connected. Please refresh.");
        return;
    }

    let documentObject = null;
    let storagePath = null;
    let storageUploaded = false;

    try {

        const { data: sessionData, error: sessionError } =
            await client.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) {

            alert("Please log in before uploading a PDF.");

            window.location.replace("/auth.html");

            return;
        }

        documentCounter++;

        const documentId =
            "pdf-" + Date.now() + "-" + documentCounter;

        documentObject = {
            id: documentId,
            name: file.name,
            originalName: file.name,
            file: file,
            url: URL.createObjectURL(file),
            text: "",
            pages: 0,
            uploadedAt: new Date().toLocaleString(),
            extracting: true
        };

        window.pdfDocuments.push(documentObject);

        updateDocumentDropdowns();
        renderUploadedDocuments();

        selectDocument(documentId);

        pdfPageInfo.textContent = "Extracting PDF text...";

        // Extract PDF text
        const extracted = await extractPdfText(file);

        documentObject.text = extracted.text;
        documentObject.pages = extracted.pages;
        documentObject.extracting = false;

        if (window.currentPdf?.id === documentId) {
            window.currentPdfText = extracted.text;
        }

        // Create unique Storage path
        storagePath =
            user.id + "/" + crypto.randomUUID() + "-" +
            file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

        // Upload original PDF to Supabase Storage
        const { error: uploadError } = await client.storage
            .from("pdf-documents")
            .upload(storagePath, file, {
                contentType: "application/pdf",
                upsert: false
            });

        if (uploadError) throw uploadError;

        storageUploaded = true;

        // Save document details in Supabase database
        const { data: savedDocument, error: databaseError } =
            await client
                .from("documents")
                .insert({
                    user_id: user.id,
                    file_name: file.name,
                    extracted_text: extracted.text,
                    storage_path: storagePath
                })
                .select()
                .single();

        if (databaseError) throw databaseError;

        // Store database information locally
        documentObject.databaseId = savedDocument.id;
        documentObject.id = savedDocument.id;
        documentObject.storagePath = storagePath;

        updateDocumentDropdowns();

        selectDocument(savedDocument.id);

        pdfPageInfo.textContent = extracted.pages + " pages";

        renderUploadedDocuments();

        console.log("PDF saved successfully in Supabase.");

    } catch (error) {

        console.error("PDF upload error:", error);

        // Remove uploaded Storage object if database saving failed
        if (storageUploaded && storagePath) {

            const { error: removeError } = await client.storage
                .from("pdf-documents")
                .remove([storagePath]);

            if (removeError) {
                console.error("Storage cleanup error:", removeError);
            }
        }

        if (documentObject) {

            URL.revokeObjectURL(documentObject.url);

            window.pdfDocuments =
                window.pdfDocuments.filter(
                    doc => doc !== documentObject
                );

            if (window.currentPdf === documentObject) {

                window.currentPdf = null;
                window.currentPdfText = "";

                pdfViewer.src = "";
                pdfViewer.hidden = true;
                pdfEmptyState.hidden = false;
            }
        }

        updateDocumentDropdowns();
        renderUploadedDocuments();

        alert("PDF upload failed: " + error.message);

    }
}


/* =====================================================
   7. EXTRACT TEXT FROM PDF
===================================================== */

async function extractPdfText(file) {

    const pdfjsLib = await loadPdfJs();

    const arrayBuffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer
    }).promise;

    let fullText = "";

    for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
    ) {

        const page = await pdf.getPage(pageNumber);

        const textContent = await page.getTextContent();

        const pageText = textContent.items
            .map(item => item.str)
            .join(" ");

        fullText +=
            "\n\n--- Page " + pageNumber + " ---\n\n" +
            pageText;
    }

    return {
        text: fullText.trim(),
        pages: pdf.numPages
    };
}


/* =====================================================
   8. RESTORE SAVED PDFs FROM SUPABASE
===================================================== */

async function loadSavedDocuments() {

    const client = window.supabaseClient;

    if (!client) return;

    try {

        const { data: sessionData, error: sessionError } =
            await client.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) return;

        // Get logged-in user's saved documents
        const { data: documents, error } = await client
            .from("documents")
            .select(
                "id, file_name, extracted_text, storage_path, created_at"
            )
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        for (const doc of documents || []) {

            // Avoid loading duplicates
            const alreadyLoaded = window.pdfDocuments.some(
                item => item.databaseId === doc.id
            );

            if (alreadyLoaded) continue;

            if (!doc.storage_path) {

                console.warn(
                    "Missing Storage path:",
                    doc.file_name
                );

                continue;
            }

            try {

                // Download original PDF from private Storage
                const { data: fileBlob, error: downloadError } =
                    await client.storage
                        .from("pdf-documents")
                        .download(doc.storage_path);

                if (downloadError) throw downloadError;

                const file = new File(
                    [fileBlob],
                    doc.file_name,
                    {
                        type: "application/pdf"
                    }
                );

                // Extract page count and text if needed
                const pdfInfo = await extractPdfText(file);

                const documentObject = {
                    id: doc.id,
                    databaseId: doc.id,
                    name: doc.file_name,
                    originalName: doc.file_name,
                    file: file,
                    url: URL.createObjectURL(fileBlob),
                    text: doc.extracted_text || pdfInfo.text,
                    pages: pdfInfo.pages,
                    storagePath: doc.storage_path,
                    uploadedAt: doc.created_at,
                    extracting: false
                };

                window.pdfDocuments.push(documentObject);

            } catch (downloadError) {

                console.error(
                    "Could not restore PDF:",
                    doc.file_name,
                    downloadError
                );

            }
        }

        // Refresh all document lists
        updateDocumentDropdowns();

        renderUploadedDocuments();

        console.log(
            "Restored PDFs:",
            window.pdfDocuments.length
        );

    } catch (error) {

        console.error(
            "Failed to load saved PDFs:",
            error
        );

    }
}


/* =====================================================
   9. SELECT A DOCUMENT
===================================================== */

function selectDocument(documentId) {

    const selectedDocument = window.pdfDocuments.find(
        doc => doc.id === documentId
    );

    if (!selectedDocument) return;

    window.currentPdf = selectedDocument;

    window.currentPdfText = selectedDocument.text;

    // Display PDF
    pdfViewer.src = selectedDocument.url;

    pdfViewer.hidden = false;

    pdfEmptyState.hidden = true;

    // Update document dropdown
    documentSelect.value = selectedDocument.id;

    // Update file information
    pdfFileName.innerHTML = `
        <i class="fa-regular fa-file-pdf"></i>
        ${escapePdfHtml(selectedDocument.name)}
    `;

    pdfPageInfo.textContent = selectedDocument.extracting
        ? "Extracting text..."
        : selectedDocument.pages + " pages";

    // Update chat document label
    chatDocumentName.innerHTML = `
        <i class="fa-solid fa-file-pdf"></i>
        <span>${escapePdfHtml(selectedDocument.name)}</span>
    `;

    // Update feature selectors
    const featureSelectors = [
        "summarySelect",
        "keypointsSelect",
        "quizSelect"
    ];

    featureSelectors.forEach(selectorId => {

        const selector = document.getElementById(selectorId);

        if (selector) {
            selector.value = selectedDocument.id;
        }

    });

    console.log("Selected PDF:", selectedDocument.name);
}


/* =====================================================
   10. DOCUMENT DROPDOWN
===================================================== */

documentSelect?.addEventListener("change", event => {

    const documentId = event.target.value;

    if (documentId) {
        selectDocument(documentId);
    }

});


/* =====================================================
   11. UPDATE ALL DOCUMENT DROPDOWNS
===================================================== */

function updateDocumentDropdowns() {

    const selectors = [
        "documentSelect",
        "summarySelect",
        "keypointsSelect",
        "quizSelect"
    ];

    selectors.forEach(selectorId => {

        const selector = document.getElementById(selectorId);

        if (!selector) return;

        const previousValue = selector.value;

        selector.innerHTML = selectorId === "documentSelect"
            ? '<option value="">Select a PDF document</option>'
            : '<option value="">Select PDF document</option>';

        window.pdfDocuments.forEach(doc => {

            const option = document.createElement("option");

            option.value = doc.id;

            option.textContent = doc.name;

            selector.appendChild(option);

        });

        if (
            window.pdfDocuments.some(
                doc => doc.id === previousValue
            )
        ) {
            selector.value = previousValue;
        }

    });
}


/* =====================================================
   12. DISPLAY UPLOADED DOCUMENTS
===================================================== */

/* =====================================================
   DISPLAY AND DELETE UPLOADED DOCUMENTS
===================================================== */

function renderUploadedDocuments() {

    if (!uploadedDocuments) return;

    uploadedDocuments.innerHTML = "";

    if (window.pdfDocuments.length === 0) {

        uploadedDocuments.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-folder-open"></i>
                <p>No documents uploaded yet.</p>
            </div>
        `;

        return;
    }

    window.pdfDocuments.forEach(doc => {

        const card = document.createElement("div");

        card.className = "document-card";

        const title = document.createElement("h3");
        title.textContent = doc.name;

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-file-pdf";

        const details = document.createElement("p");

        details.textContent = doc.extracting
            ? "Extracting text..."
            : doc.pages + " pages";

        // Open PDF button
        const selectButton = document.createElement("button");

        selectButton.className = "secondary-btn";
        selectButton.textContent = "Open PDF";

        selectButton.addEventListener("click", () => {

            selectDocument(doc.id);

            document.querySelectorAll(".feature-page").forEach(page => {
                page.hidden = true;
            });

            const workspace = document.getElementById("workspace");

            if (workspace) {
                workspace.hidden = false;
            }

        });

        // Delete PDF button
        const deleteButton = document.createElement("button");

        deleteButton.className = "secondary-btn";
        deleteButton.textContent = "Delete PDF";

        deleteButton.addEventListener("click", () => {
            deletePdf(doc.id);
        });

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(details);
        card.appendChild(selectButton);
        card.appendChild(deleteButton);

        uploadedDocuments.appendChild(card);

    });

}


/* =====================================================
   DELETE PDF FROM SUPABASE
===================================================== */

async function deletePdf(documentId) {

    const doc = window.pdfDocuments.find(
        item => item.id === documentId
    );

    if (!doc) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${doc.name}"?`
    );

    if (!confirmed) return;

    const client = window.supabaseClient;

    try {

        if (doc.databaseId) {

            // Delete original PDF from Storage
            if (doc.storagePath) {

                const { error: storageError } = await client.storage
                    .from("pdf-documents")
                    .remove([doc.storagePath]);

                if (storageError) throw storageError;
            }

            // Delete document record from database
            const { error: databaseError } = await client
                .from("documents")
                .delete()
                .eq("id", doc.databaseId);

            if (databaseError) throw databaseError;
        }

        // Remove local PDF object URL
        if (doc.url) {
            URL.revokeObjectURL(doc.url);
        }

        // Remove from local document list
        window.pdfDocuments = window.pdfDocuments.filter(
            item => item.id !== documentId
        );

        // Clear current PDF if it was deleted
        if (window.currentPdf?.id === documentId) {

            window.currentPdf = null;
            window.currentPdfText = "";

            pdfViewer.src = "";
            pdfViewer.hidden = true;

            pdfEmptyState.hidden = false;

            pdfFileName.textContent = "No PDF selected";
            pdfPageInfo.textContent = "";

            chatDocumentName.textContent = "No document selected";
        }

        updateDocumentDropdowns();

        renderUploadedDocuments();

        alert("PDF deleted successfully.");

    } catch (error) {

        console.error("PDF deletion error:", error);

        alert("Could not delete PDF: " + error.message);

    }

}


/* =====================================================
   13. RENAME PDF
===================================================== */

renameBtn?.addEventListener("click", async () => {

    if (!window.currentPdf) {

        alert("Please upload or select a PDF first.");

        return;
    }

    const currentDocument = window.currentPdf;

    const newName = prompt(
        "Enter a new document name:",
        currentDocument.name.replace(/\.pdf$/i, "")
    );

    if (!newName || !newName.trim()) return;

    let finalName = newName.trim();

    if (!finalName.toLowerCase().endsWith(".pdf")) {
        finalName += ".pdf";
    }

    try {

        // Update Supabase database
        if (currentDocument.databaseId) {

            const { error } = await window.supabaseClient
                .from("documents")
                .update({
                    file_name: finalName
                })
                .eq("id", currentDocument.databaseId);

            if (error) throw error;
        }

        currentDocument.name = finalName;

        currentDocument.originalName = finalName;

        updateDocumentDropdowns();

        renderUploadedDocuments();

        selectDocument(currentDocument.id);

        console.log("Document renamed:", finalName);

    } catch (error) {

        console.error("Rename error:", error);

        alert("Could not rename document: " + error.message);

    }

});


/* =====================================================
   14. DRAG AND DROP PDF UPLOAD
===================================================== */

dropZone?.addEventListener("dragover", event => {

    event.preventDefault();

    dropZone.classList.add("drag-over");

});

dropZone?.addEventListener("dragleave", () => {

    dropZone.classList.remove("drag-over");

});

dropZone?.addEventListener("drop", event => {

    event.preventDefault();

    dropZone.classList.remove("drag-over");

    const files = Array.from(event.dataTransfer.files);

    files.forEach(file => {
        uploadPdf(file);
    });

});


/* =====================================================
   15. PREVENT HTML INJECTION
===================================================== */

function escapePdfHtml(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


/* =====================================================
   16. INITIALIZE PDF MODULE
===================================================== */

async function initializePdfModule() {

    updateDocumentDropdowns();

    renderUploadedDocuments();

    await loadSavedDocuments();

    console.log("PDFChat AI PDF module initialized.");

}

initializePdfModule();

