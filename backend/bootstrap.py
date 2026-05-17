"""Create tables and seed default data when the database is empty."""

from extensions import db
from models.post import Post
from models.user import User


def bootstrap_database():
    db.create_all()
    if User.query.first() is not None:
        return

    admin = User(
        username="admin",
        email="admin@university.edu",
        password="admin123",
        is_admin=True,
    )
    db.session.add(admin)
    db.session.flush()

    db.session.add(
        Post(
            title="Их сургуулийн мэдээний системд тавтай морил",
            title_label="Тавтай морил",
            text_label="Танилцуулга",
            body=(
                "Энэхүү систем нь их сургуулийн мэдээ, зарлалыг нэг дороос харуулна. "
                "Админ эрхээр нэвтэрч шинэ мэдээ нэмж, засварлаж болно."
            ),
            author_id=admin.id,
        )
    )
    db.session.commit()
