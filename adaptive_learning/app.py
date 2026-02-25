from flask import Flask, render_template, request, jsonify, session, redirect, url_for
from flask_session import Session
from datetime import datetime
import secrets
import models
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = secrets.token_hex(16)
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_FILE_DIR'] = os.path.join(os.path.dirname(__file__), 'flask_session_data')
os.makedirs(app.config['SESSION_FILE_DIR'], exist_ok=True)
Session(app)

app.jinja_env.globals.update(min=min)
@app.route('/')
def index():
    if 'student_id' in session:
        return redirect(url_for('dashboard'))
    return render_template('index.html')

@app.route('/auth')
def auth():
    if 'student_id' in session:
        return redirect(url_for('dashboard'))
    return render_template('auth.html')

@app.route('/api/signup', methods=['POST'])
def signup():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    
    if models.get_student_by_email(email):
        return jsonify({"success": False, "message": "Email already exists"}), 400
        
    student = models.create_student(name, email, password)
    session['student_id'] = student['student_id']
    session['name'] = student['name']
    
    return jsonify({
        "success": True, 
        "message": "Account created successfully!",
        "student_id": student['student_id']
    })

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    student = models.verify_student(email, password)
    if student:
        session['student_id'] = student['student_id']
        session['name'] = student['name']
        
        # Update last login and activity log
        today = datetime.now().strftime("%Y-%m-%d")
        if student['last_login'] != today:
            if student['last_login']:
                # Calculate streak
                last_login_date = datetime.strptime(student['last_login'], "%Y-%m-%d")
                today_date = datetime.strptime(today, "%Y-%m-%d")
                if (today_date - last_login_date).days == 1:
                    student['streak'] += 1
                else:
                    student['streak'] = 1
            else:
                student['streak'] = 1
                
            student['last_login'] = today
            if today not in student['activity_log']:
                student['activity_log'].append(today)
            models.update_student(student)
            
        return jsonify({"success": True, "message": "Login successful!"})
    
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

@app.route('/api/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

def login_required(f):
    def wrap(*args, **kwargs):
        if 'student_id' not in session:
            return redirect(url_for('auth'))
        return f(*args, **kwargs)
    wrap.__name__ = f.__name__
    return wrap

@app.route('/dashboard')
@login_required
def dashboard():
    student = models.get_student_by_id(session['student_id'])
    return render_template('dashboard.html', student=student)

@app.route('/games')
@login_required
def games():
    student = models.get_student_by_id(session['student_id'])
    return render_template('games.html', student=student)

@app.route('/games/memory')
@login_required
def memory_match():
    student = models.get_student_by_id(session['student_id'])
    return render_template('memory_match.html', student=student)

@app.route('/games/quiz')
@login_required
def speed_quiz():
    student = models.get_student_by_id(session['student_id'])
    return render_template('speed_quiz.html', student=student)

@app.route('/games/scramble')
@login_required
def word_scramble():
    student = models.get_student_by_id(session['student_id'])
    return render_template('word_scramble.html', student=student)

@app.route('/games/pattern')
@login_required
def pattern_quest():
    student = models.get_student_by_id(session['student_id'])
    return render_template('pattern_quest.html', student=student)

@app.route('/api/save-progress', methods=['POST'])
@login_required
def save_progress():
    data = request.json
    game_id = data.get('game_id')
    xp_earned = data.get('xp', 0)
    score = data.get('score', 0)
    level = data.get('level', 0)
    
    student = models.get_student_by_id(session['student_id'])
    
    # Update global stats
    student['xp'] += xp_earned
    if xp_earned > 0:
        student['games_played'] += 1
        
    # Recalculate level (every 100 XP is a level)
    student['level'] = max(1, (student['xp'] // 100) + 1)
    
    # Update game specific stats
    if game_id and game_id in student['game_progress']:
        game_stats = student['game_progress'][game_id]
        if xp_earned > 0:
            game_stats['plays'] += 1
            
        if 'best_score' in game_stats and score > game_stats['best_score']:
            game_stats['best_score'] = score
            
        if 'best_level' in game_stats and level > game_stats['best_level']:
            game_stats['best_level'] = level
            
    # Achievements logic
    if student['games_played'] >= 1 and "first_game" not in student['achievements']:
        student['achievements'].append("first_game")
    if student['streak'] >= 3 and "streak_3" not in student['achievements']:
        student['achievements'].append("streak_3")
    if student['level'] >= 2 and "level_2" not in student['achievements']:
        student['achievements'].append("level_2")
        
    models.update_student(student)
    return jsonify({"success": True, "xp": student['xp'], "level": student['level']})

@app.route('/progress')
@login_required
def progress():
    student = models.get_student_by_id(session['student_id'])
    return render_template('progress.html', student=student)

@app.route('/leaderboard')
@login_required
def leaderboard():
    student = models.get_student_by_id(session['student_id'])
    return render_template('leaderboard.html', student=student)

@app.route('/api/student-data')
@login_required
def student_data():
    student = models.get_student_by_id(session['student_id'])
    return jsonify(student)

@app.route('/api/leaderboard')
@login_required
def get_leaderboard():
    students = models.get_all_students_sorted()
    # Strip sensitive data
    public_leaderboard = [
        {"name": s["name"], "xp": s["xp"], "level": s["level"], "student_id": s["student_id"]}
        for s in students
    ]
    return jsonify(public_leaderboard)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
