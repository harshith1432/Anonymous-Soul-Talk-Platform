from flask import Blueprint, request, jsonify, session
from models import db
from models.user_model import User
from models.message_model import Message
from models.moderation_model import Block, Report
from sqlalchemy import or_, and_

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/send', methods=['POST'])
def send_message():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401

    data = request.json
    receiver_id = data.get('receiver_id')
    message_text = data.get('message_text')
    
    if not receiver_id or not message_text:
        return jsonify({'error': 'Receiver ID and message text are required'}), 400

    # Ensure not blocked
    is_blocked = Block.query.filter(
        or_(
            and_(Block.blocker_id == user_id, Block.blocked_id == receiver_id),
            and_(Block.blocker_id == receiver_id, Block.blocked_id == user_id)
        )
    ).first()

    if is_blocked:
        return jsonify({'error': 'Cannot send message to this user'}), 403

    new_message = Message(
        sender_id=user_id,
        receiver_id=receiver_id,
        message_text=message_text
    )
    
    db.session.add(new_message)
    db.session.commit()
    
    return jsonify({
        'message': 'Message sent',
        'data': new_message.to_dict()
    }), 201

@chat_bp.route('/history/<string:other_user_id>', methods=['GET'])
def get_history(other_user_id):
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401

    messages = Message.query.filter(
        or_(
            and_(Message.sender_id == user_id, Message.receiver_id == other_user_id),
            and_(Message.sender_id == other_user_id, Message.receiver_id == user_id)
        )
    ).order_by(Message.timestamp.asc()).all()

    # Mark unread messages as read
    unread_messages = [m for m in messages if m.receiver_id == user_id and not m.is_read]
    for m in unread_messages:
        m.is_read = True
    
    if unread_messages:
        db.session.commit()

    return jsonify({
        'messages': [m.to_dict() for m in messages]
    })
    
@chat_bp.route('/active', methods=['GET'])
def get_active_chats():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401
        
    messages = Message.query.filter(
        or_(Message.sender_id == user_id, Message.receiver_id == user_id)
    ).order_by(Message.timestamp.desc()).all()
    
    active_user_ids = []
    seen = set()
    for m in messages:
        other_id = m.receiver_id if m.sender_id == user_id else m.sender_id
        if other_id not in seen:
            seen.add(other_id)
            active_user_ids.append(other_id)
            
    users = User.query.filter(User.id.in_(active_user_ids)).all()
    users_dict = {u.id: u.to_dict() for u in users}
    
    ordered_users = [users_dict[uid] for uid in active_user_ids if uid in users_dict]
    
    return jsonify({'active_chats': ordered_users})

@chat_bp.route('/block', methods=['POST'])
def block_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401

    blocked_id = request.json.get('blocked_id')
    if not blocked_id:
        return jsonify({'error': 'Blocked user ID required'}), 400

    existing_block = Block.query.filter_by(blocker_id=user_id, blocked_id=blocked_id).first()
    if not existing_block:
        new_block = Block(blocker_id=user_id, blocked_id=blocked_id)
        db.session.add(new_block)
        db.session.commit()

    return jsonify({'message': 'User blocked successfully'})

@chat_bp.route('/report', methods=['POST'])
def report_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401

    reported_id = request.json.get('reported_id')
    reason = request.json.get('reason', 'Inappropriate behavior')
    
    if not reported_id:
        return jsonify({'error': 'Reported user ID required'}), 400

    new_report = Report(reporter_id=user_id, reported_id=reported_id, reason=reason)
    db.session.add(new_report)
    db.session.commit()

    return jsonify({'message': 'User reported successfully'})
