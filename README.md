# PDFChat AI – AI-Powered Document Intelligence and PDF Assistant

## 1. Project Title

**PDFChat AI – AI-Powered Document Intelligence and PDF Assistant**

**Project Category:** AI Integration-Based Project  
**Project Type:** Full-Stack Web-Based Application

## 2. Project Description

PDFChat AI is a full-stack, AI-powered web application designed to make understanding and interacting with PDF documents easier and more efficient.

The application allows users to upload PDF documents and interact with their content using artificial intelligence. Users can ask questions about uploaded documents, generate summaries, extract important key points, and create quizzes based on the document content.

The project integrates Google's Gemini 2.5 Flash model for AI-powered document analysis and Supabase for authentication, PostgreSQL database management, and cloud file storage.

The application provides a user-friendly interface with document management, conversation history, PDF export, and light and dark themes.

## 3. Problem Statement

Reading and understanding lengthy PDF documents can be time-consuming and difficult, especially when users need to locate specific information, identify important concepts, or prepare for examinations.

Traditional PDF readers mainly provide document viewing capabilities and do not offer intelligent interaction with document content.

Users often need to manually read entire documents, search for information, prepare summaries, and create questions for revision.

Therefore, there is a need for an intelligent document assistant that can simplify document understanding, provide quick answers, extract important information, and support learning through automated quiz generation.

## 4. Objectives

The main objectives of PDFChat AI are:

- To develop an AI-powered PDF document assistant.
- To enable users to upload and manage PDF documents.
- To provide interactive question answering based on uploaded document content.
- To generate meaningful summaries of lengthy documents.
- To automatically extract important key points.
- To generate quizzes for learning and self-assessment.
- To implement secure user registration and login.
- To store user documents and conversations using Supabase.
- To provide PDF export functionality.
- To develop a responsive and user-friendly interface.

## 5. Project Features

### User Authentication
- User registration and login.
- Supabase-based authentication.
- Protected application dashboard.
- Logout functionality.

### PDF Document Management
- Upload PDF documents.
- Extract text from PDF files.
- View uploaded documents.
- Restore previously uploaded documents after login.
- Rename documents.
- Delete documents from cloud storage and the database.

### AI-Powered Document Interaction
- Ask questions about uploaded PDF documents.
- Receive AI-generated answers.
- Generate document summaries.
- Extract important key points.
- Generate quizzes based on document content.

### Conversation Management
- Save chat conversations.
- Maintain conversation history.
- Access previous conversations.
- Rename conversations.

### Additional Features
- Export generated content as PDF.
- Light and dark theme support.
- User-specific document storage.
- User-friendly dashboard.

## 6. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| AI Model | Gemini 2.5 Flash |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Cloud Storage | Supabase Storage |
| PDF Processing | PDF.js |
| PDF Export | jsPDF |
| Environment Configuration | dotenv |
| API Communication | Fetch API, JSON |
| Development Tools | Visual Studio Code, npm |

## 7. Frontend Architecture and Technologies

The frontend is responsible for providing the user interface and handling user interactions.

### Technologies Used

- **HTML5:** Provides the structure of the application.
- **CSS3:** Handles styling, layout, responsive design, and themes.
- **JavaScript:** Implements application functionality and communicates with backend APIs.
- **PDF.js:** Extracts text from uploaded PDF documents.
- **Supabase JavaScript Client:** Connects the frontend to Supabase authentication, database, and storage services.

### Frontend Components

**index.html**
- Main application dashboard.
- Document viewer.
- Chat interface.
- AI feature navigation.

**auth.html**
- User registration interface.
- User login interface.

**css/style.css**
- Application styling.
- Dashboard layout.
- Light and dark themes.
- Responsive interface.

**js/app.js**
- Application navigation.
- Chat functionality.
- AI feature integration.
- Conversation history.
- Summary, key points, and quiz functionality.
- PDF export functionality.

**js/pdf.js**
- PDF upload and text extraction.
- Document selection and management.
- Saved document restoration.
- Rename and delete operations.

**js/supabase.js**
- Initializes the frontend Supabase client.

**js/auth.js**
- Handles user registration and login.

**js/auth-guard.js**
- Protects authenticated application pages.

**js/logout.js**
- Handles user logout.

