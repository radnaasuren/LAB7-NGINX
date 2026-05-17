from flask import Blueprint, jsonify, request, session
from sqlalchemy import text

from extensions import db
from models.post import Post
from models.user import User
from routes.auth_routes import admin_required

# Avoid loading multi‑MB JSON `images` into sort memory (MySQL error 1038)
_LIST_POSTS_SQL = text(
    """
    SELECT
        id,
        title,
        `titleLabel` AS title_label,
        `textLabel` AS text_label,
        author_id,
        created_at,
        IFNULL(JSON_LENGTH(COALESCE(youtube_urls, JSON_ARRAY())), 0) AS youtube_count,
        IFNULL(JSON_LENGTH(COALESCE(images, JSON_ARRAY())), 0) AS image_count,
        JSON_UNQUOTE(
            JSON_EXTRACT(COALESCE(images, JSON_ARRAY()), '$[0]')
        ) AS cover_image
    FROM posts
    ORDER BY created_at DESC
    """
)

post_bp = Blueprint("posts", __name__)


def _default_labels(title: str, body: str, title_label: str, text_label: str) -> tuple[str, str]:
    tl = (title_label or "").strip()
    if not tl:
        tl = (title or "").strip()[:255]
    xl = (text_label or "").strip()
    if not xl:
        first = next((ln.strip() for ln in body.splitlines() if ln.strip()), "")
        xl = (first or body.strip()[:50] or "Агуулга")[:255]
    return tl[:255], xl[:255]


def _normalize_str_list(value):
    if value is None:
        return []
    if not isinstance(value, list):
        return []
    out = []
    for item in value:
        s = str(item).strip()
        if s:
            out.append(s)
    return out


@post_bp.get("")
def list_posts():
    rows = db.session.execute(_LIST_POSTS_SQL).mappings().all()
    posts = []
    for row in rows:
        d = dict(row)
        ca = d.get("created_at")
        if ca is not None:
            d["created_at"] = ca.isoformat()
        posts.append(d)
    return jsonify({"posts": posts})


@post_bp.get("/<int:post_id>")
def get_post(post_id):
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"error": "Олдсонгүй"}), 404
    d = post.to_dict(include_body=True, include_media=True)
    author = User.query.get(post.author_id)
    d["author_username"] = author.username if author else None
    return jsonify(d)


@post_bp.post("")
@admin_required
def create_post():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    body = (data.get("body") or "").strip()
    if not title or not body:
        return jsonify({"error": "Гарчиг, агуулга шаардлагатай"}), 400
    raw_tl = (data.get("title_label") or data.get("titleLabel") or "").strip()
    raw_xl = (data.get("text_label") or data.get("textLabel") or "").strip()
    title_label, text_label = _default_labels(title, body, raw_tl, raw_xl)
    youtube_urls = _normalize_str_list(
        data.get("youtube_urls") or data.get("youtubeUrls")
    )
    images = _normalize_str_list(data.get("images"))
    uid = session["user_id"]
    post = Post(
        title=title,
        title_label=title_label,
        text_label=text_label,
        youtube_urls=youtube_urls,
        images=images,
        body=body,
        author_id=uid,
    )
    db.session.add(post)
    db.session.commit()
    return jsonify(post.to_dict()), 201


@post_bp.put("/<int:post_id>")
@admin_required
def update_post(post_id):
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"error": "Олдсонгүй"}), 404
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    body = (data.get("body") or "").strip()
    if not title or not body:
        return jsonify({"error": "Гарчиг, агуулга шаардлагатай"}), 400
    raw_tl = (data.get("title_label") or data.get("titleLabel") or "").strip()
    raw_xl = (data.get("text_label") or data.get("textLabel") or "").strip()
    title_label, text_label = _default_labels(title, body, raw_tl, raw_xl)
    youtube_urls = _normalize_str_list(
        data.get("youtube_urls") or data.get("youtubeUrls")
    )
    images = _normalize_str_list(data.get("images"))
    post.title = title
    post.title_label = title_label
    post.text_label = text_label
    post.youtube_urls = youtube_urls
    post.images = images
    post.body = body
    db.session.commit()
    return jsonify(post.to_dict())


@post_bp.delete("/<int:post_id>")
@admin_required
def delete_post(post_id):
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"error": "Олдсонгүй"}), 404
    db.session.delete(post)
    db.session.commit()
    return jsonify({"deleted": True})
