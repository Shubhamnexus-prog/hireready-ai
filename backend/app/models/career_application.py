
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    Index,
    func,
)

from app.database.connection import Base


class CareerApplication(Base):

    __tablename__ = "career_applications"

    # Primary Key
    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    # Application Owner
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Company Information
    company = Column(
        String(200),
        nullable=False,
    )

    # Job Information
    job_title = Column(
        String(200),
        nullable=False,
    )

    job_url = Column(
        String(1000),
        nullable=True,
    )

    location = Column(
        String(200),
        nullable=True,
    )

    employment_type = Column(
        String(100),
        nullable=True,
    )

    # Application Status
    status = Column(
        String(50),
        nullable=False,
        default="Applied",
    )

    # Application Date
    applied_date = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Personal Notes
    notes = Column(
        Text,
        nullable=True,
    )

    # Record Creation
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Record Update
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    # Database Index
    __table_args__ = (
        Index(
            "ix_career_applications_user_status",
            "user_id",
            "status",
        ),
    )

    def __repr__(self):
        return (
            f"<CareerApplication("
            f"id={self.id}, "
            f"company='{self.company}', "
            f"job_title='{self.job_title}'"
            f")>"
        )