## 8. Backend Architecture and Technologies

The backend is developed using Node.js and Express.js.

It receives requests from the frontend, validates user authentication, communicates with the Gemini AI model, and returns generated results.

### Technologies Used

- Node.js
- Express.js
- Google GenAI SDK
- Supabase JavaScript SDK
- dotenv
- CORS

### Backend Responsibilities

1. Receive API requests from the frontend.
2. Validate the user's Supabase access token.
3. Receive document text and user instructions.
4. Send appropriate prompts to Gemini 2.5 Flash.
5. Process AI-generated responses.
6. Return results to the frontend.
7. Handle errors and invalid requests.

The backend also uses environment variables to protect API credentials.

## 9. Supabase Database Integration

Supabase is used as the backend database and cloud services platform.

The project uses Supabase for three major purposes:

### PostgreSQL Database

Stores:
- User profile information.
- Uploaded document details.
- Conversation information.
- Chat messages.

### Supabase Authentication

Handles:
- User registration.
- Login and session management.
- User identity verification.

### Supabase Storage

A private storage bucket named `pdf-documents` stores uploaded PDF files.

Documents are organized using user-specific storage paths so that users can access their own files.

### Database Integration Flow

1. A user registers or logs in.
2. Supabase authenticates the user.
3. The user uploads a PDF document.
4. The PDF is stored in Supabase Storage.
5. Document information is inserted into the PostgreSQL `documents` table.
6. Conversation details and messages are stored in their respective tables.
7. The application retrieves the user's saved documents and conversations when required.

## 10. Database Schema / Tables

The project uses four main PostgreSQL tables.

### 10.1 profiles

Stores additional user profile information.

| Column | Description |
|---|---|
| id | User ID linked to Supabase Auth |
| full_name | User's full name |
| created_at | Profile creation timestamp |

### 10.2 documents

Stores information about uploaded PDF documents.

| Column | Description |
|---|---|
| id | Unique document ID |
| user_id | ID of the document owner |
| file_name | Uploaded PDF file name |
| extracted_text | Text extracted from the PDF |
| storage_path | Location of the PDF in Supabase Storage |
| created_at | Document creation timestamp |

### 10.3 conversations

Stores user conversation information.

| Column | Description |
|---|---|
| id | Unique conversation ID |
| user_id | ID of the conversation owner |
| document_id | Related document ID, when applicable |
| title | Conversation title |
| created_at | Conversation creation timestamp |

### 10.4 messages

Stores individual messages in conversations.

| Column | Description |
|---|---|
| id | Unique message ID |
| conversation_id | Related conversation ID |
| user_id | ID of the message owner |
| role | Message role: user or assistant |
| content | Message content |
| created_at | Message creation timestamp |

### Database Relationships

- One authenticated user can have a profile.
- One user can upload multiple documents.
- One user can create multiple conversations.
- A conversation can contain multiple messages.
- A conversation can optionally be associated with a document.

**Data Security:** Row Level Security (RLS) policies are enabled to restrict access to user-owned records.

## 11. Authentication and Authorization

The application uses Supabase Authentication for user identity management.

### Authentication Process

1. A new user registers through the registration page.
2. Supabase processes the registration request.
3. The user's profile information is stored in the `profiles` table.
4. The user logs in using registered credentials.
5. Supabase provides an authenticated session and access token.
6. The application checks the session before displaying the protected dashboard.

### Authorization Process

- The frontend includes the Supabase access token in protected backend API requests.
- The Express backend validates the token using Supabase Auth.
- Unauthorized requests are rejected.
- PostgreSQL Row Level Security restricts database operations to authorized users.
- Supabase Storage policies restrict access to user-owned PDF files.

This ensures that users can access their own documents and conversations rather than other users' private information.

## 12. API Endpoints and Documentation

The backend exposes REST API endpoints through Express.js.

**Base URL (Local Development):**

`http://localhost:5000`

### API Endpoint Summary

