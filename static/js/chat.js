document.addEventListener('DOMContentLoaded', () => {
    let currentUser = null;
    let selectedUserId = null;
    let chatPollingInterval = null;

    // DOM Elements
    const myName = document.getElementById('myName');
    const myProfile = document.getElementById('myProfile');
    const logoutBtn = document.getElementById('logoutBtn');

    const tabBtns = document.querySelectorAll('.tab-btn');
    const activeChatsList = document.getElementById('active-chats');
    const recommendedList = document.getElementById('recommended');

    const chatArea = document.getElementById('chatArea');
    const chatInterface = document.getElementById('chatInterface');
    const noChatSelected = document.getElementById('noChatSelected');
    const backBtn = document.getElementById('backBtn');

    const chatAvatar = document.getElementById('chatAvatar');
    const chatUsername = document.getElementById('chatUsername');
    const messageList = document.getElementById('messageList');
    const messageForm = document.getElementById('messageForm');
    const messageInput = document.getElementById('messageInput');

    const blockBtn = document.getElementById('blockBtn');
    const reportBtn = document.getElementById('reportBtn');
    const reportModal = document.getElementById('reportModal');
    const cancelReport = document.getElementById('cancelReport');
    const confirmReport = document.getElementById('confirmReport');

    // Context Menu Elements
    const contextMenu = document.getElementById('messageContextMenu');
    const copyMsgBtn = document.getElementById('copyMsgBtn');
    const deleteMsgBtn = document.getElementById('deleteMsgBtn');
    let selectedMessageElement = null;
    let selectedMessageText = "";

    // Initialization
    async function init() {
        try {
            const res = await fetch('/auth/me');
            if (!res.ok) {
                window.location.href = '/';
                return;
            }
            const data = await res.json();
            currentUser = data.user;

            // Setup Profile UI
            myName.textContent = currentUser.anonymous_name;
            const myAvatar = myProfile.querySelector('.avatar');
            myAvatar.textContent = currentUser.gender === 'Boy' ? 'B' : 'G';
            myAvatar.classList.add(currentUser.gender.toLowerCase());

            loadActiveChats();
            loadRecommendations();

            // Poll for active chats updates
            setInterval(loadActiveChats, 10000);

        } catch (err) {
            console.error('Failed to init:', err);
        }
    }

    // Load active chats
    async function loadActiveChats() {
        try {
            const res = await fetch('/api/chat/active');
            if (res.ok) {
                const data = await res.json();
                renderUserList(data.active_chats, activeChatsList, 'active');
            }
        } catch (err) {
            console.error(err);
        }
    }

    // Load recommendations
    async function loadRecommendations() {
        try {
            const res = await fetch('/users/recommend');
            if (res.ok) {
                const data = await res.json();
                renderUserList(data.users, recommendedList, 'discover');
            }
        } catch (err) {
            console.error(err);
        }
    }

    // Render user list
    function renderUserList(users, container, type) {
        if (!users || users.length === 0) {
            container.innerHTML = `<div class="empty-state">No ${type === 'active' ? 'active chats' : 'users found'}.</div>`;
            return;
        }

        container.innerHTML = '';
        users.forEach(u => {
            const li = document.createElement('li');
            li.className = 'user-item';
            const initial = u.gender === 'Boy' ? 'B' : 'G';
            const avatarClass = u.gender.toLowerCase();
            const statusClass = u.status === 'online' ? 'online' : 'offline';

            li.innerHTML = `
                <div class="avatar ${avatarClass}">${initial}</div>
                <div class="details">
                    <div class="name">${u.anonymous_name}</div>
                    <div class="meta">
                        <span class="status-indicator ${statusClass}">${u.status}</span>
                        <span class="lang-badge" style="background: var(--glass-hover);">${u.gender}</span>
                        <span class="lang-badge">${u.language}</span>
                    </div>
                </div>
            `;

            li.addEventListener('click', () => openChat(u));
            container.appendChild(li);
        });
    }

    // Open Chat
    function openChat(user) {
        selectedUserId = user.id;

        // UI updates
        noChatSelected.classList.add('hidden');
        chatInterface.classList.remove('hidden');
        chatArea.classList.add('active'); // For mobile

        chatUsername.textContent = user.anonymous_name;
        chatAvatar.textContent = user.gender === 'Boy' ? 'B' : 'G';
        chatAvatar.className = 'avatar ' + user.gender.toLowerCase();

        messageList.innerHTML = '<div class="loader-container"><span class="loader"></span></div>';

        fetchChatHistory();

        // Start polling for this chat
        if (chatPollingInterval) clearInterval(chatPollingInterval);
        chatPollingInterval = setInterval(fetchChatHistory, 3000);
    }

    async function fetchChatHistory() {
        if (!selectedUserId) return;

        try {
            const res = await fetch(`/api/chat/history/${selectedUserId}`);
            if (res.ok) {
                const data = await res.json();
                renderMessages(data.messages);
            }
        } catch (err) {
            console.error(err);
        }
    }

    function renderMessages(messages) {
        // Simple check to avoid full re-render if not needed
        // For production, a more robust diffing is better

        if (messages.length === 0) {
            messageList.innerHTML = '<div class="empty-state">Say hi to start the conversation!</div>';
            return;
        }

        const isScrolledToBottom = messageList.scrollHeight - messageList.clientHeight <= messageList.scrollTop + 50;

        messageList.innerHTML = '';
        messages.forEach(m => {
            const div = document.createElement('div');
            const isMe = m.sender_id === currentUser.id;
            div.className = `message ${isMe ? 'sent' : 'received'}`;

            // Ensure UTC parsing by appending 'Z' if missing (backend sends naive UTC)
            let dateStr = m.timestamp;
            if (dateStr && !dateStr.endsWith('Z') && !dateStr.includes('+')) {
                dateStr += 'Z';
            }
            const time = dateStr ? new Date(dateStr).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) : '';

            div.innerHTML = `
                <div class="msg-text-content">${m.message_text}</div>
                <div class="message-time">
                    <span>${time}</span>
                    ${isMe ? (m.is_read ? '<i class="ph-fill ph-checks" style="color:var(--primary)"></i>' : '<i class="ph ph-check"></i>') : ''}
                </div>
                <div class="msg-dropdown-btn"><i class="ph ph-caret-down"></i></div>
            `;

            const dropdownBtn = div.querySelector('.msg-dropdown-btn');
            dropdownBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation(); // prevent window click from firing immediately
                showContextMenu(e, div, m.message_text);
            });

            messageList.appendChild(div);
        });

        if (isScrolledToBottom) {
            messageList.scrollTop = messageList.scrollHeight;
        }
    }

    function showContextMenu(e, messageEl, text) {
        selectedMessageElement = messageEl;
        selectedMessageText = text;

        contextMenu.classList.remove('hidden');

        // Calculate position
        let x = e.clientX;
        let y = e.clientY;

        // Adjust if it goes off screen
        const menuWidth = 250;
        const menuHeight = 350; // approx

        if (x + menuWidth > window.innerWidth) x = window.innerWidth - menuWidth - 10;
        if (y + menuHeight > window.innerHeight) y = window.innerHeight - menuHeight - 10;

        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
    }

    document.addEventListener('click', (e) => {
        if (!contextMenu.classList.contains('hidden')) {
            // Only hide immediately if they clicked strictly outside
            if (!contextMenu.contains(e.target)) {
                contextMenu.classList.add('hidden');
            }
        }
    });

    // Context Menu Actions - Make all mock interactions work visually
    const menuItems = document.querySelectorAll('.context-menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            // Let specific handlers catch Copy/Delete if needed, otherwise just hide
            if (item.id !== 'copyMsgBtn' && item.id !== 'deleteMsgBtn') {
                contextMenu.classList.add('hidden');
            }
        });
    });

    const reactionItems = document.querySelectorAll('.reaction');
    reactionItems.forEach(reaction => {
        reaction.addEventListener('click', () => {
            contextMenu.classList.add('hidden');
        });
    });

    copyMsgBtn.addEventListener('click', () => {
        if (selectedMessageText) {
            navigator.clipboard.writeText(selectedMessageText)
                .then(() => {
                    contextMenu.classList.add('hidden');
                    alert('Message Copied!');
                })
                .catch(err => console.error('Failed to copy', err));
        }
    });

    deleteMsgBtn.addEventListener('click', () => {
        if (selectedMessageElement) {
            // Optimistically remove from UI for now
            selectedMessageElement.style.display = 'none';
            contextMenu.classList.add('hidden');
        }
    });

    // Send Message
    messageForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = messageInput.value.trim();
        if (!text || !selectedUserId) return;

        messageInput.value = ''; // clear immediately

        // Optimistically render
        const tempDiv = document.createElement('div');
        tempDiv.className = 'message sent temp';
        tempDiv.innerHTML = `${text} <span class="message-time">sending...</span>`;
        if (messageList.querySelector('.empty-state')) messageList.innerHTML = '';
        messageList.appendChild(tempDiv);
        messageList.scrollTop = messageList.scrollHeight;

        try {
            const res = await fetch('/api/chat/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    receiver_id: selectedUserId,
                    message_text: text
                })
            });

            if (!res.ok) {
                const data = await res.json();
                alert(data.error || 'Failed to send message');
                tempDiv.remove();
            } else {
                fetchChatHistory(); // Force refresh to get exact server timestamp
            }
        } catch (err) {
            console.error(err);
            tempDiv.remove();
        }
    });

    // Mobile Back
    backBtn.addEventListener('click', () => {
        chatArea.classList.remove('active');
        if (chatPollingInterval) clearInterval(chatPollingInterval);
        selectedUserId = null;
    });

    // Tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const target = btn.getAttribute('data-target');
            if (target === 'active-chats') {
                activeChatsList.classList.remove('hidden');
                recommendedList.classList.add('hidden');
                loadActiveChats();
            } else {
                activeChatsList.classList.add('hidden');
                recommendedList.classList.remove('hidden');
                loadRecommendations();
            }
        });
    });

    // Logout
    logoutBtn.addEventListener('click', async () => {
        await fetch('/auth/logout', { method: 'POST' });
        window.location.href = '/';
    });

    // Report functionality
    reportBtn.addEventListener('click', () => {
        reportModal.classList.remove('hidden');
    });

    cancelReport.addEventListener('click', () => {
        reportModal.classList.add('hidden');
    });

    confirmReport.addEventListener('click', async () => {
        const reason = document.getElementById('reportReason').value;
        try {
            const res = await fetch('/api/chat/report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reported_id: selectedUserId, reason })
            });
            if (res.ok) {
                alert('User reported successfully.');
                reportModal.classList.add('hidden');
            }
        } catch (err) {
            console.error(err);
        }
    });

    // Block functionality
    blockBtn.addEventListener('click', async () => {
        if (!confirm('Are you sure you want to block this user?')) return;
        try {
            const res = await fetch('/api/chat/block', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ blocked_id: selectedUserId })
            });
            if (res.ok) {
                alert('User blocked successfully.');
                chatArea.classList.remove('active');
                noChatSelected.classList.remove('hidden');
                chatInterface.classList.add('hidden');
                selectedUserId = null;
                if (chatPollingInterval) clearInterval(chatPollingInterval);
                loadActiveChats();
                loadRecommendations();
            }
        } catch (err) {
            console.error(err);
        }
    });

    // Start App
    init();
});
