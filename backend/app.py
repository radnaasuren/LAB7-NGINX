import os

from dotenv import load_dotenv

load_dotenv()

from flask import Flask
from flask_cors import CORS

from bootstrap import bootstrap_database
from config import Config
from extensions import db
from routes.auth_routes import auth_bp
from routes.post_routes import post_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    app.secret_key = app.config["SECRET_KEY"]

    CORS(
        app,
        supports_credentials=True,
        origins=[app.config["FRONTEND_ORIGIN"]],
        allow_headers=["Content-Type"],
    )

    db.init_app(app)
    with app.app_context():
        bootstrap_database()

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(post_bp, url_prefix="/api/posts")

    @app.get("/")
    def index():
        return {
            "service": "Lab7 API",
            "health": "/api/health",
            "hint": "Open the frontend (e.g. http://localhost:8080), not this port alone.",
        }

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

if __name__ == "__main__":
    # Default 5001: macOS often uses port 5000 for AirPlay (HTTP may return 403, not Flask).
    port = int(os.environ.get("PORT", "5001"))
    debug = os.environ.get("FLASK_DEBUG") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug)
