import json
import logging
import os
import time
from typing import Dict, List, Optional
import re

import requests

logger = logging.getLogger(__name__)

class AIOptimizer:
    """Uses AI APIs to generate optimization suggestions"""
    
    def __init__(self, code: str, language: str, analysis: Dict):
        self.code = code
        self.language = language
        self.analysis = analysis
        self.openai_key = os.getenv('OPENAI_API_KEY')
        self.anthropic_key = os.getenv('ANTHROPIC_API_KEY')
        self.gemini_key = os.getenv('GEMINI_API_KEY')
        self.openrouter_key = os.getenv('OPENROUTER_API_KEY')
        self.provider = os.getenv('AI_PROVIDER', '').lower().strip()
        self.last_error = None
    
    def generate_optimization_suggestions(self) -> List[Dict]:
        """Generate AI-powered optimization suggestions"""
        ai_suggestions = self._try_ai_suggestions()
        if ai_suggestions:
            return ai_suggestions

        # Fallback to rule-based suggestions
        suggestions = []
        
        time_complexity = self.analysis.get('time_complexity', {})
        est_complexity = time_complexity.get('estimated_complexity', 'O(n)')
        
        if 'O(n²)' in est_complexity or 'O(n³)' in est_complexity:
            suggestions.append({
                'priority': 'high',
                'suggestion': 'Your code has polynomial complexity. Consider using:\n- Hash maps instead of nested loops\n- Divide and conquer algorithms\n- Dynamic programming approaches',
                'category': 'algorithm'
            })
        
        if time_complexity.get('has_recursion'):
            suggestions.append({
                'priority': 'medium',
                'suggestion': 'Recursion detected. Implement memoization to cache results and avoid recomputation.',
                'category': 'optimization'
            })
        
        if 'string' in self.code.lower():
            suggestions.append({
                'priority': 'medium',
                'suggestion': 'String operations found. Use StringBuilder/StringBuffer in Java or use f-strings/format() in Python for better performance.',
                'category': 'datastructure'
            })
        
        if 'sort' in self.code.lower():
            suggestions.append({
                'priority': 'low',
                'suggestion': 'Consider if sorting is necessary. If input is partially sorted, use adaptive algorithms like Timsort.',
                'category': 'algorithm'
            })
        
        return suggestions

    def _try_ai_suggestions(self) -> List[Dict]:
        provider = self._resolve_provider()
        if not provider:
            self.last_error = 'AI provider is not configured.'
            return []

        prompt = self._build_prompt()
        try:
            if provider == 'openai':
                raw_text = self._call_openai(prompt)
            elif provider == 'anthropic':
                raw_text = self._call_anthropic(prompt)
            elif provider == 'gemini':
                raw_text = self._call_gemini(prompt)
            elif provider == 'openrouter':
                raw_text = self._call_openrouter(prompt)
            else:
                return []
            self._log_ai_response(provider, raw_text)
        except requests.exceptions.HTTPError as exc:
            status = exc.response.status_code if exc.response else 'unknown'
            detail = None
            if exc.response is not None:
                try:
                    detail = exc.response.json().get('error', {}).get('message')
                except (ValueError, AttributeError):
                    detail = exc.response.text
            if detail:
                self.last_error = f'AI provider request failed: {provider} (HTTP {status}) {detail}'
            else:
                self.last_error = f'AI provider request failed: {provider} (HTTP {status})'
            logger.exception('AI suggestion generation failed (%s).', provider)
            return []
        except Exception:
            self.last_error = f'AI provider request failed: {provider}'
            logger.exception('AI suggestion generation failed (%s).', provider)
            return []

        suggestions = self._normalize_ai_suggestions(raw_text)
        if not suggestions:
            if not raw_text or not str(raw_text).strip():
                self.last_error = 'AI provider returned an empty response.'
            else:
                self.last_error = 'AI provider returned an invalid response.'
            logger.warning('AI provider response could not be parsed (%s).', provider)
        return suggestions

    def _log_ai_response(self, provider: str, raw_text: str) -> None:
        max_len = int(os.getenv('AI_RESPONSE_LOG_LIMIT', '2000'))
        text = raw_text or ''
        if len(text) > max_len:
            snippet = f"{text[:max_len]}... [truncated, {len(text)} chars]"
        else:
            snippet = text
        logger.info('AI response: provider=%s text=%s', provider, snippet)

    def _log_ai_raw_response(self, provider: str, raw_text: str) -> None:
        max_len = int(os.getenv('AI_RESPONSE_LOG_LIMIT', '2000'))
        text = raw_text or ''
        if len(text) > max_len:
            snippet = f"{text[:max_len]}... [truncated, {len(text)} chars]"
        else:
            snippet = text
        logger.info('AI raw response: provider=%s text=%s', provider, snippet)

    def _resolve_provider(self) -> Optional[str]:
        if self.provider:
            if self.provider == 'openai' and self.openai_key:
                return 'openai'
            if self.provider == 'anthropic' and self.anthropic_key:
                return 'anthropic'
            if self.provider == 'gemini' and self.gemini_key:
                return 'gemini'
            if self.provider == 'openrouter' and self.openrouter_key:
                return 'openrouter'
            return None

        if self.openai_key:
            return 'openai'
        if self.anthropic_key:
            return 'anthropic'
        if self.gemini_key:
            return 'gemini'
        if self.openrouter_key:
            return 'openrouter'
        return None

    def _build_prompt(self) -> str:
        time_complexity = self.analysis.get('time_complexity', {})
        space_complexity = self.analysis.get('space_complexity', {})
        bottlenecks = self.analysis.get('bottlenecks', [])
        analysis_summary = {
            'time_complexity': time_complexity,
            'space_complexity': space_complexity,
            'bottlenecks': bottlenecks,
        }

        return (
            "You are a senior performance engineer. "
            "Return ONLY valid JSON. No markdown, no code fences. "
            "The response MUST be a JSON array of objects with this exact schema: "
            "[{\"priority\": \"high|medium|low\", \"suggestion\": string, \"category\": string}]. "
            "Do not add any extra keys. Keep each suggestion concise and actionable.\n\n"
            "Example output: "
            "[{\"priority\":\"medium\",\"suggestion\":\"Use a hash map to avoid nested loops.\",\"category\":\"algorithm\"}]\n\n"
            f"Language: {self.language}\n"
            f"Static analysis: {json.dumps(analysis_summary)}\n\n"
            "Code:\n"
            f"{self.code}\n"
        )

    def _call_openai(self, prompt: str) -> str:
        model = os.getenv('OPENAI_MODEL', 'gpt-4o-mini')
        logger.info('AI request start: provider=openai model=%s', model)
        start = time.perf_counter()
        response = requests.post(
            'https://api.openai.com/v1/chat/completions',
            headers={
                'Authorization': f'Bearer {self.openai_key}',
                'Content-Type': 'application/json',
            },
            json={
                'model': model,
                'temperature': 0.2,
                'messages': [
                    {
                        'role': 'system',
                        'content': 'You respond with JSON only.',
                    },
                    {
                        'role': 'user',
                        'content': prompt,
                    },
                ],
            },
            timeout=20,
        )
        logger.info('AI request done: provider=openai status=%s duration=%.2fs', response.status_code, time.perf_counter() - start)
        response.raise_for_status()
        data = response.json()
        choice = data.get('choices', [{}])[0]
        message = choice.get('message', {})
        content = message.get('content')
        if content is None:
            finish_reason = choice.get('finish_reason')
            logger.warning('OpenRouter returned empty content (finish_reason=%s).', finish_reason)
            fallback = message.get('reasoning') or choice.get('text') or ''
            return fallback
        return content

    def _call_anthropic(self, prompt: str) -> str:
        model = os.getenv('ANTHROPIC_MODEL', 'claude-3-5-sonnet-20240620')
        logger.info('AI request start: provider=anthropic model=%s', model)
        start = time.perf_counter()
        response = requests.post(
            'https://api.anthropic.com/v1/messages',
            headers={
                'x-api-key': self.anthropic_key,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
            },
            json={
                'model': model,
                'max_tokens': 700,
                'temperature': 0.2,
                'system': 'You respond with JSON only.',
                'messages': [
                    {
                        'role': 'user',
                        'content': prompt,
                    }
                ],
            },
            timeout=20,
        )
        logger.info('AI request done: provider=anthropic status=%s duration=%.2fs', response.status_code, time.perf_counter() - start)
        response.raise_for_status()
        data = response.json()
        return data['content'][0]['text']

    def _call_gemini(self, prompt: str) -> str:
        model = os.getenv('GEMINI_MODEL', 'gemini-1.5-flash')
        logger.info('AI request start: provider=gemini model=%s', model)
        start = time.perf_counter()
        response = requests.post(
            f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
            params={'key': self.gemini_key},
            headers={'Content-Type': 'application/json'},
            json={
                'contents': [
                    {
                        'role': 'user',
                        'parts': [
                            {'text': prompt},
                        ],
                    }
                ],
                'generationConfig': {
                    'temperature': 0.2,
                    'maxOutputTokens': 700,
                },
            },
            timeout=20,
        )
        logger.info('AI request done: provider=gemini status=%s duration=%.2fs', response.status_code, time.perf_counter() - start)
        response.raise_for_status()
        data = response.json()
        return data['candidates'][0]['content']['parts'][0]['text']

    def _call_openrouter(self, prompt: str) -> str:
        model = os.getenv('OPENROUTER_MODEL', 'openai/gpt-4o-mini')
        base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1').rstrip('/')
        app_url = os.getenv('OPENROUTER_APP_URL')
        app_name = os.getenv('OPENROUTER_APP_NAME')
        timeout_seconds = float(os.getenv('OPENROUTER_TIMEOUT', '20'))
        max_tokens = int(os.getenv('OPENROUTER_MAX_TOKENS', '700'))

        headers = {
            'Authorization': f'Bearer {self.openrouter_key}',
            'Content-Type': 'application/json',
        }
        if app_url:
            headers['HTTP-Referer'] = app_url
        if app_name:
            headers['X-Title'] = app_name

        endpoint = f'{base_url}/chat/completions'
        logger.info('AI request start: provider=openrouter model=%s endpoint=%s', model, endpoint)
        start = time.perf_counter()
        response = requests.post(
            endpoint,
            headers=headers,
            json={
                'model': model,
                'temperature': 0.2,
                'max_tokens': max_tokens,
                'messages': [
                    {
                        'role': 'system',
                        'content': 'You respond with JSON only.',
                    },
                    {
                        'role': 'user',
                        'content': prompt,
                    },
                ],
            },
        )
        logger.info('AI request done: provider=openrouter status=%s duration=%.2fs', response.status_code, time.perf_counter() - start)
        if response.status_code == 429:
            self.last_error = 'Rate limit reached. Please try again in a moment.'
            return '[]'
        response.raise_for_status()
        self._log_ai_raw_response('openrouter', response.text)
        data = response.json()
        choice = data.get('choices', [{}])[0]
        message = choice.get('message', {})
        content = message.get('content')
        if content is None:
            finish_reason = choice.get('finish_reason')
            logger.warning('OpenRouter returned empty content (finish_reason=%s).', finish_reason)
            return message.get('reasoning') or choice.get('text') or ''
        return content

    def _normalize_ai_suggestions(self, raw_text: str) -> List[Dict]:
        if raw_text is None:
            return []
        if isinstance(raw_text, bytes):
            try:
                raw_text = raw_text.decode('utf-8')
            except Exception:
                return []
        if not isinstance(raw_text, str) or not raw_text.strip():
            return []

        try:
            parsed = json.loads(raw_text)
        except json.JSONDecodeError:
            match = re.search(r"\[[\s\S]*\]", raw_text)
            if not match:
                return []
            try:
                parsed = json.loads(match.group(0))
            except json.JSONDecodeError:
                return []

        if not isinstance(parsed, list):
            return []

        normalized = []
        allowed_priorities = {'high', 'medium', 'low'}
        for item in parsed:
            if isinstance(item, str):
                suggestion_text = item.strip()
                if not suggestion_text:
                    continue
                normalized.append({
                    'priority': 'medium',
                    'suggestion': suggestion_text,
                    'category': 'optimization',
                })
                continue

            if not isinstance(item, dict):
                continue

            suggestion = item.get('suggestion') or item.get('text') or item.get('message')
            if not suggestion or not str(suggestion).strip():
                continue
            priority = str(item.get('priority', 'medium')).lower()
            if priority not in allowed_priorities:
                priority = 'medium'
            category = str(item.get('category', 'optimization')).strip() or 'optimization'
            normalized.append({
                'priority': priority,
                'suggestion': str(suggestion).strip(),
                'category': category,
            })

        return normalized
    
    def suggest_data_structures(self) -> List[Dict]:
        """Recommend data structures"""
        recommendations = []
        
        if 'search' in self.code.lower() or 'find' in self.code.lower():
            recommendations.append({
                'current': 'Linear search',
                'suggested': 'Hash Set / Hash Map',
                'benefit': 'O(n) → O(1) lookup time',
                'implementation': 'Use set() or dict() in Python, HashSet/HashMap in Java'
            })
        
        if 'queue' in self.code.lower() or 'stack' in self.code.lower():
            recommendations.append({
                'current': 'List-based implementation',
                'suggested': 'collections.deque in Python',
                'benefit': 'Better performance for queue operations',
                'implementation': 'from collections import deque'
            })
        
        return recommendations
    
    def generate_optimized_code(self) -> str:
        """Generate optimized version (template)"""
        # This would call actual AI API in production
        optimized = f"""
# Optimized version of your {self.language} code
# Key optimizations applied:
# 1. Reduced time complexity
# 2. Improved space efficiency
# 3. Better algorithm selection

# Your optimized code would be generated here
# using AI suggestions and pattern matching

{self.code}
"""
        return optimized