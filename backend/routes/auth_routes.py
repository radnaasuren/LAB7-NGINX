from functools import wraps

from flask import Blueprint, jsonify, request, session

from models.user import User

auth_bp = Blueprint("auth", __name__)


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({"error": "Нэвтрэх шаардлагатай"}), 401
        return view(*args, **kwargs)

    return wrapped


def admin_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({"error": "Нэвтрэх шаардлагатай"}), 401
        user = User.query.get(session["user_id"])
        if not user or not user.is_admin:
            return jsonify({"error": "Зөвхөн админ"}), 403
        return view(*args, **kwargs)

    return wrapped


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username or not password:
        return jsonify({"error": "Хэрэглэгчийн нэр, нууц үг оруулна уу"}), 400

    user = User.query.filter_by(username=username).first()

    if not user or user.password != password:
        return jsonify({"error": "Нэвтрэх мэдээлэл буруу байна"}), 401

    session.clear()
    session["user_id"] = user.id
    session["is_admin"] = bool(user.is_admin)

    return jsonify({"user": user.to_dict()})


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"ok": True})


@auth_bp.get("/me")
def me():
    if "user_id" not in session:
        return jsonify({"user": None})
    user = User.query.get(session["user_id"])
    if not user:
        session.clear()
        return jsonify({"user": None})
    return jsonify({"user": user.to_dict()})
