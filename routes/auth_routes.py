import random
from flask import Blueprint, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from models import db
from models.user_model import User
import uuid

auth_bp = Blueprint('auth', __name__)

def generate_anonymous_name():
    return f"Soul_{random.randint(10000, 99999)}"

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    anonymous_name = data.get('anonymous_name')
    gender = data.get('gender')
    language = data.get('language')
    password = data.get('password')
    interests = data.get('interests', '')
    
    if not anonymous_name or not gender or not language or not password:
        return jsonify({'error': 'Username, gender, language, and password are required'}), 400
        
    # Ensure unique name
    if User.query.filter_by(anonymous_name=anonymous_name).first():
        return jsonify({'error': 'Username is already taken. Please choose another one.'}), 409
        
    session_token = str(uuid.uuid4())
    
    new_user = User(
        anonymous_name=anonymous_name,
        password_hash=generate_password_hash(password),
        gender=gender,
        language=language,
        interests=interests,
        session_token=session_token,
        status='online'
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    # Store in flask session
    session['user_id'] = new_user.id
    session['session_token'] = session_token
    session.modified = True
    
    return jsonify({
        'message': 'Registered successfully',
        'user': new_user.to_dict()
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    anonymous_name = data.get('anonymous_name')
    password = data.get('password')
    
    if not anonymous_name or not password:
        return jsonify({'error': 'Anonymous Name and Password are required'}), 400
        
    user = User.query.filter_by(anonymous_name=anonymous_name).first()
    
    if not user or not user.password_hash or not check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid credentials'}), 401
        
    session_token = str(uuid.uuid4())
    user.session_token = session_token
    user.status = 'online'
    db.session.commit()
    
    session['user_id'] = user.id
    session['session_token'] = session_token
    session.modified = True
    
    return jsonify({
        'message': 'Logged in successfully',
        'user': user.to_dict()
    }), 200

@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'error': 'Not authenticated'}), 401
        
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
        
    user.status = 'online'
    db.session.commit()
    
    return jsonify({'user': user.to_dict()})

@auth_bp.route('/logout', methods=['POST'])
def logout():
    user_id = session.get('user_id')
    if user_id:
        user = User.query.get(user_id)
        if user:
            user.status = 'offline'
            db.session.commit()
    
    session.clear()
    return jsonify({'message': 'Logged out successfully'})
