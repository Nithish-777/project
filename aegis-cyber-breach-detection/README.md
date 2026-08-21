# AEGIS — Cyber Hacking Breach Detection System

AEGIS is an AI-powered cybersecurity dashboard for real-time network traffic analysis, anomaly detection, and threat mitigation. It combines a multi-model machine learning pipeline (Random Forest, Naive Bayes, SVM, LSTM) trained on the NSL-KDD benchmark dataset with an interactive React dashboard and Gemini-powered threat analysis.

## Features

- **Real-Time Detection** — classifies network traffic events as `SAFE`, `HACKING ATTEMPT`, `BREACH RISK`, or `ATTACK`
- **Multi-Model Threat Intelligence** — Random Forest, Naive Bayes, SVM, and LSTM models trained on the NSL-KDD dataset
- **Security Dashboard** — live risk score, active threats/anomalies, and attack-vector breakdowns
- **Traffic Inspector** — granular, color-coded view of network connections for forensic analysis
- **Defense Center** — status of firewall, IDS/IPS, WAF, and DDoS mitigation layers
- **AI Threat Analyst** — Gemini-generated, human-readable insights and downloadable security reports

## Tech Stack

- React 19 + TypeScript + Vite
- Recharts for data visualization
- Google Gemini API (`@google/genai`) for AI-generated threat insights

## Output Screens

| Security Dashboard | Traffic Inspector |
|---|---|
| ![Security Dashboard](docs/output-screens/security-dashboard.png) | ![Traffic Inspector](docs/output-screens/traffic-inspector.png) |

| Defense Center | AI Threat Analyst |
|---|---|
| ![Defense Center](docs/output-screens/defense-center.png) | ![AI Threat Analyst](docs/output-screens/ai-threat-analyst.png) |

<details>
<summary>Home screen</summary>

![Home Screen](docs/output-screens/home-screen.png)

</details>

## Getting Started

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env.local` file in the project root and set your Gemini API key:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```
3. Run the app:
   ```bash
   npm run dev
   ```

> `.env.local` is git-ignored — never commit real API keys to this repository.
