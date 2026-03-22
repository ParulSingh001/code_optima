import time
import sys
import subprocess
import json
import tracemalloc
import os
import re
import logging
from typing import Dict, List

import requests

logger = logging.getLogger(__name__)

class DynamicAnalyzer:
    """Runs code with different input sizes and measures performance"""
    
    def __init__(self, code: str, language: str, timeout: int = 5):
        self.code = code
        self.language = language.lower()
        self.timeout = timeout
        self.results = []
        self.gemini_api_key = os.getenv('GEMINI_API_KEY')
        self.openrouter_key = os.getenv('OPENROUTER_API_KEY')
        self.max_cases = int(os.getenv('DYNAMIC_MAX_CASES', '8'))
        self.total_timeout = float(os.getenv('DYNAMIC_TOTAL_TIMEOUT', '30'))
        self.last_error = None
    
    def generate_test_cases(self, max_size: int = 1000) -> List[Dict]:
        """Generate test input cases"""
        if self.openrouter_key:
            llm_cases = self._generate_test_cases_with_openrouter(max_size)
            if llm_cases:
                return llm_cases

        if self.gemini_api_key:
            llm_cases = self._generate_test_cases_with_gemini(max_size)
            if llm_cases:
                return llm_cases

        return self._normalize_test_cases([10, 50, 100, 500, 1000])

    def _generate_test_cases_with_gemini(self, max_size: int) -> List[Dict]:
        """Generate test cases using Gemini"""
        prompt = (
            "You are generating test inputs for dynamic analysis. "
            f"Given the {self.language} code below, return only a JSON array of 5 to {self.max_cases} objects. "
            "Schema: [{\"input\": string, \"size\": integer}]. "
            "Rules: size must be between 1 and "
            f"{max_size}. Include a mix of small and large cases. "
            "The input string MUST be the exact raw stdin the program expects, "
            "including line breaks and spaces (use \n for new lines). "
            "Do NOT JSON-encode the input; it must be plain text. "
            "No extra text, no code fences.\n\nCode:\n"
            f"{self.code}"
        )

        try:
            url = (
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"gemini-1.5-flash:generateContent?key={self.gemini_api_key}"
            )
            payload = {
                "contents": [
                    {"parts": [{"text": prompt}]}
                ]
            }
            response = requests.post(url, json=payload, timeout=10)
            if response.status_code == 429:
                self.last_error = 'Rate limit reached. Please try again in a moment.'
                return []
            if not response.ok:
                return []

            data = response.json()
            text = (
                data.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
                .strip()
            )

            cases = self._parse_test_case_text(text, max_size)
            return cases
        except Exception:
            return []

    def _generate_test_cases_with_openrouter(self, max_size: int) -> List[Dict]:
        """Generate test cases using OpenRouter"""
        model = os.getenv('OPENROUTER_MODEL', 'openai/gpt-4o-mini')
        base_url = os.getenv('OPENROUTER_BASE_URL', 'https://openrouter.ai/api/v1').rstrip('/')
        app_url = os.getenv('OPENROUTER_APP_URL')
        app_name = os.getenv('OPENROUTER_APP_NAME')
        timeout_seconds = float(os.getenv('OPENROUTER_TIMEOUT', '20'))

        prompt = (
            "You are generating test inputs for dynamic analysis. "
            f"Given the {self.language} code below, return only a JSON array of 5 to {self.max_cases} objects. "
            "Schema: [{\"input\": string, \"size\": integer}]. "
            "Rules: size must be between 1 and "
            f"{max_size}. Include a mix of small and large cases. "
            "The input string MUST be the exact raw stdin the program expects, "
            "including line breaks and spaces (use \n for new lines). "
            "Do NOT JSON-encode the input; it must be plain text. "
            "No extra text, no code fences.\n\nCode:\n"
            f"{self.code}"
        )

        headers = {
            'Authorization': f'Bearer {self.openrouter_key}',
            'Content-Type': 'application/json',
        }
        if app_url:
            headers['HTTP-Referer'] = app_url
        if app_name:
            headers['X-Title'] = app_name

        endpoint = f'{base_url}/chat/completions'
        logger.info('Dynamic AI request start: provider=openrouter model=%s endpoint=%s', model, endpoint)
        start = time.perf_counter()
        try:
            response = requests.post(
                endpoint,
                headers=headers,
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
                timeout=timeout_seconds,
            )
            logger.info('Dynamic AI request done: provider=openrouter status=%s duration=%.2fs', response.status_code, time.perf_counter() - start)
            if response.status_code == 429:
                self.last_error = 'Rate limit reached. Please try again in a moment.'
                return []
            if not response.ok:
                return []

            data = response.json()
            text = data.get('choices', [{}])[0].get('message', {}).get('content', '').strip()
            return self._parse_test_case_text(text, max_size)
        except Exception:
            return []

    def _parse_test_case_text(self, text: str, max_size: int) -> List[Dict]:
        """Parse LLM output into test case objects"""
        if not text:
            return []

        try:
            values = json.loads(text)
        except json.JSONDecodeError:
            match = re.search(r"\[[^\]]+\]", text)
            if not match:
                return []
            try:
                values = json.loads(match.group(0))
            except json.JSONDecodeError:
                return []

        if not isinstance(values, list):
            return []

        return self._normalize_test_cases(values, max_size)

    def _normalize_test_cases(self, values: List, max_size: int = 1000) -> List[Dict]:
        """Normalize LLM output into a list of input/size dicts"""
        cases = []
        for value in values:
            if len(cases) >= self.max_cases:
                break
            if isinstance(value, dict):
                raw_input_value = value.get('input', '')
                if isinstance(raw_input_value, (list, tuple)):
                    raw_input = ' '.join(str(part) for part in raw_input_value).strip()
                else:
                    raw_input = str(raw_input_value).strip()
                size_value = value.get('size')
                if isinstance(size_value, (int, float)):
                    size = int(size_value)
                else:
                    size = None
            else:
                raw_input = str(value)
                size = int(value) if isinstance(value, (int, float)) else None

            if not raw_input and size is None:
                continue

            if size is None:
                size = min(max_size, max(1, len(raw_input)))
            else:
                size = max(1, min(int(size), max_size))

            cases.append({
                'input': raw_input,
                'size': size
            })

        return cases
    
    def execute_python(self, test_case: Dict) -> Dict:
        """Execute Python code and measure performance"""
        try:
            input_payload = (test_case.get('input') or '').strip()
            input_size = test_case.get('size', 0)
            log_limit = int(os.getenv('DYNAMIC_INPUT_LOG_LIMIT', '500'))
            if input_payload:
                snippet = input_payload[:log_limit]
                if len(input_payload) > log_limit:
                    snippet = f"{snippet}... [truncated, {len(input_payload)} chars]"
                logger.info('Dynamic test input: size=%s input=%s', input_size, snippet)
            else:
                logger.info('Dynamic test input: size=%s input=<empty>', input_size)

            test_code = f"""
import sys
import time
import json
import tracemalloc
import io
import contextlib

user_code = {self.code!r}

tracemalloc.start()
start = time.perf_counter()

user_globals = {{}}
captured_output = io.StringIO()
with contextlib.redirect_stdout(captured_output):
    exec(user_code, user_globals)

    if 'solve' in user_globals or 'main' in user_globals:
        raw_input = sys.stdin.read()

        def _parse_input(raw):
            raw = raw.strip()
            if not raw:
                return None
            try:
                return json.loads(raw)
            except Exception:
                parts = raw.split()
                if len(parts) == 1:
                    try:
                        return int(parts[0])
                    except Exception:
                        return parts[0]
                try:
                    return [int(part) for part in parts]
                except Exception:
                    return parts

        parsed_input = _parse_input(raw_input)
        try:
            if 'solve' in user_globals:
                result = user_globals['solve'](parsed_input)
            else:
                result = user_globals['main'](parsed_input)
        except Exception:
            result = None
    else:
        result = None

end = time.perf_counter()
current, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()

print(json.dumps({{
    'time': end - start,
    'memory': peak / 1024 / 1024,
    'result': str(result)
}}))
"""

            result = subprocess.run(
                [sys.executable, '-c', test_code],
                capture_output=True,
                text=True,
                timeout=self.timeout,
                input=input_payload
            )

            stdout = (result.stdout or '').strip()
            stderr = (result.stderr or '').strip()
            if not stdout:
                raise ValueError(stderr or 'No output produced by test run')

            output = json.loads(stdout)

            return {
                'input_size': input_size,
                'execution_time': output.get('time', 0),
                'memory_peak_mb': output.get('memory', 0),
                'success': True,
                'error': None
            }

        except subprocess.TimeoutExpired:
            return {
                'input_size': input_size,
                'execution_time': self.timeout,
                'memory_peak_mb': 0,
                'success': False,
                'error': 'Execution timeout'
            }
        except Exception as e:
            return {
                'input_size': input_size,
                'execution_time': 0,
                'memory_peak_mb': 0,
                'success': False,
                'error': str(e)
            }
    
    def execute_all_test_cases(self) -> List[Dict]:
        """Run all test cases"""
        test_cases = self.generate_test_cases()
        if self.language != 'python':
            return [
                {
                    'input_size': test_case.get('size'),
                    'execution_time': 0,
                    'memory_peak_mb': 0,
                    'success': False,
                    'error': f'Execution not supported for language: {self.language}'
                }
                for test_case in test_cases
            ]

        results = []
        start = time.perf_counter()
        for test_case in test_cases:
            elapsed = time.perf_counter() - start
            if elapsed >= self.total_timeout:
                logger.warning('Dynamic analysis timed out after %.2fs', elapsed)
                break
            logger.info('Dynamic test case start: size=%s', test_case.get('size'))
            result = self.execute_python(test_case)
            logger.info(
                'Dynamic test case done: size=%s success=%s time=%.4fs',
                test_case.get('size'),
                result.get('success'),
                result.get('execution_time', 0)
            )
            results.append(result)

        return results
    
    def analyze_complexity_from_data(self, results: List[Dict]) -> str:
        """Determine complexity class from empirical data"""
        if len(results) < 2:
            return "Insufficient data"
        
        # Calculate growth ratio
        times = [r['execution_time'] for r in results if r['success']]
        sizes = [r['input_size'] for r in results if r['success']]
        
        if len(times) < 2:
            return "Unable to determine"
        
        # Simple ratio-based detection
        ratio = times[-1] / times[-2] if times[-2] > 0 else 1
        size_ratio = sizes[-1] / sizes[-2] if sizes[-2] > 0 else 1
        
        if ratio < 1.5:
            return "O(1) or O(log n)"
        elif abs(ratio - size_ratio) < 0.5:
            return "O(n)"
        elif abs(ratio - (size_ratio ** 2)) < 1:
            return "O(n²)"
        elif ratio > size_ratio ** 2:
            return "O(2^n) or worse"
        else:
            return "O(n log n)"