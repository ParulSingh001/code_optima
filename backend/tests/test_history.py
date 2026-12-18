"""Database + history API tests. Each test uses its own temporary SQLite file."""

import pytest

from app import create_app

LOOP = 'def f(a):\n    for x in a:\n        pass\n'
NESTED = 'def g(a):\n    for x in a:\n        for y in a:\n            pass\n'


@pytest.fixture
def client(monkeypatch, tmp_path):
    for key in ('OPENROUTER_API_KEY', 'GEMINI_API_KEY'):
        monkeypatch.setenv(key, '')
    return create_app('testing', {'DATABASE_PATH': str(tmp_path / 'test.db')}).test_client()


def analyze(client, code, language='python'):
    response = client.post('/api/analyze', json={'code': code, 'language': language})
    assert response.status_code == 200
    return response.get_json()['analysis_id']


def test_analyze_saves_a_record(client):
    analysis_id = analyze(client, LOOP)
    body = client.get(f'/api/history/{analysis_id}').get_json()
    record = body['analysis']
    assert record['name'] == 'def f(a):'
    assert record['code'] == LOOP
    assert record['static_analysis']['time_complexity']['estimated_complexity'] == 'O(n)'
    assert record['dynamic_analysis'] is None and record['ai'] is None


def test_list_is_newest_first_with_summary_fields(client):
    first = analyze(client, LOOP)
    second = analyze(client, NESTED)
    body = client.get('/api/history').get_json()
    assert body['total'] == 2
    assert [item['id'] for item in body['items']] == [second, first]
    assert body['items'][0]['time_complexity'] == 'O(n²)'
    assert 'code' not in body['items'][0]          # the list stays small: no code, no JSON blobs


def test_filter_by_language_and_search(client):
    analyze(client, LOOP)
    analyze(client, 'for (int i = 0; i < n; i++) {}', 'java')
    assert client.get('/api/history?language=java').get_json()['total'] == 1
    assert client.get('/api/history?search=def g').get_json()['total'] == 0
    assert client.get('/api/history?search=def f').get_json()['total'] == 1


def test_search_is_safe_from_sql_injection(client):
    analyze(client, LOOP)
    response = client.get("/api/history?search=' OR 1=1; DROP TABLE analyses; --")
    assert response.status_code == 200
    assert response.get_json()['total'] == 0                    # treated as plain text
    assert client.get('/api/history').get_json()['total'] == 1  # table still exists


def test_like_wildcards_are_literal(client):
    analyze(client, LOOP)
    assert client.get('/api/history?search=%').get_json()['total'] == 0


def test_pagination(client):
    for _ in range(3):
        analyze(client, LOOP)
    page = client.get('/api/history?limit=2&offset=2').get_json()
    assert page['total'] == 3 and len(page['items']) == 1


@pytest.mark.parametrize('query', ['limit=0', 'limit=1000', 'limit=abc', 'offset=-1', 'language=ruby'])
def test_bad_query_parameters(client, query):
    assert client.get(f'/api/history?{query}').status_code == 400


def test_missing_record_is_404(client):
    assert client.get('/api/history/999').status_code == 404
    assert client.delete('/api/history/999').status_code == 404


def test_delete(client):
    analysis_id = analyze(client, LOOP)
    assert client.delete(f'/api/history/{analysis_id}').status_code == 200
    assert client.get(f'/api/history/{analysis_id}').status_code == 404


def test_ai_result_is_saved_on_the_record(client):
    analysis_id = analyze(client, NESTED)
    client.post('/api/ai', json={'code': NESTED, 'language': 'python', 'analysis_id': analysis_id})
    record = client.get(f'/api/history/{analysis_id}').get_json()['analysis']
    assert record['ai']['suggestions']
    assert client.get('/api/history').get_json()['items'][0]['ai_suggestion_count'] == len(record['ai']['suggestions'])


def test_dynamic_result_is_saved_on_the_record(client):
    code = 'def solve(nums):\n    return len(nums)\n'
    analysis_id = analyze(client, code)
    client.post('/api/dynamic', json={'code': code, 'language': 'python', 'analysis_id': analysis_id})
    record = client.get(f'/api/history/{analysis_id}').get_json()['analysis']
    assert record['dynamic_analysis']['test_results']


def test_invalid_analysis_id_is_rejected(client):
    response = client.post('/api/ai', json={'code': LOOP, 'analysis_id': 'abc'})
    assert response.status_code == 400


def test_stats(client):
    analyze(client, LOOP)
    analyze(client, LOOP)
    analyze(client, NESTED, 'python')
    stats = client.get('/api/stats').get_json()['stats']
    assert stats['total_analyses'] == 3
    assert stats['most_common_time_complexity'] == 'O(n)'
    assert stats['by_language'] == {'python': 3}


def test_stats_on_empty_database(client):
    stats = client.get('/api/stats').get_json()['stats']
    assert stats == {'total_analyses': 0, 'ai_suggestions': 0,
                     'most_common_time_complexity': None, 'by_language': {}}
