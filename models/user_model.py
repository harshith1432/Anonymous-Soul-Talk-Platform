import uuid
from datetime import datetime, timezone
from models import db

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    anonymous_name = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=True)  # Added for login
    gender = db.Column(db.String(20), nullable=False)
    language = db.Column(db.String(50), nullable=False)
    interests = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    last_seen = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    status = db.Column(db.String(20), default='online') # online, offline
    session_token = db.Column(db.String(100), unique=True, nullable=True)
    
    # Relationships
    messages_sent = db.relationship('Message', foreign_keys='Message.sender_id', backref='sender', lazy='dynamic')
    messages_received = db.relationship('Message', foreign_keys='Message.receiver_id', backref='receiver', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'anonymous_name': self.anonymous_name,
            'gender': self.gender,
            'language': self.language,
            'interests': self.interests,
            'status': self.status,
            'last_seen': self.last_seen.isoformat() if self.last_seen else None
        }
