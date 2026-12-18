"""
SQLite storage for analysis history.

Why SQLite: it ships with Python (no server to install), stores everything in
one file, and speaks standard SQL, so moving to PostgreSQL later mostly means
changing the connection code.

Table design: the columns the list/search/stats pages need (name, language,
complexities, counts, date) are real columns, so SQL can filter, sort and
group by them. The detailed, nested results are stored as JSON text, because
they are only ever read back whole for one analysis.

Every query uses `?` placeholders: values are sent separately from the SQL
text, so user input can never change the query (prevents SQL injection).
"""

import json
import os
import sqlite3
from typing import Dict, List, Optional

from flask import current_app, g

SCHEMA = """
CREATE TABLE IF NOT EXISTS analyses (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    name                TEXT    NOT NULL,
    language            TEXT    NOT NULL CHECK (language IN ('python', 'java', 'cpp')),
    code                TEXT    NOT NULL,
    time_complexity     TEXT    NOT NULL,
    space_complexity    TEXT    NOT NULL,
    issue_count         INTEGER NOT NULL DEFAULT 0,
    ai_suggestion_count INTEGER NOT NULL DEFAULT 0,
    static_analysis     TEXT    NOT NULL,   -- JSON
    dynamic_analysis    TEXT,               -- JSON, NULL until the code is measured
    ai_result           TEXT,               -- JSON, NULL until AI suggestions are requested
    created_at          TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses (created_at);
CREATE INDEX IF NOT EXISTS idx_analyses_language ON analyses (language);
"""

SUMMARY_COLUMNS = ('id, name, language, time_complexity, space_complexity, '
                   'issue_count, ai_suggestion_count, created_at')


# ------------------------------------------------------------------ connection

def init_app(app) -> None:
    """Create the database file and tables if needed; close connections after each request."""
    path = app.config['DATABASE_PATH']
    if path != ':memory:':
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    connection = sqlite3.connect(path)
    connection.executescript(SCHEMA)
    connection.close()
    app.teardown_appcontext(close_db)


def get_db() -> sqlite3.Connection:
    """One connection per request, stored on Flask's `g` and reused within that request."""
    if 'db' not in g:
        g.db = sqlite3.connect(current_app.config['DATABASE_PATH'])
        g.db.row_factory = sqlite3.Row          # rows behave like dicts: row['name']
    return g.db


def close_db(_error=None) -> None:
    connection = g.pop('db', None)
    if connection is not None:
        connection.close()


# ------------------------------------------------------------------ queries

def _to_json(value) -> Optional[str]:
    return None if value is None else json.dumps(value)


def _from_json(text: Optional[str]):
    return None if text is None else json.loads(text)


def create_analysis(name: str, language: str, code: str, static_analysis: Dict) -> Dict:
    db = get_db()
    cursor = db.execute(
        'INSERT INTO analyses (name, language, code, time_complexity, space_complexity, '
        'issue_count, static_analysis) VALUES (?, ?, ?, ?, ?, ?, ?)',
        (name, language, code,
         static_analysis['time_complexity']['estimated_complexity'],
         static_analysis['space_complexity']['estimated_complexity'],
         len(static_analysis.get('bottlenecks', [])),
         _to_json(static_analysis)),
    )
    db.commit()
    return get_analysis(cursor.lastrowid)


def get_analysis(analysis_id: int) -> Optional[Dict]:
    row = get_db().execute('SELECT * FROM analyses WHERE id = ?', (analysis_id,)).fetchone()
    if row is None:
        return None
    return {
        'id': row['id'],
        'name': row['name'],
        'language': row['language'],
        'code': row['code'],
        'created_at': row['created_at'],
        'static_analysis': _from_json(row['static_analysis']),
        'dynamic_analysis': _from_json(row['dynamic_analysis']),
        'ai': _from_json(row['ai_result']),
    }


def list_analyses(search: str = '', language: Optional[str] = None, limit: int = 20, offset: int = 0) -> Dict:
    """Newest first. `search` matches the name or the code; returns {'items': [...], 'total': n}."""
    conditions, params = [], []
    if search:
        # Escape LIKE wildcards so a search for "50%" means the text "50%".
        pattern = '%' + search.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_') + '%'
        conditions.append("(name LIKE ? ESCAPE '\\' OR code LIKE ? ESCAPE '\\')")
        params += [pattern, pattern]
    if language:
        conditions.append('language = ?')
        params.append(language)
    where = f"WHERE {' AND '.join(conditions)}" if conditions else ''

    db = get_db()
    total = db.execute(f'SELECT COUNT(*) FROM analyses {where}', params).fetchone()[0]
    rows = db.execute(
        f'SELECT {SUMMARY_COLUMNS} FROM analyses {where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?',
        params + [limit, offset],
    ).fetchall()
    return {'items': [dict(row) for row in rows], 'total': total}


def save_dynamic_result(analysis_id: int, dynamic_analysis: Dict) -> bool:
    db = get_db()
    cursor = db.execute('UPDATE analyses SET dynamic_analysis = ? WHERE id = ?',
                        (_to_json(dynamic_analysis), analysis_id))
    db.commit()
    return cursor.rowcount == 1


def save_ai_result(analysis_id: int, ai_result: Dict) -> bool:
    db = get_db()
    cursor = db.execute('UPDATE analyses SET ai_result = ?, ai_suggestion_count = ? WHERE id = ?',
                        (_to_json(ai_result), len(ai_result.get('suggestions', [])), analysis_id))
    db.commit()
    return cursor.rowcount == 1


def delete_analysis(analysis_id: int) -> bool:
    db = get_db()
    cursor = db.execute('DELETE FROM analyses WHERE id = ?', (analysis_id,))
    db.commit()
    return cursor.rowcount == 1


def get_stats() -> Dict:
    db = get_db()
    totals = db.execute(
        'SELECT COUNT(*) AS total, COALESCE(SUM(ai_suggestion_count), 0) AS ai_suggestions FROM analyses'
    ).fetchone()
    most_common = db.execute(
        'SELECT time_complexity, COUNT(*) AS uses FROM analyses '
        'GROUP BY time_complexity ORDER BY uses DESC, time_complexity LIMIT 1'
    ).fetchone()
    by_language = db.execute(
        'SELECT language, COUNT(*) AS uses FROM analyses GROUP BY language ORDER BY uses DESC'
    ).fetchall()
    return {
        'total_analyses': totals['total'],
        'ai_suggestions': totals['ai_suggestions'],
        'most_common_time_complexity': most_common['time_complexity'] if most_common else None,
        'by_language': {row['language']: row['uses'] for row in by_language},
    }
