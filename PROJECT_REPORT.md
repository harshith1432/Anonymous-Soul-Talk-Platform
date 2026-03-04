# SoulConnect - Final Project Report

## 1. Executive Summary
**SoulConnect** is a fully anonymous web application built to facilitate secure, identity-free communications between individuals. Originating from the concept that many people fear social judgment and hesitate to share their feelings openly, SoulConnect provides a safe space where users can converse natively in their mother tongue without exposing any personal identifiers. 

The application was built across a comprehensive full-stack architecture using Python (Flask) for the backend, PostgreSQL for robust data management, and standard web technologies (HTML/CSS/JS) to deliver a modern, app-like "Glassmorphism" user interface.

## 2. Problem Statement
In modern social networks, users are inextricably linked to their digital identities (names, photos, phone numbers). This permanent record and public visibility often lead to social anxiety, self-censorship, and fear of judgment. Users lack a platform where they can seek advice, vent, or casually converse without immediate social repercussions.

## 3. Proposed Solution
SoulConnect solves this by enforcing absolute anonymity:
- **No PII (Personally Identifiable Information):** Registration does not ask for or store emails, phone numbers, or real names.
- **Abstract Identities:** Users create custom "Anonymous Usernames" and are assigned generic avatars based on their gender. 
- **Language-based Matching:** To foster genuine connection, the primary matching metric is the user's spoken language, breaking down conversational barriers immediately.

## 4. System Architecture
The platform was engineered using a lightweight, scalable **Model-View-Controller (MVC)** framework:

### 4.1 Backend (Python / Flask)
- **Modularity:** The backend is divided into Blueprints (`auth_routes.py`, `chat_routes.py`, `user_routes.py`) for clean separation of concerns.
- **Authentication:** Werkzeug's `generate_password_hash` and `check_password_hash` are used to secure credentials using PBKDF2 encryption. Flask-Session maintains the logged-in state securely across the application.
- **Real-Time Simulation:** Instead of employing complex and resource-heavy WebSocket protocols (like Socket.IO), the application utilizes HTTP polling at short intervals (every 3 seconds for active chats, every 10 seconds for user discovery). This provides a near real-time experience while significantly reducing backend infrastructure overhead.

### 4.2 Database (PostgreSQL / SQLAlchemy)
Hosted on Neon Tech, the PostgreSQL database guarantees ACID compliance and scalable storage.
There are four primary schema models:
- **User:** Stores the anonymous username, hashed password, gender, language, and account creation timestamps.
- **Message:** Stores the sender ID, receiver ID, the actual text payload, read receipt status, and a strictly enforced UTC timestamp.
- **Block:** A relational mapping preventing communication between specific `blocker_id` and `blocked_id`.
- **Report:** A moderation table tracking complaints against malicious behavior to maintain platform safety.

### 4.3 Frontend (Vanilla JS / CSS)
- **Glassmorphism Design:** The UI eschews typical flat designs for a premium "frosted glass" look. It uses CSS variables, backdrop filters (`backdrop-filter: blur()`), and CSS grid/flexbox for responsiveness.
- **Interactive Chat UI:** The frontend mimics popular applications like WhatsApp. It features intuitive hover-dropdown menus for message actions (Copy, Delete) and local timezone-corrected message timestamping.

## 5. Security & Moderation Implementations
To ensure the platform remains anonymous but safe:
- **Guarded Routes:** API endpoints strictly verify the `session['user_id']` against the requested action. Users cannot forge message senders or retrieve another user's chat history.
- **Blocking System:** Once user A blocks user B, the backend intercepts and halts any `POST` requests from B targeting A, successfully mitigating harassment.
- **Reporting System:** Administrators can query the `reports` table to take action against abusive accounts.

## 6. Challenges and Technical Resolutions
1. **Timestamp Synchronization:**
   - *Challenge:* Messages sent across different time zones displayed incorrect times on the frontend, breaking the immersion of real-time chat.
   - *Resolution:* Forced the Flask backend to explicitly stamp `datetime.now(timezone.utc)`. The frontend JavaScript was programmed to parse incoming naive strings as UTC (`+ 'Z'`) and automatically format them into the client's local 12-hour AM/PM format.
2. **Context Menu Interaction:**
   - *Challenge:* Creating a WhatsApp-style UI without heavy libraries.
   - *Resolution:* Custom Vanilla CSS absolute positioning tied to an injected dropdown caret on message hover, achieving the native app "feel" purely through DOM manipulation.

## 7. Conclusion
SoulConnect successfully meets its foundational goal: providing a sleek, secure, and entirely anonymous platform for human connection. By leveraging Flask and vanilla web technologies, the platform remains highly performant and easily deployable, offering a robust foundation for future scalability or the potential addition of true WebSockets as user counts grow.
