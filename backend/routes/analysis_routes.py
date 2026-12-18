"""
Analysis API.

POST /api/analyze  -> static analysis (fast, no code execution); saves a new history record
POST /api/dynamic  -> runs Python code on growing inputs (slow, executes code)
POST /api/ai       -> AI optimization suggestions (calls an external LLM)
GET  /api/languages

Every POST body is JSON: {"code": "...", "language": "python" | "java" | "cpp"}.
/dynamic and /ai also accept "analysis_id" to store their result in that record.
Invalid input gets a 4xx answer with a clear message; unexpected failures are
handled by the app-wide 500 handler in app.py, which hides internal details.
"""

import logging
import os

from flask import Blueprint, jsonify, request

import database
from analyzers.ai_optimizer import AIOptimizer
from analyzers.dynamic_analyzer import DynamicAnalyzer
from analyzers.static_analyzer import StaticAnalyzer

logger = logging.getLogger(__name__)
analysis_bp = Blueprint('analysis', __name__)

SUPPORTED_LANGUAGES = ('python', 'java', 'cpp')
LANGUAGE_ALIASES = {'c++': 'cpp', 'py': 'python'}
MAX_CODE_CHARS = int(os.getenv('MAX_INPUT_SIZE', '10000'))


class ApiError(Exception):
    """An error caused by the request (4xx). The message is safe to show to the user."""

    def __init__(self, message: str, status: int = 400):
        super().__init__(message)
        self.message = message
        self.status = status


@analysis_bp.errorhandler(ApiError)
def handle_api_error(error: ApiError):
    return jsonify({'status': 'error', 'error': error.message}), error.status


def _read_request():
    """Validate the JSON body shared by all analysis endpoints. Returns (code, language, body)."""
    body = request.get_json(silent=True)   # None instead of an exception when the body is not JSON
    if not isinstance(body, dict):
        raise ApiError('Request body must be a JSON object, sent with Content-Type: application/json.')

    code = body.get('code')
    if not isinstance(code, str) or not code.strip():
        raise ApiError("Field 'code' is required and must be a non-empty string.")
    if len(code) > MAX_CODE_CHARS:
        raise ApiError(f'Code is too long ({len(code):,} characters). The limit is {MAX_CODE_CHARS:,}.', 413)

    language = body.get('language', 'python')
    if not isinstance(language, str):
        raise ApiError("Field 'language' must be a string.")
    language = language.strip().lower()
    language = LANGUAGE_ALIASES.get(language, language)
    if language not in SUPPORTED_LANGUAGES:
        raise ApiError(f"Unsupported language '{language}'. Supported: {', '.join(SUPPORTED_LANGUAGES)}.")

    return code, language, body


def _read_analysis_id(body: dict):
    """Optional id of the saved analysis that this result belongs to."""
    analysis_id = body.get('analysis_id')
    if analysis_id is None:
        return None
    if type(analysis_id) is not int or analysis_id < 1:
        raise ApiError("Field 'analysis_id' must be a positive integer.")
    return analysis_id


def _name_from_code(code: str) -> str:
    first_line = next((line.strip() for line in code.splitlines() if line.strip()), '')
    return first_line[:60] or 'Untitled analysis'


def _static_analysis(code: str, language: str) -> dict:
    analyzer = StaticAnalyzer(code, language)
    if not analyzer.parse_code():
        raise ApiError(analyzer.parse_error or f'Could not parse the {language} code.')
    return analyzer.run_full_analysis()


@analysis_bp.route('/analyze', methods=['POST'])
def analyze_code():
    """Static analysis only; dynamic and AI results are fetched separately by the client."""
    code, language, _ = _read_request()
    logger.info('Static analysis: language=%s chars=%d', language, len(code))
    static_analysis = _static_analysis(code, language)
    record = database.create_analysis(_name_from_code(code), language, code, static_analysis)
    return jsonify({
        'status': 'success',
        'analysis_id': record['id'],
        'created_at': record['created_at'],
        'static_analysis': static_analysis,
        'dynamic_analysis': {'status': 'pending'},
        'ai_suggestions': [],
        'ai_status': 'pending',
    }), 200


@analysis_bp.route('/dynamic', methods=['POST'])
def analyze_dynamic():
    """Run the code on growing inputs and estimate complexity from the timings."""
    code, language, body = _read_request()
    analysis_id = _read_analysis_id(body)
    logger.info('Dynamic analysis: language=%s chars=%d', language, len(code))
    dynamic = DynamicAnalyzer(code, language)
    results = dynamic.execute_all_test_cases()
    payload = {
        'status': 'success',
        'dynamic_analysis': {
            'test_results': results,
            'empirical_complexity': dynamic.analyze_complexity_from_data(results),
            'growth_exponent': dynamic.growth_exponent,
            'input_expression': dynamic.input_expression,
            'input_source': dynamic.input_source,
        },
    }
    if dynamic.last_error:
        payload['dynamic_error'] = dynamic.last_error
    if analysis_id is not None:
        database.save_dynamic_result(analysis_id, {**payload['dynamic_analysis'], 'error': dynamic.last_error})
    return jsonify(payload), 200


@analysis_bp.route('/ai', methods=['POST'])
def analyze_ai():
    """AI suggestions. Reuses the client's static analysis when provided, else computes it."""
    code, language, body = _read_request()
    analysis_id = _read_analysis_id(body)
    static_analysis = body.get('static_analysis')
    if not isinstance(static_analysis, dict) or 'time_complexity' not in static_analysis:
        static_analysis = _static_analysis(code, language)

    logger.info('AI suggestions: language=%s chars=%d', language, len(code))
    ai = AIOptimizer(code, language, static_analysis)
    payload = {
        'status': 'success',
        'ai_suggestions': ai.generate_optimization_suggestions(),
        'ai_provider': ai.provider_used,     # None when the rule-based fallback was used
    }
    if ai.last_error:
        payload['ai_error'] = ai.last_error
    if analysis_id is not None:
        database.save_ai_result(analysis_id, {
            'suggestions': payload['ai_suggestions'], 'error': ai.last_error, 'provider': ai.provider_used})
    return jsonify(payload), 200


@analysis_bp.route('/languages', methods=['GET'])
def get_supported_languages():
    return jsonify({'status': 'success', 'languages': list(SUPPORTED_LANGUAGES)}), 200
