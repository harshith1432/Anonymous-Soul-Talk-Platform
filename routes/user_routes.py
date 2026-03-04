from flask import Blueprint, request, jsonify, session
from models import db
from models.user_model import User
from models.moderation_model import Block
from sqlalchemy import not_, or_

user_bp = Blueprint('users', __name__)

@user_bp.route('/recommend', methods=['GET'])
def recommend_users():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401
        
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({'error': 'User not found'}), 404

    # Get optional filters from query args
    opposite_gender = request.args.get('opposite_gender', 'false').lower() == 'true'
    
    # Get users blocked by or who blocked the current user
    blocked_by_me = [b.blocked_id for b in Block.query.filter_by(blocker_id=user_id).all()]
    blocked_me = [b.blocker_id for b in Block.query.filter_by(blocked_id=user_id).all()]
    excluded_ids = blocked_by_me + blocked_me + [user_id]

    query = User.query.filter(not_(User.id.in_(excluded_ids)))
    
    # Always match mother tongue primarily
    query = query.filter(User.language == current_user.language)
    
    if opposite_gender:
        target_gender = 'boy' if current_user.gender.lower() == 'girl' else 'girl'
        query = query.filter(User.gender.ilike(target_gender))
        
    # Order by online status first, then limit
    query = query.order_by(User.status.desc(), User.last_seen.desc())
    
    recommended_users = query.limit(20).all()
    
    return jsonify({
        'users': [u.to_dict() for u in recommended_users]
    })
