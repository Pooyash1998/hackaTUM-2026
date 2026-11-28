"""SQLModel tables, see the PRD data model. Datetimes are timezone-aware UTC."""

from datetime import UTC, datetime

from sqlalchemy import JSON, Column
from sqlmodel import Field, SQLModel


def utcnow() -> datetime:
    return datetime.now(UTC)


def json_list():
    return Field(default_factory=list, sa_column=Column(JSON, nullable=False))


class Coordinator(SQLModel, table=True):
    __tablename__ = "coordinators"
    id: int | None = Field(default=None, primary_key=True)
    name: str
    organisation: str
    country: str
    visit_radius_km: float = 25


class Senior(SQLModel, table=True):
    __tablename__ = "seniors"
    id: int | None = Field(default=None, primary_key=True)
    first_name: str
    display_name: str | None = None  # how people address them, e.g. "Herr Weber"
    age: int | None = None
    country: str
    city: str = ""
    district: str = ""
    lat: float | None = None
    lon: float | None = None
    languages: list[str] = json_list()
    interests: list[str] = json_list()
    accessibility_needs: list[str] = json_list()
    # preferred slots in the senior's local time: [{"day": "thu", "start": "14:00", "end": "17:00"}]
    availability: list[dict] = json_list()
    coordinator_id: int = Field(foreign_key="coordinators.id", index=True)
    consent_recorded: bool = False
    created_at: datetime = Field(default_factory=utcnow)


class Volunteer(SQLModel, table=True):
    __tablename__ = "volunteers"
    id: int | None = Field(default=None, primary_key=True)
    name: str
    age: int
    country: str
    city: str = ""
    lat: float | None = None
    lon: float | None = None
    languages: list[str] = json_list()
    interests: list[str] = json_list()
    # free slots in the volunteer's local time
    availability: list[dict] = json_list()
    verified: bool = False
    skills: list[str] = json_list()
    created_at: datetime = Field(default_factory=utcnow)


class Request(SQLModel, table=True):
    """A task on the board, posted by a coordinator for a senior."""

    __tablename__ = "requests"
    id: int | None = Field(default=None, primary_key=True)
    senior_id: int = Field(foreign_key="seniors.id", index=True)
    category: str = "chat"  # key in CONFIG["categories"]
    title: str = ""
    description: str = ""
    mode: str = "remote"  # remote | in_person
    type: str = "call"  # call | visit | event, derived from category and mode
    language: str
    starts_at: datetime | None = None
    duration_minutes: int = 30
    credits: int = 10
    requires_verified: bool = False
    city: str = ""
    district: str = ""
    lat: float | None = None
    lon: float | None = None
    # {"day": "thu", "start": "14:00", "end": "17:00"} in the senior's local time
    time_window: dict = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    note: str = ""
    radius_km: float | None = None
    status: str = Field(default="open", index=True)  # open | claimed | done | cancelled
    created_at: datetime = Field(default_factory=utcnow)


class Match(SQLModel, table=True):
    __tablename__ = "matches"
    id: int | None = Field(default=None, primary_key=True)
    request_id: int = Field(foreign_key="requests.id", index=True)
    volunteer_id: int = Field(foreign_key="volunteers.id", index=True)
    score: float
    reason: str
    breakdown: dict = Field(default_factory=dict, sa_column=Column(JSON, nullable=False))
    status: str = "offered"  # offered | pending_approval | accepted | declined | rejected | closed
    created_at: datetime = Field(default_factory=utcnow)


class Session(SQLModel, table=True):
    __tablename__ = "sessions"
    id: int | None = Field(default=None, primary_key=True)
    match_id: int = Field(foreign_key="matches.id", index=True)
    # denormalized for simple queries
    request_id: int = Field(foreign_key="requests.id")
    volunteer_id: int = Field(foreign_key="volunteers.id", index=True)
    senior_id: int = Field(foreign_key="seniors.id", index=True)
    type: str = "call"
    started_at: datetime = Field(default_factory=utcnow)
    ended_at: datetime | None = None
    confirmed_by: int | None = Field(default=None, foreign_key="coordinators.id")
    confirmed_at: datetime | None = None
    rating: str | None = None  # up | down
    flagged: bool = False


class Sponsor(SQLModel, table=True):
    __tablename__ = "sponsors"
    id: int | None = Field(default=None, primary_key=True)
    name: str
    budget_credits: int
    earmark: str | None = None  # a country name or campaign, None = general


class Reward(SQLModel, table=True):
    __tablename__ = "rewards"
    id: int | None = Field(default=None, primary_key=True)
    name: str
    description: str = ""
    icon: str = ""  # generic key for the frontend: tablet, laptop, data, course, supplies
    credit_price: int
    sponsor_id: int = Field(foreign_key="sponsors.id")
    region: str = "Any"
    stock: int = 0


class Redemption(SQLModel, table=True):
    __tablename__ = "redemptions"
    id: int | None = Field(default=None, primary_key=True)
    volunteer_id: int = Field(foreign_key="volunteers.id", index=True)
    reward_id: int = Field(foreign_key="rewards.id")
    credits_spent: int
    status: str = "confirmed"  # faked issuing in the MVP
    created_at: datetime = Field(default_factory=utcnow)


class CreditLedger(SQLModel, table=True):
    """Append-only. A balance is always the sum of rows."""

    __tablename__ = "credit_ledger"
    id: int | None = Field(default=None, primary_key=True)
    volunteer_id: int = Field(foreign_key="volunteers.id", index=True)
    session_id: int | None = Field(default=None, foreign_key="sessions.id")
    sponsor_id: int = Field(foreign_key="sponsors.id", index=True)
    redemption_id: int | None = Field(default=None, foreign_key="redemptions.id")
    amount: int
    kind: str  # earn | bonus | redeem
    reason: str
    created_at: datetime = Field(default_factory=utcnow)
