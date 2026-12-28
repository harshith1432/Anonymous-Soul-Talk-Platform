# SoulConnect – Anonymous Conversation Platform

[![CI](https://github.com/harshith1432/Anonymous-Soul-Talk-Platform/actions/workflows/ci.yml/badge.svg)](https://github.com/harshith1432/Anonymous-Soul-Talk-Platform/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Python](https://img.shields.io/badge/python-3.12-blue.svg)

SoulConnect is a fully anonymous, production-ready conversation platform built with a modern Glassmorphism UI, Python Flask, and PostgreSQL. It is designed for individuals who fear social judgment, allowing them to communicate freely and safely without revealing their true identities.

---

## 🌟 Key Features

### 1. **Complete Anonymity**
- No real names, emails, or phone numbers are required for sign up.
- Users create their own unique "Anonymous Username" during registration.
- Avatars are auto-generated based on selected gender (Boy/Girl).

### 2. **Intelligent Discover & Matching**
- Users can discover new people based on their spoken mother tongue/language.
- The "Discover" tab recommends online users who speak the same language.

### 3. **Real-time Chat Experience**
- Instant messaging with a modern UI reminiscent of popular chat apps.
- WhatsApp-style message dropdown menus for actions like Copy and Delete.
- Real-time timestamps converted to the user's local timezone.
- Message history is securely stored and retrieved seamlessly.

### 4. **Privacy & Moderation**
- **Block functionality:** Users can block individuals they no longer wish to interact with, preventing further messages.
- **Report system:** Users can report accounts for spam, harassment, or inappropriate behavior to site administrators.

### 5. **Premium Glassmorphism UI**
- Built entirely with Vanilla CSS using modern glassmorphism design principles (blurred backgrounds, translucent panels).
- Fully responsive layout that adapts to both mobile devices and desktop screens.
- Smooth CSS animations, hover effects, and transitions for a native app feel.

---

## 🛠 Tech Stack

**Frontend Layer:**
- **HTML5 & CSS3:** Semantic HTML and rich vanilla CSS using CSS Variables for easy theming.
- **JavaScript (Vanilla):** No heavy frameworks. Uses native Fetch API for asynchronous background polling and DOM manipulation.
- **Phosphor Icons:** For high-quality, consistent, and lightweight UI icons.

**Backend Layer:**
- **Python 3.10+ & Flask:** A lightweight, modular backend using Flask Blueprints for clean architecture.
- **Werkzeug Security:** For secure password hashing (PBKDF2) and verification.
- **Flask-Session:** Secure user session management.

**Database Layer:**
- **PostgreSQL:** Robust relational database hosted via Neon Tech.
- **Flask-SQLAlchemy:** ORM mapping for safe and efficient database queries.

---

## 🏗 Architecture Details

SoulConnect follows a robust **Model-View-Controller (MVC)** architectural pattern:

- **Models (`models/`):** Defines the PostgreSQL database schema.
  - `User`: Handles authentication, language preferences, and gender.
  - `Message`: Stores chat history, read receipts, and timestamps.
  - `Block` & `Report`: Handles moderation and safety relations.
- **Controllers (`routes/`):** Separated into logical Blueprints.
  - `/auth`: Login, registration, session validation.
  - `/users`: Discovering and recommending users.
  - `/api/chat`: Sending messages, retrieving history, blocking, and reporting.
- **Views (`templates/`):** Jinja2 HTML templates serving the frontend SPA-like interface.

*Note on Real-time communication:* To maintain backend simplicity and lower server overhead, the application currently uses highly optimized, short-interval HTTP polling to fetch active chats and messages, mimicking WebSocket real-time capabilities without the infrastructure requirements.

---

## 🚀 Setup & Run Local Environment

### Prerequisites
- Python 3.10 or higher installed.
- Access to the Neon Tech PostgreSQL database (supplied in the `.env` file).

### Installation Steps

1. **Install Dependencies**
   Run the following command to install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Environment Variables**
   Ensure an `.env` file is present in the project root containing your Database URL and Secret Key:
   ```env
   DATABASE_URL="postgresql://neondb_owner:npg_qSCKmBjOI6f7@ep-fragrant-smoke-aikq2m1t-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   SECRET_KEY="your-super-secret-key-change-in-production"
   ```

3. **Database Initialization & Server Start**
   The application is configured to automatically create the necessary database tables on its first run via SQLAlchemy's `create_all()`.
   Start the server by running:
   ```bash
   python app.py
   ```

4. **Access the Application**
   Open your preferred web browser and navigate to:
   `http://127.0.0.1:5000/`

---

## 🔐 Security Considerations
- All passwords are cryptographically hashed before being stored in the DB.
- User sessions are strictly managed via secure cookies.
- Backend routes validate ownership before allowing actions (e.g., you cannot delete or read someone else's messages).
- SQL Injection protection is handled natively by the SQLAlchemy ORM.

## 📄 License
MIT License. Free to use and modify for non-commercial and commercial purposes.
