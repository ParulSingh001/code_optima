"""
AI optimization suggestions.

The LLM receives the code plus our static-analysis results and must answer
with a JSON array of {priority, suggestion, category}. LLM output is not
guaranteed to follow instructions, so the answer is parsed defensively and
cleaned up. If no AI answer can be used, suggestions are built from the
static-analysis findings instead (rule-based fallback).
"""

import json
import logging
import re
from typing import Dict, List, Optional

from analyzers.llm_client import ask_llm
from analyzers.static_analyzer import SUGGESTIONS

logger = logging.getLogger(__name__)

MAX_SUGGESTIONS = 6
MAX_SUGGESTION_CHARS = 600
PRIORITIES = ('high', 'medium', 'low')
_FALLBACK_CATEGORIES = {
    'nested_loops': 'algorithm',
    'exponential_recursion': 'algorithm',
    'list_front_operation': 'data structure',
}


def parse_suggestions(text: str) -> Optional[List[Dict]]:
    """Turn an LLM answer into a clean list of suggestions, or None if nothing usable is in it."""
    if not isinstance(text, str) or not text.strip():
        return None
    try:
        parsed = json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r'\[[\s\S]*\]', text)       # e.g. the JSON is wrapped in ```json fences
        if not match:
            return None
        try:
            parsed = json.loads(match.group(0))
        except json.JSONDecodeError:
            return None
    if isinstance(parsed, dict):                      # {"suggestions": [...]} is also accepted
        parsed = parsed.get('suggestions')
    if not isinstance(parsed, list):
        return None

    suggestions = []
    for item in parsed:
        if isinstance(item, str):
            item = {'suggestion': item}
        if not isinstance(item, dict):
            continue
        text_value = item.get('suggestion') or item.get('text') or item.get('message')
        if not text_value or not str(text_value).strip():
            continue
        priority = str(item.get('priority', 'medium')).strip().lower()
        suggestions.append({
            'priority': priority if priority in PRIORITIES else 'medium',
            'suggestion': str(text_value).strip()[:MAX_SUGGESTION_CHARS],
            'category': str(item.get('category') or 'optimization').strip()[:40] or 'optimization',
        })
        if len(suggestions) == MAX_SUGGESTIONS:
            break
    return suggestions or None


class AIOptimizer:
    """Generates optimization suggestions with an LLM, falling back to rule-based ones."""

    def __init__(self, code: str, language: str, analysis: Dict):
        self.code = code
        self.language = language
        self.analysis = analysis or {}
        self.last_error: Optional[str] = None
        self.provider_used: Optional[str] = None

    def generate_optimization_suggestions(self) -> List[Dict]:
        result = ask_llm(self._build_prompt(), parse=parse_suggestions)
        if result.ok:
            self.provider_used = result.provider
            return result.value
        self.last_error = ('AI suggestions are unavailable right now (' + '; '.join(result.errors) +
                           '). Showing rule-based suggestions instead.')
        return self.rule_based_suggestions()

    def rule_based_suggestions(self) -> List[Dict]:
        """Suggestions derived from the static-analysis findings."""
        suggestions, seen = [], set()
        for bottleneck in self.analysis.get('bottlenecks') or []:
            text = SUGGESTIONS.get(bottleneck.get('type'))
            if text and text not in seen:
                seen.add(text)
                suggestions.append({
                    'priority': 'high' if bottleneck.get('severity') == 'high' else 'medium',
                    'suggestion': text,
                    'category': _FALLBACK_CATEGORIES.get(bottleneck.get('type'), 'optimization'),
                })
        for text in self.analysis.get('suggestions') or []:
            if isinstance(text, str) and text not in seen:
                seen.add(text)
                suggestions.append({'priority': 'low', 'suggestion': text, 'category': 'maintainability'})
        if not suggestions:
            suggestions.append({'priority': 'low', 'category': 'summary',
                                'suggestion': 'Static analysis found no major performance problems in this code.'})
        return suggestions

    def _build_prompt(self) -> str:
        summary = {
            'time_complexity': (self.analysis.get('time_complexity') or {}).get('estimated_complexity'),
            'space_complexity': (self.analysis.get('space_complexity') or {}).get('estimated_complexity'),
            'bottlenecks': self.analysis.get('bottlenecks') or [],
        }
        return (
            'You are a senior performance engineer reviewing code.\n'
            'Return ONLY valid JSON, no markdown: an array of at most 5 objects with exactly this schema: '
            '[{"priority": "high|medium|low", "suggestion": string, "category": string}].\n'
            'Each suggestion must be specific to this code, concise and actionable '
            '(name the line or construct and say what to change).\n'
            'Example: [{"priority":"high","suggestion":"Replace the inner loop on line 4 with a set lookup '
            'to go from O(n²) to O(n).","category":"algorithm"}]\n\n'
            f'Language: {self.language}\n'
            f'Our static analysis: {json.dumps(summary)}\n\n'
            f'Code:\n{self.code}\n'
        )