| HTTP Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/api/health` | Check backend server status | Public |
| POST | `/api/chat` | Ask questions about PDF content | Required |
| POST | `/api/summarize` | Generate document summaries | Required |
| POST | `/api/keypoints` | Extract important key points | Required |
| POST | `/api/quiz` | Generate quizzes from document content | Required |

### API Request Flow

1. The frontend prepares the request using document text and the user's input.
2. The request is sent to the Express backend.
3. The backend validates the Supabase access token.
4. The backend processes the request using Gemini 2.5 Flash.
5. The generated response is returned to the frontend.
6. The frontend displays the result.

### Authentication Header

Protected API requests use a Bearer token:

`Authorization: Bearer YOUR_SUPABASE_ACCESS_TOKEN`

### Example Request Structure

The following illustrates the document-based request structure. Refer to the corresponding endpoint implementation in `server.js` for the exact fields required by each endpoint.

```json
{
  "documentText": "Extracted text from the uploaded PDF",
  "question": "What are the important concepts?"
}
```

### Health Check

**Method:** GET

**Endpoint:** `/api/health`

Used to verify whether the backend server is running.

**API Implementation:** The endpoint logic is available in `server.js`.

## 13. AI Integration Details

PDFChat AI integrates Google's Gemini API using the **Gemini 2.5 Flash** model.

### AI Provider

Google AI

### AI Model

Gemini 2.5 Flash

### Integration Technology

- Google GenAI SDK
- Node.js
- Express.js

### AI Functionalities

**1. Document-Based Question Answering**

Users can ask questions related to the uploaded PDF. The backend sends the extracted document content and question to Gemini, which generates a relevant response.

**2. Automatic Summarization**

The application sends the extracted PDF text to Gemini and generates a concise summary containing the main ideas.

**3. Important Key Point Extraction**

Gemini analyzes the document content and identifies important concepts, facts, and information.

**4. Quiz Generation**

Gemini generates quiz questions based on the uploaded document content to support learning and self-assessment.

### AI Processing Workflow

1. User uploads a PDF.
2. PDF.js extracts the document text.
3. The user selects an AI feature.
4. The frontend sends the request to the backend.
5. The backend validates authentication.
6. The backend sends the prompt and document content to Gemini 2.5 Flash.
7. Gemini processes the input and generates a response.
8. The backend returns the response.
9. The frontend displays the generated content.

## 14. Project Folder Structure

The main project directory is organized into frontend, backend, and Supabase integration components.

```text
PDFChat-AI/
│
├── css/
│   └── style.css
│
├── js/
│   ├── app.js
│   ├── pdf.js
│   ├── supabase.js
│   ├── auth.js
│   ├── auth-guard.js
│   └── logout.js
│
├── index.html
├── auth.html
│
├── server.js
├── supabaseClient.js
│
├── package.json
├── package-lock.json
├── .env
├── .gitignore
└── README.md
```

### Folder Responsibilities

| Component | Responsibility |
|---|---|
| css/ | Frontend styling |
| js/ | Frontend application logic |
| index.html | Main application dashboard |
| auth.html | Login and registration |
| server.js | Express backend and AI API endpoints |
| supabaseClient.js | Backend Supabase client configuration |
| package.json | Project dependencies and scripts |
| .env | Private environment configuration |
| .gitignore | Excludes sensitive and unnecessary files |
| README.md | Project documentation |

**Note:** Supabase database tables and storage policies are configured in the Supabase project. They are not automatically represented as local folders in this structure.

## 15. Installation and Setup Instructions

Follow these steps to run PDFChat AI locally.

### Step 1: Clone the Repository

```bash
git clone https://github.com/jampaniprathyusha12-creator/PDFChat-AI.git
```

### Step 2: Navigate to the Project Folder

```bash
cd PDFChat-AI
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file in the project root and configure the required credentials.

### Step 5: Configure Supabase

- Create a Supabase project.
- Configure the PostgreSQL tables.
- Enable Supabase Authentication.
- Create the private `pdf-documents` storage bucket.
- Configure the required database and storage RLS policies.
- Configure the authentication redirect URLs for the local application.

### Step 6: Start the Backend Server

```bash
npm run dev
```

### Step 7: Open the Application

Open the following URL in your browser:

`http://localhost:5000`

Register or log in to start using PDFChat AI.

## 16. Environment Variables Configuration

The project uses environment variables to protect API credentials and configure external services.

Create a `.env` file in the root directory.

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

### Environment Variable Description

