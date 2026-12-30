"""
Safe read-only exporter for NovaCart's existing Django SQLite database.
Never modifies or deletes backend/db.sqlite3.
Never exports password hashes (users should re-register or receive a password reset
invite in Supabase Auth so credentials remain properly hashed by GoTrue).

Usage:
  backend/venv/bin/python3 supabase/scripts/export_sqlite.py
"""
import json
import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SQLITE_PATH = ROOT / "backend" / "db.sqlite3"
OUT_PATH = ROOT / "supabase" / "migration_export.json"


def rows_to_dicts(cursor, query):
    try:
        cursor.execute(query)
        cols = [d[0] for d in cursor.description]
        return [dict(zip(cols, row)) for row in cursor.fetchall()]
    except sqlite3.OperationalError:
        return []


def main():
    if not SQLITE_PATH.exists():
        print(f"SQLite DB not found at {SQLITE_PATH}")
        return

    conn = sqlite3.connect(f"file:{SQLITE_PATH}?mode=ro", uri=True)
    cur = conn.cursor()

    export = {
        "source": str(SQLITE_PATH),
        "users": rows_to_dicts(
            cur,
            "SELECT id, email, name, role, avatar, created_at FROM accounts_user ORDER BY created_at",
        ),
        "addresses": rows_to_dicts(cur, "SELECT * FROM accounts_address"),
        "categories": rows_to_dicts(cur, "SELECT * FROM products_category"),
        "products": rows_to_dicts(cur, "SELECT * FROM products_product"),
        "coupons": rows_to_dicts(cur, "SELECT * FROM products_coupon"),
        "orders": rows_to_dicts(cur, "SELECT * FROM orders_order"),
        "order_items": rows_to_dicts(cur, "SELECT * FROM orders_orderitem"),
        "reviews": rows_to_dicts(cur, "SELECT * FROM reviews_review"),
    }

    conn.close()

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(export, f, indent=2, default=str)

    print(f"Exported read-only snapshot to {OUT_PATH}")
    for key, val in export.items():
        if isinstance(val, list):
            print(f"  {key}: {len(val)} records")


if __name__ == "__main__":
    main()
