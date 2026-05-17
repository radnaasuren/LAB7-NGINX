import json

from sqlalchemy.sql import text

from extensions import db


def _json_list(value):
    if value is None:
        return []
    if isinstance(value, list):
        return value
    if isinstance(value, str):
        try:
            parsed = json.loads(value)
            return parsed if isinstance(parsed, list) else []
        except json.JSONDecodeError:
            return []
    return []


class Post(db.Model):
    __tablename__ = "posts"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    title_label = db.Column("titleLabel", db.String(255), nullable=False)
    text_label = db.Column("textLabel", db.String(255), nullable=False)
    youtube_urls = db.Column(db.JSON, nullable=False, server_default=text("'[]'"))
    images = db.Column(db.JSON, nullable=False, server_default=text("'[]'"))
    body = db.Column(db.Text, nullable=False)
    author_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP(6)"),
    )

    def to_dict(self, include_body=True, include_media=True, list_summary=False):
        data = {
            "id": self.id,
            "title": self.title,
            "title_label": self.title_label,
            "text_label": self.text_label,
            "author_id": self.author_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        urls = _json_list(self.youtube_urls)
        imgs = _json_list(self.images)
        if include_media:
            data["youtube_urls"] = urls
            data["images"] = imgs
        elif list_summary:
            data["youtube_count"] = len(urls)
            data["image_count"] = len(imgs)
            data["cover_image"] = imgs[0] if imgs else None
        if include_body:
            data["body"] = self.body
        return data