| Variable | Purpose |
|---|---|
| GEMINI_API_KEY | Connects the backend to Google's Gemini API |
| PORT | Defines the backend server port |
| SUPABASE_URL | Supabase project URL |
| SUPABASE_ANON_KEY | Supabase publishable or anon API key |

**Security Guidelines:**

- Never upload `.env` to GitHub.
- Add `.env` to `.gitignore`.
- Never expose the Gemini API key in frontend JavaScript.
- Never use a Supabase service-role key in browser code.
- Use appropriate authentication and RLS policies.

## 17. Application Screenshots

Add screenshots of the actual working application in this section.

Create a folder named `screenshots` in the project root and save your screenshots inside it.

Suggested screenshots:

| Screenshot | Description |
|---|---|
| `01-login.png` | User login page |
| `02-register.png` | User registration page |
| `03-dashboard.png` | Main PDFChat AI dashboard |
| `04-pdf-upload.png` | PDF upload and document viewer |
| `05-ai-chat.png` | AI question-answering interface |
| `06-summary.png` | Generated document summary |
| `07-key-points.png` | Important key points |
| `08-quiz.png` | AI-generated quiz |
| `09-document-management.png` | Uploaded document management |
| `10-chat-history.png` | Saved conversation history |
| `11-dark-theme.png` | Dark theme interface |
| `12-supabase.png` | Supabase database and storage integration |

After adding the screenshots, use the following Markdown format to display them:

```markdown
### Login Page
![Login Page](screenshots/01-login.png)

### Main Dashboard
![Dashboard](screenshots/03-dashboard.png)

### PDF Upload
![PDF Upload](screenshots/04-pdf-upload.png)

### AI Chat
![AI Chat](screenshots/05-ai-chat.png)

### Document Summary
![Summary](screenshots/06-summary.png)

### Important Key Points
![Key Points](screenshots/07-key-points.png)

### Quiz Generation
![Quiz](screenshots/08-quiz.png)
```

## 18. Deployment Details

### Current Development Environment

The application has been configured and tested in a local development environment.

| Component | Development Configuration |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js and Express.js |
| Local Server | `http://localhost:5000` |
| AI Service | Google Gemini 2.5 Flash |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| File Storage | Supabase Storage |

### Production Deployment

Production deployment is a separate step from local development.

For deployment, the frontend and backend must be hosted on a suitable web hosting platform, with the production environment variables and Supabase authentication redirect URLs configured accordingly.

**Live Application URL:** To be added after deployment.

**GitHub Repository:**  
https://github.com/jampaniprathyusha12-creator/PDFChat-AI

## 19. Future Enhancements

The following improvements can be considered for future versions:

- Support for multiple document formats such as DOCX and TXT.
- Multiple PDF document analysis.
- Advanced semantic document search.
- Improved quiz evaluation and scoring.
- More advanced conversation management.
- Additional AI-powered document analysis features.
- Improved mobile responsiveness.
- Production deployment and performance optimization.

## 20. References and Documentation

The following official resources were used for development and technical reference.

1. **Google Gemini API Documentation:**  
   https://ai.google.dev/gemini-api/docs

2. **Supabase Documentation:**  
   https://supabase.com/docs

3. **Supabase JavaScript Client:**  
   https://supabase.com/docs/reference/javascript/introduction

4. **Supabase Authentication:**  
   https://supabase.com/docs/guides/auth

5. **Supabase PostgreSQL Database:**  
   https://supabase.com/docs/guides/database

6. **Supabase Storage:**  
   https://supabase.com/docs/guides/storage

7. **Supabase Row Level Security:**  
   https://supabase.com/docs/guides/database/postgres/row-level-security

8. **Node.js Documentation:**  
   https://nodejs.org/docs/latest/api/

9. **Express.js Documentation:**  
   https://expressjs.com/

10. **PDF.js Documentation:**  
    https://mozilla.github.io/pdf.js/

11. **MDN Web Documentation:**  
    https://developer.mozilla.org/

---

## Author

**Jampani Prathyusha**  
B.Tech – School of Computing and Data Science  
Sai University, Chennai

**Project:** PDFChat AI – AI-Powered Document Intelligence and PDF Assistant

**GitHub:**  
https://github.com/jampaniprathyusha12-creator

---

*PDFChat AI – Making Document Understanding Smarter with Artificial Intelligence.*
