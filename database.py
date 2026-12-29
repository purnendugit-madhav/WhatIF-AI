import os

from uuid import uuid4
from datetime import datetime
from dotenv import load_dotenv

from sqlalchemy import (
    create_engine,
    String,
    DateTime,
    func,
    select
)

from sqlalchemy.engine import URL, make_url
from sqlalchemy.dialects.postgresql import JSONB

from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column,
    Session
)


load_dotenv()


# ==================================================
# DATABASE CONFIGURATION
# ==================================================

cloud_url = os.getenv("DATABASE_URL")


if cloud_url:

    DATABASE_URL = make_url(cloud_url).set(
        drivername="postgresql+psycopg"
    )

else:

    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg",
        username=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "5432")),
        database=os.getenv("DB_NAME", "whatif_ai")
    )


engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=2,
    max_overflow=0,
    pool_recycle=300,
    connect_args={
        "connect_timeout": 10
    }
)


# ==================================================
# BASE MODEL
# ==================================================

class Base(DeclarativeBase):
    pass


# ==================================================
# SIMULATION RECORDS
# ==================================================

class RunRecord(Base):

    __tablename__ = "simulation_runs"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True
    )

    run_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    input_data: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False
    )

    result_data: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        index=True
    )


# ==================================================
# INITIALIZE DATABASE
# ==================================================

def init_db():

    Base.metadata.create_all(engine)

    print("Database tables created successfully.")


# ==================================================
# SAVE SIMULATION
# ==================================================

def save_run(run_type, input_data, result_data):

    run_id = str(uuid4())

    with Session(engine) as session:

        record = RunRecord(
            id=run_id,
            run_type=run_type,
            input_data=input_data,
            result_data=result_data
        )

        session.add(record)

        session.commit()

    return run_id


# ==================================================
# RETRIEVE SIMULATION HISTORY
# ==================================================

def list_runs(limit=20):

    with Session(engine) as session:

        records = session.scalars(
            select(RunRecord)
            .order_by(RunRecord.created_at.desc())
            .limit(limit)
        ).all()

        return [

            {
                "id": record.id,
                "run_type": record.run_type,
                "input_data": record.input_data,
                "created_at": record.created_at
            }

            for record in records

        ]


# ==================================================
# RETRIEVE SPECIFIC SIMULATION
# ==================================================

def get_run(run_id):

    with Session(engine) as session:

        record = session.get(RunRecord, run_id)

        if record is None:

            return None

        return {
            "id": record.id,
            "run_type": record.run_type,
            "input_data": record.input_data,
            "result_data": record.result_data,
            "created_at": record.created_at
        }


# ==================================================
# INDEPENDENT DATABASE INITIALIZATION
# ==================================================

if __name__ == "__main__":

    init_db()