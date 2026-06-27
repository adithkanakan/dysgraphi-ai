# Dysgraphi.AI

An adaptive multi-modal writing system for neurodivergent learners, designed to support individuals with dysgraphia through real-time AI-powered feedback, personalized learning, and gamified exercises.

Built as a final year B.Tech project and submitted for publication in **Education and Information Technologies (Springer Nature)**, Manuscript ID: EAIT-D-26-03046.

---

## The Problem

Dysgraphia is a neurological learning disability affecting an estimated 10–30% of school-aged children, causing difficulties in handwriting, spelling, and written expression. Traditional tools either diagnose the condition or correct errors — none were built to actively teach writing skills to neurodivergent learners in an adaptive, personalized way.

Dysgraphi.AI fills that gap.

---

## Features

**Multi-Modal Input**
- Handwriting input via canvas — finger, stylus, or mouse
- Speech-to-text for users with motor challenges
- Typing assistant with real-time grammar and spelling feedback
- Text-to-speech for audio proof-listening

**AI-Powered Feedback**
- Real-time error detection across spelling, grammar, and sentence structure
- Humanized feedback with ratings and actionable suggestions
- Google Cloud Vision API for handwriting recognition and OCR
- Google Cloud Natural Language API for syntax and grammar analysis

**Adaptive Learning**
- Learning Mode with structured exercises focused on one skill at a time
- Free Writing Mode for distraction-free practice
- Progress Dashboard with visual performance tracking

**Gamified Learning**
- Word Unscrambler
- Sentence Builder
- Letter Tracer
- Pattern Mimic

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, TypeScript, HTML5, CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB / PostgreSQL |
| AI / APIs | Google Cloud Natural Language API, Google Cloud Vision API, Web Speech API |
| Visualization | Chart.js, D3.js |

---

## Performance

| Metric | Result |
|---|---|
| Handwriting Recognition Accuracy | 84.62% |
| Phonetic Spelling F1-Score | 0.90 |
| Grammar F1-Score | 0.86 |
| Sentence Structure F1-Score | 0.82 |
| System Latency | Under 1 second |
| Error Reduction over 8 weeks | 77% vs control group |

---

## Getting Started

### Prerequisites

- Node.js v18 or above
- npm or yarn
- Google Cloud account with Natural Language API and Vision API enabled

### Installation

```bash
# Clone the repository
git clone https://github.com/adithkanakan/dysgraphi-ai.git

# Navigate into the project
cd dysgraphi-ai

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Environment Variables

Create a `.env` file in the root directory and add your API keys:

```
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

---

## Project Structure

```
dysgraphi-ai/
├── components/
│   ├── Dashboard.tsx
│   ├── FreeWritingMode.tsx
│   ├── HandwritingMode.tsx
│   ├── LearningMode.tsx
│   ├── LearningGamesMode.tsx
│   ├── SpeechInputMode.tsx
│   ├── TextToSpeechMode.tsx
│   ├── TypingMode.tsx
│   ├── common/
│   └── games/
│       ├── WordUnscrambler.tsx
│       └── SentenceBuilder.tsx
├── context/
├── hooks/
├── services/
├── utils/
├── App.tsx
└── index.tsx
```

---

## Research Publication

This project was submitted as a research paper to:

**Journal:** Education and Information Technologies — Springer Nature  
**Title:** Dysgraphi.AI: An Adaptive Multi-Modal Writing System for Neurodivergent Learners  
**Manuscript ID:** EAIT-D-26-03046  
**Status:** Under Review  
**Authors:** Avani Sajeevan, Adith A, Adhithya K V, Alan Shaji, Anju A J

---

## Team

Built by a 4-member final year B.Tech team from the Department of Computer Science and Engineering (Artificial Intelligence and Data Science), Vimal Jyothi Engineering College, APJ Abdul Kalam Technological University.

---

## License

This project is intended for academic and research purposes.