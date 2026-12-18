"""
One small client for every LLM call in the app.

Providers are tried in order. AI_PROVIDER lists them, e.g. "gemini,openrouter",
and OPENROUTER_MODEL may list several models separated by commas. If one is
busy (HTTP 429), missing (404), too slow (timeout) or answers in the wrong
format, the next one is tried. If all fail, the caller gets no value plus a
readable list of reasons, and falls back to rule-based logic, so the app keeps
working without AI ("graceful degradation").
"""

import logging
import os
import time
from dataclasses import dataclass, field
from typing import Any, Callable, List, Optional, Tuple

import requests

logger = logging.getLogger(__name__)

DEFAULT_PROVIDER_ORDER = 'gemini,openrouter'
DEFAULT_OPENROUTER_MODEL = 'z-ai/glm-5.3:free'
DEFAULT_GEMINI_MODEL = 'gemini-flash-lite-latest'


class LLMError(Exception):
    """A provider answered, but not with something we can use."""


@dataclass
class LLMResult:
    value: Any = None                    # whatever `parse` returned for the first good answer
    provider: Optional[str] = None       # e.g. "gemini:gemini-flash-lite-latest"
    errors: List[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return self.value is not None


def configured_providers() -> List[Tuple[str, str]]:
    """(provider, model) pairs to try, in order, skipping providers without an API key."""
    order = [name.strip().lower() for name in os.getenv('AI_PROVIDER', DEFAULT_PROVIDER_ORDER).split(',')]
    pairs = []
    for provider in order:
        if provider == 'gemini' and os.getenv('GEMINI_API_KEY'):
            pairs.append(('gemini', os.getenv('GEMINI_MODEL') or DEFAULT_GEMINI_MODEL))
        elif provider == 'openrouter' and os.getenv('OPENROUTER_API_KEY'):
            models = os.getenv('OPENROUTER_MODEL') or DEFAULT_OPENROUTER_MODEL
            pairs.extend(('openrouter', model.strip()) for model in models.split(',') if model.strip())
    return pairs


def ask_llm(prompt: str, parse: Callable[[str], Any], system: str = 'You respond with JSON only.') -> LLMResult:
    """Send `prompt` to each configured model until `parse(answer)` returns something other than None."""
    result = LLMResult()
    pairs = configured_providers()
    if not pairs:
        result.errors.append('no AI provider is configured')
        return result

    for provider, model in pairs:
        name = f'{provider}:{model}'
        started = time.perf_counter()
        try:
            text = _CALLERS[provider](model, prompt, system)
            value = parse(text)
            if value is None:
                raise LLMError('answer was not in the expected format')
        except LLMError as error:
            reason = str(error)
        except requests.Timeout:
            reason = 'timed out'
        except (requests.RequestException, ValueError, KeyError, IndexError, TypeError) as error:
            reason = f'request failed ({type(error).__name__})'
        else:
            logger.info('LLM answer from %s in %.1fs', name, time.perf_counter() - started)
            result.value, result.provider = value, name
            return result
        logger.warning('LLM %s failed after %.1fs: %s', name, time.perf_counter() - started, reason)
        result.errors.append(f'{provider}: {reason}')
    return result


# ---------------------------------------------------------------- providers

def _limits() -> Tuple[Tuple[float, float], int]:
    read_timeout = float(os.getenv('AI_TIMEOUT', '30'))
    # Reasoning models spend tokens "thinking" before answering; a small limit leaves no room for the answer.
    max_tokens = int(os.getenv('AI_MAX_TOKENS', '2000'))
    return (5.0, read_timeout), max_tokens       # (connect timeout, read timeout)


def _describe_status(status: int) -> str:
    if status == 429:
        return 'rate limited (too many requests)'
    if status in (401, 403):
        return 'API key was rejected'
    if status == 404:
        return 'model not found'
    if status >= 500:
        return f'provider error (HTTP {status})'
    return f'HTTP {status}'


def _call_openrouter(model: str, prompt: str, system: str) -> str:
    timeout, max_tokens = _limits()
    headers = {'Authorization': f"Bearer {os.getenv('OPENROUTER_API_KEY')}", 'Content-Type': 'application/json'}
    if os.getenv('OPENROUTER_APP_URL'):
        headers['HTTP-Referer'] = os.getenv('OPENROUTER_APP_URL')
    if os.getenv('OPENROUTER_APP_NAME'):
        headers['X-Title'] = os.getenv('OPENROUTER_APP_NAME')
    base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1').rstrip('/')

    response = requests.post(
        f'{base_url}/chat/completions',
        headers=headers,
        json={
            'model': model,
            'temperature': 0.2,
            'max_tokens': max_tokens,
            'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': prompt}],
        },
        timeout=timeout,
    )
    if not response.ok:
        raise LLMError(_describe_status(response.status_code))
    choice = (response.json().get('choices') or [{}])[0]
    content = (choice.get('message') or {}).get('content')
    if not content:
        raise LLMError(f"empty answer (finish_reason={choice.get('finish_reason')})")
    return content


def _call_gemini(model: str, prompt: str, system: str) -> str:
    timeout, max_tokens = _limits()
    response = requests.post(
        f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
        params={'key': os.getenv('GEMINI_API_KEY')},
        json={
            'systemInstruction': {'parts': [{'text': system}]},
            'contents': [{'role': 'user', 'parts': [{'text': prompt}]}],
            'generationConfig': {
                'temperature': 0.2,
                'maxOutputTokens': max_tokens,
                'responseMimeType': 'application/json',   # ask Gemini for JSON output directly
            },
        },
        timeout=timeout,
    )
    if not response.ok:
        raise LLMError(_describe_status(response.status_code))
    candidates = response.json().get('candidates') or []
    if not candidates:
        raise LLMError('empty answer (the request may have been blocked)')
    parts = (candidates[0].get('content') or {}).get('parts') or []
    text = ''.join(part.get('text', '') for part in parts)
    if not text.strip():
        raise LLMError('empty answer')
    return text


_CALLERS = {'openrouter': _call_openrouter, 'gemini': _call_gemini}
