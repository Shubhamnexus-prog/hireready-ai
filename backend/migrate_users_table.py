
from sqlalchemy import inspect

# Load application configuration first
from app.config import settings

from app.database.connection import Base, engine
from app.models.user import User


def migrate_users_table():

    inspector = inspect(engine)
    tables = inspector.get_table_names()

    # Create tables if users table does not exist
    if "users" not in tables:
        Base.metadata.create_all(bind=engine)
        print("Users table created successfully.")
        return

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("users")
    }

    migrations = {
        "full_name": (
            "ALTER TABLE users "
            "ADD COLUMN full_name VARCHAR(120) NOT NULL DEFAULT ''"
        ),
        "hashed_password": (
            "ALTER TABLE users "
            "ADD COLUMN hashed_password VARCHAR(255)"
        ),
        "is_active": (
            "ALTER TABLE users "
            "ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT 1"
        ),
        "created_at": (
            "ALTER TABLE users "
            "ADD COLUMN created_at DATETIME"
        )
    }

    with engine.begin() as connection:

        for column_name, sql in migrations.items():

            if column_name not in existing_columns:

                connection.exec_driver_sql(sql)

                print(
                    f"Added database column: {column_name}"
                )

            else:

                print(
                    f"Already exists: {column_name}"
                )

    print("\nUsers table migration completed successfully.")

    # Verify final structure
    updated_inspector = inspect(engine)

    print("\nUpdated users table columns:")

    for column in updated_inspector.get_columns("users"):
        print("-", column["name"])


if __name__ == "__main__":
    migrate_users_table()
