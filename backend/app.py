"""Campus Connect backend: Flask + SQLite. Serves the JSON API and the static UI."""
import json, os, re, sqlite3
from functools import wraps
from pathlib import Path

from flask import Flask, g, jsonify, request, send_from_directory
from itsdangerous import BadSignature, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

ROOT = Path(__file__).resolve().parent
UI_DIR = ROOT.parent / "UI"
DB_PATH = os.environ.get("DB_PATH", str(ROOT / "data" / "campus.db"))
SECRET = os.environ.get("SECRET_KEY", "dev-only-change-me")
DEMO = os.environ.get("DEMO_MODE", "1") == "1"  # enables the "other side accepts" simulator
SEED = json.loads((ROOT / "data" / "seed.json").read_text(encoding="utf-8"))
META, PROFILES, ROOMS = SEED["meta"], SEED["profiles"], SEED["rooms"]
TARGETS = {x["id"]: x for x in PROFILES + ROOMS}

app = Flask(__name__)
signer = URLSafeTimedSerializer(SECRET)

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
  pw_hash TEXT NOT NULL, mssv TEXT DEFAULT '', faculty TEXT DEFAULT '', created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS cvs(user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, share INTEGER DEFAULT 0, tpl TEXT DEFAULT 't1');
CREATE TABLE IF NOT EXISTS connections(user_id INTEGER, target_id TEXT, status TEXT DEFAULT 'sent',
  created TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id, target_id));
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY, user_id INTEGER, target_id TEXT, reason TEXT,
  note TEXT DEFAULT '', created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS listings(id INTEGER PRIMARY KEY, user_id INTEGER, data TEXT NOT NULL,
  status TEXT DEFAULT 'pending', created TEXT DEFAULT CURRENT_TIMESTAMP);
"""


# ---------- infrastructure ----------
def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_):
    conn = g.pop("db", None)
    if conn:
        conn.close()


def init_db():
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.executescript(SCHEMA)


def err(msg, code=400):
    return jsonify(error=msg), code


def current_user():
    if "user" not in g:
        token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
        try:
            uid = signer.loads(token, max_age=7 * 86400)["uid"] if token else None
        except BadSignature:
            uid = None
        g.user = db().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone() if uid else None
    return g.user


def auth(fn):
    @wraps(fn)
    def inner(*a, **k):
        return fn(*a, **k) if current_user() else err("Vui lòng đăng nhập", 401)
    return inner


def body():
    return request.get_json(silent=True) or {}


# ---------- pure helpers ----------
def num(v, default, lo, hi):
    try:
        return min(hi, max(lo, float(v)))
    except (TypeError, ValueError):
        return default


def pick(v, allowed, default):
    return v if v in allowed else default


def pick_many(vs, allowed):
    return [v for v in (vs if isinstance(vs, list) else []) if v in allowed]


def clean_me(raw):
    """Normalise the searcher's profile so scoring never trusts client input."""
    r = raw if isinstance(raw, dict) else {}
    lo, hi = num(r.get("min"), 1.5, 0.5, 10), num(r.get("max"), 2.5, 0.5, 10)
    return {
        "gender": pick(r.get("gender"), META["genders"], "Nữ"),
        "faculty": pick(r.get("faculty"), META["faculties"], ""),
        "cohort": pick(r.get("cohort"), META["cohorts"], "K18"),
        "areas": pick_many(r.get("areas"), META["areas"]) or META["areas"][:1],
        "min": min(lo, hi), "max": max(lo, hi),
        "sched": pick(r.get("sched"), [s[0] for s in META["schedules"]], "flex"),
        "habits": pick_many(r.get("habits"), [h[0] for h in META["habits"]]),
        "no_smoke": bool(r.get("no_smoke")), "no_pet": bool(r.get("no_pet")),
        "same_gender": bool(r.get("same_gender", True)),
    }


