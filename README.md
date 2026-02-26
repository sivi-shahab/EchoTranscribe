# EchoTranscribe - Real-time ID/EN Transcription Engine

EchoTranscribe is a high-performance, real-time transcription application built with React and the Gemini 2.5 Flash Native Audio API. It specializes in transcribing Indonesian and English conversations with automatic typo correction, grammar improvement, and speaker diarization.

## Features

- **Real-time Transcription**: Instant text output from live audio streams.
- **Bilingual Support**: Optimized for Indonesian and English.
- **Auto-Correction**: Automatically fixes typos and improves grammar in the transcription.
- **Speaker Diarization**: Distinguishes between different speakers (Speaker 1, Speaker 2).
- **Low Latency**: Uses direct PCM streaming for minimal delay.
- **Visual Feedback**: Real-time volume meter to monitor microphone input.

## Prerequisites

Before you begin, ensure you have the following installed on your local machine:

- [Node.js](https://nodejs.org/) (v18.0.0 or higher)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)
- A Google Gemini API Key (Get one for free at [Google AI Studio](https://aistudio.google.com/))

## Installation Steps

1. **Clone or Download the Project**
   Download the source code to your local machine.

2. **Install Dependencies**
   Open your terminal/command prompt, navigate to the project folder, and run:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a file named `.env` in the root directory of the project and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```
   *(Note: You can also use the `.env.example` file as a template)*

4. **Start the Development Server**
   Run the following command to start the app locally:
   ```bash
   npm run dev
   ```

5. **Access the Application**
   Once the server starts, open your browser and go to:
   `http://localhost:3000`

## How to Use

1. Click the **"Start Conversation"** button.
2. Grant microphone permissions when prompted by your browser.
3. Start speaking in Indonesian or English.
4. Watch the real-time transcription appear in the dashboard.

## Troubleshooting

- **No audio detected**: Ensure your microphone is not muted and that you have granted permission to the browser. Check the "Audio Engine" visualizer; if the bars are moving, the mic is working.
- **API Errors**: Double-check your `GEMINI_API_KEY` in the `.env` file. Ensure you have a stable internet connection.
- **Browser Compatibility**: Use modern browsers like Chrome, Edge, or Brave for the best experience with the Web Audio API.

## License

This project is for demonstration purposes.
