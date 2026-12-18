"""AI layer tests. The HTTP calls are replaced by fakes, so nothing is sent to a real provider."""

import pytest
import requests

from analyzers import llm_client
from analyzers.ai_optimizer import AIOptimizer, parse_suggestions

GOOD_ANSWER = '[{"priority": "high", "suggestion": "Use a set.", "category": "algorithm"}]'


class FakeResponse:
    def __init__(self, status=200, body=None):
        self.status_code = status
        self.ok = status < 400
        self._body = body or {}

    def json(self):
        return self._body


def openrouter_body(content, finish_reason='stop'):
    return {'choices': [{'message': {'content': content}, 'finish_reason': finish_reason}]}


def gemini_body(text):
    return {'candidates': [{'content': {'parts': [{'text': text}]}}]}


@pytest.fixture
def providers(monkeypatch):
    """Both providers configured, Gemini first. Returns the list of URLs that were called."""
    monkeypatch.setenv('GEMINI_API_KEY', 'test-gemini')
    monkeypatch.setenv('OPENROUTER_API_KEY', 'test-openrouter')
    monkeypatch.setenv('AI_PROVIDER', 'gemini,openrouter')
    monkeypatch.setenv('GEMINI_MODEL', 'gemini-test')
    monkeypatch.setenv('OPENROUTER_MODEL', 'model-a,model-b')
    return []


def fake_post(calls, answers):
    """answers: list of FakeResponse or exceptions, used in order."""
    def post(url, **kwargs):
        calls.append(url if 'gemini' in url else kwargs['json']['model'])
        answer = answers.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return answer
    return post


def test_order_and_models_come_from_settings(providers):
    assert llm_client.configured_providers() == [
        ('gemini', 'gemini-test'), ('openrouter', 'model-a'), ('openrouter', 'model-b')]


def test_provider_without_key_is_skipped(providers, monkeypatch):
    monkeypatch.delenv('GEMINI_API_KEY')
    assert [p for p, _ in llm_client.configured_providers()] == ['openrouter', 'openrouter']


def test_first_working_provider_wins(providers, monkeypatch):
    monkeypatch.setattr(requests, 'post', fake_post(providers, [FakeResponse(200, gemini_body(GOOD_ANSWER))]))
    ai = AIOptimizer('x = 1', 'python', {})
    suggestions = ai.generate_optimization_suggestions()
    assert suggestions[0]['suggestion'] == 'Use a set.'
    assert ai.provider_used == 'gemini:gemini-test'
    assert ai.last_error is None
    assert len(providers) == 1


def test_falls_through_rate_limit_timeout_and_bad_format(providers, monkeypatch):
    answers = [
        FakeResponse(429),                                          # gemini busy
        requests.Timeout(),                                         # model-a too slow
        FakeResponse(200, openrouter_body('Sure! Here you go.')),   # model-b: not JSON
    ]
    monkeypatch.setattr(requests, 'post', fake_post(providers, answers))
    ai = AIOptimizer('x = 1', 'python', {'bottlenecks': [], 'suggestions': []})
    suggestions = ai.generate_optimization_suggestions()

    assert len(providers) == 3                                      # every option was tried
    assert 'rate limited' in ai.last_error
    assert 'timed out' in ai.last_error
    assert 'expected format' in ai.last_error
    assert suggestions[0]['category'] == 'summary'                  # rule-based fallback


def test_reasoning_model_that_runs_out_of_tokens(providers, monkeypatch):
    monkeypatch.setenv('AI_PROVIDER', 'openrouter')
    monkeypatch.setenv('OPENROUTER_MODEL', 'model-a')
    monkeypatch.setattr(requests, 'post', fake_post(providers, [FakeResponse(200, openrouter_body(None, 'length'))]))
    result = llm_client.ask_llm('prompt', parse=parse_suggestions)
    assert not result.ok
    assert 'finish_reason=length' in result.errors[0]


def test_no_provider_configured(monkeypatch):
    for key in ('GEMINI_API_KEY', 'OPENROUTER_API_KEY'):
        monkeypatch.delenv(key, raising=False)
    result = llm_client.ask_llm('prompt', parse=parse_suggestions)
    assert result.errors == ['no AI provider is configured']


def test_rule_based_fallback_uses_static_findings(monkeypatch):
    for key in ('GEMINI_API_KEY', 'OPENROUTER_API_KEY'):
        monkeypatch.delenv(key, raising=False)
    analysis = {'bottlenecks': [{'type': 'exponential_recursion', 'severity': 'high'}], 'suggestions': []}
    [suggestion] = AIOptimizer('...', 'python', analysis).generate_optimization_suggestions()
    assert suggestion['priority'] == 'high'
    assert 'memoization' in suggestion['suggestion']


@pytest.mark.parametrize('text,expected_count', [
    (GOOD_ANSWER, 1),
    ('```json\n' + GOOD_ANSWER + '\n```', 1),                       # wrapped in a code fence
    ('{"suggestions": ' + GOOD_ANSWER + '}', 1),                    # wrapped in an object
    ('["Use a set", "Cache results"]', 2),                          # plain strings
    ('[{"priority": "URGENT", "suggestion": "x"}]', 1),             # unknown priority -> medium
    ('[]', None),
    ('no json here', None),
])
def test_parse_suggestions(text, expected_count):
    parsed = parse_suggestions(text)
    if expected_count is None:
        assert parsed is None
    else:
        assert len(parsed) == expected_count
        assert all(item['priority'] in ('high', 'medium', 'low') for item in parsed)
