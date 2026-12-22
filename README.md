# Sindhi School of AI Learning (سنڌي اسڪول آف اي آءِ لرننگ)

## Overview
The **Sindhi School of AI Learning** is a next-generation intelligent education platform designed to teach advanced technology subjects—Artificial Intelligence, Data Science, and Programming—in the **Sindhi language**. 

At its core is **"Ustad Asnu" (استاد اَسنو)**, an AI persona that acts as a knowledgeable, patient, and culturally grounded teacher. The platform leverages the Google Gemini API to provide real-time, context-aware, and linguistically accurate educational interactions.

## Core Features

### 1. 🤖 Ustad Asnu (AI Persona)
- **Role:** Digital Teacher.
- **Language:** Pure, formal Sindhi (with English for technical terms where necessary).
- **Methodology:** Uses cultural analogies (e.g., explaining data pipelines using agriculture watercourses/Karia, or algorithms using Ajrak patterns) to make complex tech concepts relatable.

### 2. 📚 Specialized Teaching Modes
The application supports 7 distinct modes, each with a unique system prompt and behavior:
1.  **General Learning (عام سکيا):** Calm, structured explanations for general topics.
2.  **Live Teaching (لائيو ڪلاس):** YouTube-style, energetic persona that reacts to visual inputs/screens.
3.  **Code Workshop (ڪوڊنگ ورڪشاپ):** Focuses on syntax, logic, and debugging with Sindhi comments.
4.  **Quiz Mode (ذهني آزمائش):** Interactive MCQs and short-answer questions.
5.  **Project Builder (پروجيڪٽ بلڊر):** Acts as a Tech Lead to scaffold full projects.
6.  **Book Summarizer (ڪتاب جو خلاصو):** Summarizes uploaded documents into Sindhi concepts.
7.  **Translation Mode (ترجمو):** Precision translation between Sindhi, English, and Urdu.

### 3. 🎙️ Voice & Multimodal Interaction
- **Voice Input:** Integrated Web Speech API support for Sindhi (sd-PK) voice typing.
- **Attachments:** Users can upload images, PDFs, and text files for analysis.
- **Visual Learning:** The AI can "see" images provided by the user to explain code screenshots or diagrams.

## Technical Architecture

### Stack
- **Frontend:** React 19, TypeScript
- **Styling:** Tailwind CSS (Custom configured with Sindhi-themed colors like `sindh-blue`, `ajrak-red`)
- **AI Backend:** Google Gemini API (`@google/genai` SDK), specifically using the `gemini-3.8-flash` model.
- **Fonts:** `Noto Sans Arabic` for proper Sindhi script rendering.

### Key Files
- **`App.tsx`**: Main application controller. Handles state, UI layout, voice recording, and file uploads.
- **`services/geminiService.ts`**: Manages the connection to Google Gemini. Handles chat initialization, history, and mode switching.
- **`constants.ts`**: Contains the **System Prompts**, the strict "Trusted Knowledge Base" rules, and mode-specific instructions.
- **`components/Sidebar.tsx`**: A responsive, bilingual sidebar for navigating teaching modes.
- **`components/MessageBubble.tsx`**: Renders chat messages with Markdown support, code highlighting, and specific UI elements for "Live Mode" highlighting.

## Trusted Knowledge Base & Linguistic Rules
To ensure authority and correctness, the system prompt strictly adheres to specific Sindhi resources:
1.  **AMBILE** (Language Resources)
2.  **Sindhi Language Authority** (Dictionaries)
3.  **Encyclopedia Sindhiana** (Culture)
4.  **Standard Grammar Books** (e.g., Capt. George Stack)

*Rules:*
- No invented words.
- Cultural analogies must be authentic to Sindh.
- Prioritize Sindhi terminology over English unless technical constraints apply.

## Setup & Configuration

### Prerequisites
- Node.js
- A Google Gemini API Key

### Environment Variables
The application requires an API key to be available in the environment:
```env
GEMINI_API_KEY=your_google_gemini_api_key
```

### Installation
1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npx vercel dev
    ```

## License
This project is a dedicated educational tool for the Sindhi-speaking community.
