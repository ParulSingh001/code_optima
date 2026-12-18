"""
History API (REST): read and delete saved analyses.

GET    /api/history?search=&language=&limit=&offset=   list, newest first
GET    /api/history/<id>                               one full analysis
DELETE /api/history/<id>                               delete one analysis
GET    /api/stats                                      numbers for the dashboard

Analyses are created by POST /api/analyze (see analysis_routes.py).
"""

from flask import Blueprint, jsonify, request

import database
from routes.analysis_routes import LANGUAGE_ALIASES, SUPPORTED_LANGUAGES, ApiError, handle_api_error

history_bp = Blueprint('history', __name__)
history_bp.register_error_handler(ApiError, handle_api_error)

MAX_PAGE_SIZE = 100


def _int_param(name: str, default: int, minimum: int, maximum: int) -> int:
    raw = request.args.get(name)
    if raw is None or raw == '':
        return default
    try:
        value = int(raw)
    except ValueError:
        raise ApiError(f"Query parameter '{name}' must be a whole number.")
    if not minimum <= value <= maximum:
        raise ApiError(f"Query parameter '{name}' must be between {minimum} and {maximum}.")
    return value


@history_bp.route('/history', methods=['GET'])
def list_history():
    search = request.args.get('search', '').strip()[:200]
    language = request.args.get('language', '').strip().lower() or None
    if language:
        language = LANGUAGE_ALIASES.get(language, language)
        if language not in SUPPORTED_LANGUAGES:
            raise ApiError(f"Unsupported language '{language}'. Supported: {', '.join(SUPPORTED_LANGUAGES)}.")
    limit = _int_param('limit', default=20, minimum=1, maximum=MAX_PAGE_SIZE)
    offset = _int_param('offset', default=0, minimum=0, maximum=10_000_000)

    page = database.list_analyses(search=search, language=language, limit=limit, offset=offset)
    return jsonify({'status': 'success', **page, 'limit': limit, 'offset': offset}), 200


@history_bp.route('/history/<int:analysis_id>', methods=['GET'])
def get_history_item(analysis_id: int):
    analysis = database.get_analysis(analysis_id)
    if analysis is None:
        raise ApiError(f'Analysis {analysis_id} was not found.', 404)
    return jsonify({'status': 'success', 'analysis': analysis}), 200


@history_bp.route('/history/<int:analysis_id>', methods=['DELETE'])
def delete_history_item(analysis_id: int):
    if not database.delete_analysis(analysis_id):
        raise ApiError(f'Analysis {analysis_id} was not found.', 404)
    return jsonify({'status': 'success', 'deleted': analysis_id}), 200


@history_bp.route('/stats', methods=['GET'])
def get_stats():
    return jsonify({'status': 'success', 'stats': database.get_stats()}), 200