def compat(me, p):
    """Score 0-100: area 25, budget 25, schedule 20, habits 20, faculty/cohort 10."""
    shared = len(set(me["areas"]) & set(p["areas"]))
    area = 15 + 10 * min(1, shared / max(1, min(len(me["areas"]), len(p["areas"])))) if shared else 0
    overlap = max(0, min(me["max"], p["max"]) - max(me["min"], p["min"]))
    span = max(0.5, min(me["max"] - me["min"], p["max"] - p["min"]))
    budget = 25 * min(1, overlap / span)
    sched = 20 if me["sched"] == p["sched"] else 14 if "flex" in (me["sched"], p["sched"]) else 4
    conflicts = [m for ok, m in [
        (me["no_smoke"] and "smoke" in p["habits"], "Bạn ưu tiên không hút thuốc"),
        (p["no_smoke"] and "smoke" in me["habits"], "Bạn ấy ưu tiên không hút thuốc"),
        (me["no_pet"] and "pet" in p["habits"], "Bạn ấy nuôi thú cưng"),
        (p["no_pet"] and "pet" in me["habits"], "Bạn ấy không muốn ở cùng thú cưng"),
    ] if ok]
    both = lambda h: h in me["habits"] and h in p["habits"]
    habits = 12 + (5 if both("clean") else -3 if "clean" in me["habits"] else 0) + (3 if both("cook") else 0) - 8 * len(conflicts)
    habits = max(0, min(20, habits))
    gap = abs(META["cohorts"].index(me["cohort"]) - META["cohorts"].index(p["cohort"]))
    study = (6 if me["faculty"] == p["faculty"] else 0) + (4 if gap == 0 else 2 if gap == 1 else 0)
    parts = [["Khu vực", area, 25], ["Ngân sách", budget, 25], ["Giờ giấc", sched, 20], ["Thói quen", habits, 20], ["Ngành/khóa", study, 10]]
    return {"total": int(sum(v for _, v, _ in parts) + 0.5), "parts": parts, "conflicts": conflicts}


def statuses(uid):
    rows = db().execute("SELECT target_id, status FROM connections WHERE user_id=?", (uid,)).fetchall() if uid else []
    return {r["target_id"]: r["status"] for r in rows}


def expose(item, status):
    """Hide the contact line until the connection is accepted by both sides."""
    out = {k: v for k, v in item.items() if k != "contact"}
    out["status"] = status or "none"
    if status == "accepted":
        out["contact"] = item["contact"]
    return out


# ---------- API: meta ----------
@app.get("/api/meta")
def meta():
    return jsonify(**META, demo=DEMO)


# ---------- API: auth ----------
def user_json(u):
    return {k: u[k] for k in ("id", "name", "email", "mssv", "faculty")}


def session(u):
    return jsonify(token=signer.dumps({"uid": u["id"]}), user=user_json(u))


@app.post("/api/auth/register")
def register():
    d = body()
    name, email, pw = str(d.get("name", "")).strip(), str(d.get("email", "")).strip().lower(), str(d.get("pw", ""))
    mssv, faculty = str(d.get("mssv", "")).strip(), d.get("faculty", "")
    if not 2 <= len(name) <= 60:
        return err("Họ tên cần từ 2 đến 60 ký tự")
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return err("Email không hợp lệ")
    if len(pw) < 6:
        return err("Mật khẩu cần ít nhất 6 ký tự")
    if mssv and not re.fullmatch(r"\d{8,12}", mssv):
        return err("Mã sinh viên gồm 8 đến 12 chữ số")
    if faculty and faculty not in META["faculties"]:
        return err("Khoa không hợp lệ")
    try:
        cur = db().execute("INSERT INTO users(name,email,pw_hash,mssv,faculty) VALUES(?,?,?,?,?)",
                           (name, email, generate_password_hash(pw), mssv, faculty))
        db().commit()
    except sqlite3.IntegrityError:
        return err("Email này đã được đăng ký", 409)
    return session(db().execute("SELECT * FROM users WHERE id=?", (cur.lastrowid,)).fetchone())


@app.post("/api/auth/login")
def login():
    d = body()
    u = db().execute("SELECT * FROM users WHERE email=?", (str(d.get("email", "")).strip().lower(),)).fetchone()
    if not u or not check_password_hash(u["pw_hash"], str(d.get("pw", ""))):
        return err("Email hoặc mật khẩu chưa đúng", 401)
    return session(u)


@app.get("/api/me")
@auth
def me():
    return jsonify(user=user_json(current_user()))


# ---------- API: CV ----------
@app.get("/api/cv")
@auth
def cv_get():
    r = db().execute("SELECT * FROM cvs WHERE user_id=?", (current_user()["id"],)).fetchone()
    return jsonify(cv=r and {"data": json.loads(r["data"]), "share": bool(r["share"]), "tpl": r["tpl"]})


@app.put("/api/cv")
@auth
def cv_put():
    d = body()
    raw = json.dumps(d.get("data"), ensure_ascii=False)
    if not isinstance(d.get("data"), dict) or len(raw) > 60000:
        return err("Dữ liệu CV không hợp lệ hoặc quá lớn")
    db().execute("INSERT INTO cvs(user_id,data,share,tpl) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, share=excluded.share, tpl=excluded.tpl",
                 (current_user()["id"], raw, int(bool(d.get("share"))), pick(d.get("tpl"), ["t1", "t2", "t3"], "t1")))
    db().commit()
    return jsonify(ok=True)


