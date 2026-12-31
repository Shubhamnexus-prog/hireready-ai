
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    func,
)

from app.database.connection import Base


class User(Base):

    __tablename__ = "users"

    # Primary Key
    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    # User Information
    full_name = Column(
        String(120),
        nullable=False,
    )

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )

    # Legacy database column
    password = Column(
        String(255),
        nullable=False,
    )

    # Current authentication password hash
    hashed_password = Column(
        String(255),
        nullable=True,
    )

    # Account Status
    is_active = Column(
        Boolean,
        default=True,
        nullable=False,
    )

    # Account Creation Date
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    def __repr__(self):
        return (
            f"<User(id={self.id}, "
            f"email='{self.email}')>"
        )
