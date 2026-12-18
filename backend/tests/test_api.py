"""HTTP-level tests: status codes and error messages of the API (no AI calls)."""

import pytest

from app import create_app


@pytest.fixture
def client(monkeypatch, tmp_path):
    for key in ('OPENROUTER_API_KEY', 'GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'):
        monkeypatch.setenv(key, '')     # empty -> AI disabled, rule-based fallback is used
    # A fresh database file per test, so tests never touch real data or each other.
    return create_app('testing', {'DATABASE_PATH': str(tmp_path / 'test.db')}).test_client()


def test_health(client):
    response = client.get('/api/health')
    assert response.status_code == 200
    assert response.get_json()['status'] == 'healthy'


def test_analyze_success(client):
    response = client.post('/api/analyze', json={
        'code': 'def f(a):\n    for x in a:\n        for y in a:\n            pass\n',
        'language': 'python',
    })
    assert response.status_code == 200
    body = response.get_json()
    assert body['status'] == 'success'
    assert body['static_analysis']['time_complexity']['estimated_complexity'] == 'O(n²)'


@pytest.mark.parametrize('kwargs,expected_status,message_part', [
    ({'data': 'not json'}, 400, 'JSON object'),
    ({'json': [1, 2, 3]}, 400, 'JSON object'),
    ({'json': {}}, 400, "'code' is required"),
    ({'json': {'code': 123}}, 400, "'code' is required"),
    ({'json': {'code': '   '}}, 400, "'code' is required"),
    ({'json': {'code': 'x = 1', 'language': 'ruby'}}, 400, 'Unsupported language'),
    ({'json': {'code': 'x = 1', 'language': 5}}, 400, "'language' must be a string"),
    ({'json': {'code': 'x' * 20000}}, 413, 'too long'),
    ({'json': {'code': 'def f(:\n    pass'}}, 400, 'syntax error on line 1'),
])
def test_analyze_rejects_bad_input(client, kwargs, expected_status, message_part):
    response = client.post('/api/analyze', **kwargs)
    assert response.status_code == expected_status
    body = response.get_json()
    assert body['status'] == 'error'
    assert message_part in body['error']


def test_cpp_alias(client):
    response = client.post('/api/analyze', json={'code': 'for (int i = 0; i < n; i++) {}', 'language': 'C++'})
    assert response.status_code == 200


def test_unknown_endpoint_is_json_404(client):
    response = client.get('/api/nope')
    assert response.status_code == 404
    assert response.get_json()['error'] == 'Endpoint not found.'


def test_wrong_method_is_json_405(client):
    response = client.get('/api/analyze')
    assert response.status_code == 405
    assert 'not allowed' in response.get_json()['error']


def test_unexpected_error_hides_details(client, monkeypatch):
    def broken(*args, **kwargs):
        raise RuntimeError('secret internal detail')
    monkeypatch.setattr('routes.analysis_routes.StaticAnalyzer.run_full_analysis', broken)
    response = client.post('/api/analyze', json={'code': 'x = 1'})
    assert response.status_code == 500
    assert 'secret internal detail' not in response.get_data(as_text=True)


def test_ai_falls_back_to_rules_without_a_provider(client):
    response = client.post('/api/ai', json={
        'code': 'def fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n',
        'language': 'python',
    })
    assert response.status_code == 200
    body = response.get_json()
    assert body['ai_suggestions']          # rule-based suggestions
    assert 'ai_error' in body              # and the reason AI was not used


def test_dynamic_explains_unsupported_language(client):
    response = client.post('/api/dynamic', json={'code': 'class A {}', 'language': 'java'})
    assert response.status_code == 200
    assert 'Python' in response.get_json()['dynamic_error']


def test_languages(client):
    assert client.get('/api/languages').get_json()['languages'] == ['python', 'java', 'cpp']
