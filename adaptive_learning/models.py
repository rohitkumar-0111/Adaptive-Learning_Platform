import json
import os
import uuid
from werkzeug.security import generate_password_hash, check_password_hash

DATA_FILE = os.path.join(os.path.dirname(__file__), 'static', 'data', 'students.json')

def load_data():
    if not os.path.exists(DATA_FILE):
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        with open(DATA_FILE, 'w') as f:
            json.dump({"students": []}, f)
    with open(DATA_FILE, 'r') as f:
        return json.load(f)

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=4)

def get_student_by_id(student_id):
    data = load_data()
    for student in data.get('students', []):
        if student['student_id'] == student_id:
            return student
    return None

def get_student_by_email(email):
    data = load_data()
    for student in data.get('students', []):
        if student['email'] == email:
            return student
    return None

def create_student(name, email, password):
    data = load_data()
    student_id = f"STU-{str(uuid.uuid4())[:7].upper()}"
    new_student = {
        "student_id": student_id,
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "xp": 0,
        "level": 1,
        "streak": 0,
        "last_login": "",
        "games_played": 0,
        "game_progress": {
            "memory_match": {"best_score": 0, "plays": 0},
            "speed_quiz": {"best_score": 0, "plays": 0},
            "word_scramble": {"best_level": 0, "plays": 0},
            "pattern_quest": {"best_score": 0, "plays": 0}
        },
        "achievements": [],
        "activity_log": []
    }
    data['students'].append(new_student)
    save_data(data)
    return new_student

def verify_student(email, password):
    student = get_student_by_email(email)
    if student and check_password_hash(student['password_hash'], password):
        return student
    return None

def update_student(updated_student):
    data = load_data()
    for i, student in enumerate(data['students']):
        if student['student_id'] == updated_student['student_id']:
            data['students'][i] = updated_student
            break
    save_data(data)

def get_all_students_sorted():
    data = load_data()
    return sorted(data.get('students', []), key=lambda x: x['xp'], reverse=True)