# ---------- API: roommate matching ----------
@app.post("/api/matches")
def matches():
    d = body()
    me_, f = clean_me(d.get("me")), d.get("filters") or {}
    st = statuses((current_user() or {"id": None})["id"])
    ok = lambda p: (
        (not me_["same_gender"] or p["gender"] == me_["gender"])
        and (not f.get("area") or f["area"] in p["areas"])
        and (not f.get("max") or p["min"] <= num(f["max"], 99, 0, 99))
        and (not f.get("sched") or p["sched"] == f["sched"]))
    scored = [(compat(me_, p), p) for p in PROFILES if ok(p)]
    items = [{**expose(p, st.get(p["id"])), "compat": c} for c, p in scored if c["total"] >= num(f.get("min"), 0, 0, 100)]
    return jsonify(items=sorted(items, key=lambda x: -x["compat"]["total"]))


@app.get("/api/rooms")
def rooms():
    area, cap = request.args.get("area", ""), request.args.get("max", "")
    st = statuses((current_user() or {"id": None})["id"])
    items = [expose(r, st.get(r["id"])) for r in ROOMS
             if (not area or r["area"] == area) and (not cap or r["price"] <= num(cap, 99, 0, 99))]
    return jsonify(items=items)


@app.post("/api/connections")
@auth
def connect():
    tid = body().get("target_id")
    if tid not in TARGETS:
        return err("Không tìm thấy hồ sơ", 404)
    db().execute("INSERT OR IGNORE INTO connections(user_id,target_id) VALUES(?,?)", (current_user()["id"], tid))
    db().commit()
    return jsonify(status=statuses(current_user()["id"])[tid])


@app.post("/api/connections/<tid>/accept")
@auth
def accept(tid):
    """Demo only: simulates the other party agreeing, which unlocks their contact line."""
    if not DEMO:
        return err("Chỉ dùng được ở chế độ demo", 403)
    cur = db().execute("UPDATE connections SET status='accepted' WHERE user_id=? AND target_id=?", (current_user()["id"], tid))
    db().commit()
    return jsonify(status="accepted") if cur.rowcount else err("Bạn chưa gửi yêu cầu kết nối", 404)


@app.post("/api/reports")
def report():
    d = body()
    if d.get("target_id") not in TARGETS or d.get("reason") not in META["report_reasons"]:
        return err("Báo cáo không hợp lệ")
    db().execute("INSERT INTO reports(user_id,target_id,reason,note) VALUES(?,?,?,?)",
                 ((current_user() or {"id": None})["id"], d["target_id"], d["reason"], str(d.get("note", ""))[:300]))
    db().commit()
    return jsonify(ok=True)


# ---------- API: landlord portal ----------
def listing_json(r):
    return {"id": r["id"], "status": r["status"], **json.loads(r["data"])}


@app.get("/api/listings")
@auth
def listings_mine():
    rows = db().execute("SELECT * FROM listings WHERE user_id=? ORDER BY id DESC", (current_user()["id"],)).fetchall()
    return jsonify(items=[listing_json(r) for r in rows])


@app.post("/api/listings")
@auth
def listing_create():
    d = body()
    item = {
        "host": str(d.get("host", "")).strip(), "contact": str(d.get("contact", "")).strip(),
        "area": d.get("area"), "price": num(d.get("price"), 0, 0, 10), "m2": num(d.get("m2"), 20, 8, 80),
        "slots": int(num(d.get("slots"), 1, 1, 6)), "amenities": pick_many(d.get("amenities"), META["amenities"]),
        "description": str(d.get("description", "")).strip(),
    }
    if not (2 <= len(item["host"]) <= 60 and 6 <= len(item["contact"]) <= 30):
        return err("Tên chủ trọ hoặc thông tin liên hệ chưa hợp lệ")
    if item["area"] not in META["areas"] or item["price"] < 0.5:
        return err("Khu vực hoặc giá phòng chưa hợp lệ")
    if not 10 <= len(item["description"]) <= 400:
        return err("Mô tả cần từ 10 đến 400 ký tự")
    cur = db().execute("INSERT INTO listings(user_id,data) VALUES(?,?)", (current_user()["id"], json.dumps(item, ensure_ascii=False)))
    db().commit()
    return jsonify(listing_json(db().execute("SELECT * FROM listings WHERE id=?", (cur.lastrowid,)).fetchone())), 201


# ---------- static UI ----------
@app.get("/")
def index():
    return send_from_directory(UI_DIR, "index.html")


@app.get("/<path:path>")
def static_files(path):
    return send_from_directory(UI_DIR, path)


init_db()

if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5000)))
