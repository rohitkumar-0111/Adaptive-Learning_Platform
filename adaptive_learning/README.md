# EvoLearn - Adaptive Learning Platform 🚀

A next-generation, gamified adaptive learning platform built with Python (Flask) and vanilla HTML/CSS/JS. It features a premium dark-mode UI with glassmorphism, smooth animations, and interactive learning games designed to boost memory, reflexes, vocabulary, and pattern recognition.

![EvoLearn Preview](https://via.placeholder.com/800x450.png?text=EvoLearn+Adaptive+Learning+Platform)

## ✨ Features

- **Premium UI/UX:** Dark mode, glassmorphism cards, dynamic particle backgrounds, and fluid 60fps animations.
- **Secure Authentication:** Custom session management and encrypted password hashing (Werkzeug).
- **Interactive Dashboard:** Tracks XP, live streak counting, total level progression, and recommends recent activities.
- **Global Leaderboard:** Ranked competitive ladder for all students based on their earned XP.
- **4 Interactive Mini-Games:**
  - **🧠 Memory Match**: Test your visual tracking with emoji card pairs.
  - **⚡ Speed Quiz**: Rapid-fire general knowledge trivia under a strict 15s timer.
  - **🔤 Word Scramble**: Unscramble mixed letters across 5 difficulty levels.
  - **🧩 Pattern Quest**: A challenging Simon-style sequence memory game.

## 🛠️ Technology Stack

- **Backend:** Python 3, Flask, Flask-Session, Werkzeug.
- **Frontend:** Vanilla HTML5, CSS3 (Custom Variables, Flexbox/Grid), JavaScript (ES6+).
- **Database:** Stateless JSON file backend (`students.json`) for lightweight portability.

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

You need [Python 3.8+](https://www.python.org/downloads/) installed on your system. 

### Installation

1. Clone this repository (or download the ZIP):
   ```bash
   git clone https://github.com/YOUR-USERNAME/adaptive-learning-platform.git
   cd adaptive-learning-platform
   ```

2. (Optional but recommended) Create a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running the App

1. Start the Flask development server:
   ```bash
   python app.py
   ```

2. Open your web browser and navigate to:
   ```text
   http://localhost:5000
   ```

## 📂 Project Structure

```text
adaptive_learning/
├── app.py                  # Main Flask application & routes
├── models.py               # Data models & JSON read/write logic
├── requirements.txt        # Python dependencies
├── templates/              # HTML Frontend Templates
│   ├── base.html           # Base layout (navbar, toast, particles)
│   ├── index.html          # Landing page
│   ├── auth.html           # Login/Signup page
│   ├── dashboard.html      # Student dashboard
│   ├── games.html          # Games hub
│   ├── progress.html       # Progress & statistics tracker
│   ├── leaderboard.html    # Global leaderboard ranking
│   └── (game templates...) # memory_match, speed_quiz, etc.
└── static/                 # Static Assets
    ├── css/style.css       # Core design system
    ├── js/                 # Logic for animations, auth, and games
    └── data/students.json  # JSON data store
```

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.
