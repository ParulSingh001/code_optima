"""
Dynamic (runtime) analysis: run the user's Python code on growing input sizes
and estimate its complexity from how the running time grows.

How it works
1. Decide HOW the code receives input (the "mode"):
   - argument       : the code defines solve(data) or main(data) -> we call it
   - stdin-function : main() takes no arguments and reads input() -> we feed stdin
   - stdin-script   : no such function, the script reads input()  -> we run the file
2. Decide WHAT the input looks like: one Python expression that uses `n`,
   e.g. "[random.randint(-n, n) for _ in range(n)]". An LLM writes it from the
   code; if no LLM is available (or its answer fails) a simple rule picks one.
3. Run n = 8, 16, 32, ... each in a separate Python process with a timeout,
   timing only the user's code (best of several runs, like `timeit`).
4. Fit a straight line to log(time) against log(n). If time ≈ c · n^k then
   log(time) = log(c) + k · log(n), so the slope of that line is k.
"""

import ast
import json
import logging
import math
import os
import re
import subprocess
import sys
import tempfile
import time
from typing import Dict, List, Optional, Tuple

from analyzers.llm_client import ask_llm, configured_providers

logger = logging.getLogger(__name__)

MIN_N = 8
MAX_N = 65536
MEASURABLE_SECONDS = 0.0005   # below this, timer noise and process overhead dominate
TARGET_POINTS = 5             # measurable sizes we want for the line fit
MAX_EXPRESSION_LENGTH = 300

LIST_EXPRESSION = '[random.randint(-n, n) for _ in range(n)]'
NUMBER_EXPRESSION = 'n'
STDIN_EXPRESSION = "str(n) + '\\n' + ' '.join(str(random.randint(-n, n)) for _ in range(n))"

TIMEOUT_PREFIX = 'Timed out'

# This program runs in a separate Python process. The parent sends it on stdin
# (no length limit, unlike a command-line argument) and reads one JSON line back.
_RUNNER = r'''
import contextlib, io, json, random, sys, time, tracemalloc

config = json.loads(__CONFIG__)
code = compile(config['code'], '<your code>', 'exec')
mode = config['mode']
n = config['n']


def build_input():
    random.seed(n)   # the same n always gets the same input
    return eval(config['expression'], {'random': random, 'n': n})


def run_once(track_memory=False):
    """Run the user's code once; return (seconds, peak bytes). Input building is not timed."""
    data = build_input()
    namespace = {'__name__': '__main__' if mode == 'stdin-script' else 'codeoptima_user'}
    if mode != 'argument':
        sys.stdin = io.StringIO(data if isinstance(data, str) else str(data))
    if mode == 'stdin-script':
        call = lambda: exec(code, namespace)
    else:
        exec(code, namespace)              # defines the functions (not timed)
        entry = namespace[config['entry']]
        call = (lambda: entry(data)) if mode == 'argument' else entry
    if track_memory:
        tracemalloc.start()
    start = time.perf_counter()
    try:
        call()
    except SystemExit as stop:             # sys.exit(0) at the end of a script is a normal finish
        if stop.code not in (0, None):
            raise
    elapsed = time.perf_counter() - start
    peak = 0
    if track_memory:
        peak = tracemalloc.get_traced_memory()[1]
        tracemalloc.stop()
    return elapsed, peak


try:
    with contextlib.redirect_stdout(io.StringIO()):     # hide the user's own prints
        best, total, runs = None, 0.0, 0
        while runs == 0 or (runs < config['repeats'] and total < config['min_total']):
            elapsed, _ = run_once()
            best = elapsed if best is None else min(best, elapsed)
            total += elapsed
            runs += 1
        peak = run_once(track_memory=True)[1] if best < config['memory_check_below'] else None
    result = {'ok': True, 'time': best, 'runs': runs,
              'memory_mb': None if peak is None else peak / 1024 / 1024}
except BaseException as error:
    result = {'ok': False, 'error': f'{type(error).__name__}: {error}'}
print(json.dumps(result))
'''


MEMORY_LIMIT_BYTES = 512 * 1024 * 1024


def _child_environment(work_dir: str) -> Dict[str, str]:
    """Environment variables for the user's code: only what Python needs, never our API keys.

    By default a child process inherits ALL variables of the server, including
    OPENROUTER_API_KEY, so untrusted code could read and leak them.
    """
    env = {'TEMP': work_dir, 'TMP': work_dir, 'TMPDIR': work_dir, 'HOME': work_dir}
    for name in ('SYSTEMROOT', 'SystemRoot', 'WINDIR'):   # Windows cannot start Python without SYSTEMROOT
        if name in os.environ:
            env[name] = os.environ[name]
    return env


def _limit_resources(timeout: float):
    """Linux/macOS only: cap memory and CPU time of the child process (Windows has no `resource` module)."""
    def apply_limits():
        import resource
        resource.setrlimit(resource.RLIMIT_AS, (MEMORY_LIMIT_BYTES, MEMORY_LIMIT_BYTES))
        cpu_seconds = int(timeout) + 1
        resource.setrlimit(resource.RLIMIT_CPU, (cpu_seconds, cpu_seconds))
    return apply_limits


class DynamicAnalyzer:
    """Runs Python code with growing inputs and measures how its running time grows.

    Safety: each run is a separate process with a timeout, no API keys in its
    environment, and an empty temporary working folder. This protects the
    server for local use, but it is NOT a full sandbox: the code can still use
    the network and read files. A public deployment must run it inside a
    container (e.g. Docker with networking disabled and memory/CPU limits).
    """

    def __init__(self, code: str, language: str, timeout: Optional[float] = None):
        self.code = code
        self.language = language.lower()
        self.timeout = timeout or float(os.getenv('EXECUTION_TIMEOUT', '5'))
        self.total_timeout = float(os.getenv('DYNAMIC_TOTAL_TIMEOUT', '30'))
        self.last_error: Optional[str] = None
        self.input_expression: Optional[str] = None
        self.input_source: Optional[str] = None     # 'ai' or 'default'
        self.growth_exponent: Optional[float] = None

    # ------------------------------------------------------------------ public
    def execute_all_test_cases(self) -> List[Dict]:
        """Run the code for n = 8, 16, 32, ... and return one result per size."""
        if self.language != 'python':
            self.last_error = 'Runtime measurement is available for Python code only.'
            return []

        detected = self._detect_mode()
        if detected is None:
            return []
        mode, entry, function = detected

        candidates = []
        ai_expression = self._ai_expression(mode, entry)
        if ai_expression:
            candidates.append((ai_expression, 'ai'))
        candidates.append((self._default_expression(mode, function), 'default'))

        results: List[Dict] = []
        for expression, source in candidates:
            results = self._measure(mode, entry, expression)
            self.input_expression, self.input_source = expression, source
            if results and results[0]['success']:
                break
            if source == 'ai':
                logger.info('AI-generated input failed (%s); retrying with the default input',
                            results[0]['error'] if results else 'no result')

        errors = [r for r in results if not r['success'] and not r['error'].startswith(TIMEOUT_PREFIX)]
        if errors:
            self.last_error = f"Your code raised an error for n={errors[0]['input_size']}: {errors[0]['error']}"
        return results

    def analyze_complexity_from_data(self, results: List[Dict]) -> str:
        """Fit log(time) = k·log(n) + c over the measurable points; k is the growth exponent."""
        points = [(r['input_size'], r['execution_time']) for r in results
                  if r['success'] and r['execution_time'] >= MEASURABLE_SECONDS]

        if len(points) < 2:
            if not results or (not results[0]['success'] and not results[0]['error'].startswith(TIMEOUT_PREFIX)):
                return 'Unable to determine'
            last = results[-1]
            hit_time_limit = (not last['success']) or last['execution_time'] > self.timeout / 4
            if hit_time_limit:
                return 'Too slow to measure (very fast growth, likely exponential)'
            return 'Too fast to measure (likely O(1) or O(log n))'

        xs = [math.log(n) for n, _ in points]
        ys = [math.log(t) for _, t in points]
        mean_x, mean_y = sum(xs) / len(xs), sum(ys) / len(ys)
        slope = (sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys))
                 / sum((x - mean_x) ** 2 for x in xs))
        self.growth_exponent = round(slope, 2)

        if slope < 0.3:
            return 'O(1) / O(log n)'
        if slope < 1.4:
            return 'O(n) / O(n log n)'
        if slope < 2.5:
            return 'O(n²)'
        if slope < 3.5:
            return 'O(n³)'
        return 'Exponential or worse'

    # ------------------------------------------------- how the code takes input
    def _detect_mode(self) -> Optional[Tuple[str, Optional[str], Optional[ast.FunctionDef]]]:
        try:
            tree = ast.parse(self.code)
        except SyntaxError as error:
            self.last_error = f'Python syntax error on line {error.lineno}: {error.msg}'
            return None

        functions = {node.name: node for node in tree.body if isinstance(node, ast.FunctionDef)}
        for name in ('solve', 'main'):
            function = functions.get(name)
            if function:
                takes_argument = bool(function.args.posonlyargs or function.args.args or function.args.vararg)
                return ('argument' if takes_argument else 'stdin-function'), name, function

        reads_stdin = 'sys.stdin' in self.code or any(
            isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'input'
            for node in ast.walk(tree))
        if reads_stdin:
            return 'stdin-script', None, None

        self.last_error = ('Define a function solve(data) (or main(data)) so the code can be run '
                           'with growing input sizes.')
        return None

    @staticmethod
    def _default_expression(mode: str, function: Optional[ast.FunctionDef]) -> str:
        """Rule-based input when no AI is available: a list if the parameter is used like one, else a number."""
        if mode != 'argument':
            return STDIN_EXPRESSION
        params = function.args.posonlyargs + function.args.args
        if not params:
            return LIST_EXPRESSION
        name = params[0].arg

        def is_param(node):
            return isinstance(node, ast.Name) and node.id == name

        for node in ast.walk(function):
            used_as_sequence = (
                (isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
                 and node.func.id in ('len', 'sorted', 'sum', 'max', 'min', 'set', 'list', 'enumerate', 'reversed')
                 and any(is_param(arg) for arg in node.args))
                or (isinstance(node, (ast.For, ast.comprehension)) and is_param(node.iter))
                or (isinstance(node, (ast.Subscript, ast.Attribute)) and is_param(node.value))
            )
            if used_as_sequence:
                return LIST_EXPRESSION
        return NUMBER_EXPRESSION

    # ------------------------------------------------------ AI-written input
    def _ai_expression(self, mode: str, entry: Optional[str]) -> Optional[str]:
        if not configured_providers():
            return None
        if mode == 'argument':
            harness = (f'The harness calls {entry}(data) where data = eval(EXPRESSION) and the variables '
                       f'n (an int, the input size) and random (Python\'s random module) are available.')
        else:
            harness = ('The harness feeds the program\'s standard input with the string produced by '
                       'eval(EXPRESSION); the variables n (an int, the input size) and random '
                       '(Python\'s random module) are available.')
        prompt = (
            'You write input generators for measuring how code performance scales.\n'
            f'{harness}\n'
            'Write EXPRESSION so the input size grows with n (n will be 8, 16, 32, ... up to 65536) '
            'and the input is valid for the code below.\n'
            'Respond with JSON only, no code fences: {"input_expression": "..."}\n'
            f'EXPRESSION must be one Python expression, at most {MAX_EXPRESSION_LENGTH} characters, '
            'no imports, no newlines.\n\n'
            f'Code:\n{self.code}'
        )
        result = ask_llm(prompt, parse=self._parse_expression)
        if not result.ok:
            logger.info('AI input generator unavailable: %s', '; '.join(result.errors))
        return result.value

    @staticmethod
    def _parse_expression(text: Optional[str]) -> Optional[str]:
        """Accept only a short, valid Python expression that uses n."""
        if not text:
            return None
        try:
            data = json.loads(text)
        except json.JSONDecodeError:
            match = re.search(r'\{[\s\S]*\}', text)
            if not match:
                return None
            try:
                data = json.loads(match.group(0))
            except json.JSONDecodeError:
                return None
        expression = data.get('input_expression') if isinstance(data, dict) else None
        if not isinstance(expression, str):
            return None
        expression = expression.strip()
        if not expression or len(expression) > MAX_EXPRESSION_LENGTH:
            return None
        try:
            tree = ast.parse(expression, mode='eval')
        except SyntaxError:
            return None
        if not any(isinstance(node, ast.Name) and node.id == 'n' for node in ast.walk(tree)):
            return None   # the input would not grow with n
        return expression

    # ------------------------------------------------------------- measuring
    def _measure(self, mode: str, entry: Optional[str], expression: str) -> List[Dict]:
        results: List[Dict] = []
        started = time.perf_counter()
        n = MIN_N
        while n <= MAX_N and time.perf_counter() - started < self.total_timeout:
            result = self._run_case(mode, entry, expression, n)
            results.append(result)
            logger.info('Dynamic run: n=%s success=%s time=%s', n, result['success'], result['execution_time'])
            if not result['success']:
                break    # an error or a timeout will not get better with a bigger n
            if result['execution_time'] > self.timeout / 4:
                break    # the next size would most likely time out
            if sum(1 for r in results if r['execution_time'] >= MEASURABLE_SECONDS) >= TARGET_POINTS:
                break    # enough data for the line fit
            # far too fast to measure yet: take bigger steps to save time
            n *= 4 if result['execution_time'] < MEASURABLE_SECONDS / 10 else 2
        return results

    def _run_case(self, mode: str, entry: Optional[str], expression: str, n: int) -> Dict:
        config = {
            'code': self.code, 'mode': mode, 'entry': entry, 'expression': expression, 'n': n,
            # tracemalloc makes code several times slower, so memory is only measured for quick runs
            'repeats': 5, 'min_total': 0.2, 'memory_check_below': self.timeout / 20,
        }
        program = _RUNNER.replace('__CONFIG__', repr(json.dumps(config)))
        failed = {'input_size': n, 'execution_time': None, 'memory_peak_mb': None, 'success': False}
        try:
            # A fresh empty folder per run: files the code creates land there and are deleted afterwards.
            with tempfile.TemporaryDirectory(prefix='codeoptima-run-') as work_dir:
                completed = subprocess.run(
                    # -I = isolated mode: ignore PYTHON* variables, user site-packages and the current folder
                    [sys.executable, '-I', '-X', 'utf8', '-'],
                    input=program,
                    capture_output=True,
                    text=True,
                    encoding='utf-8',
                    timeout=self.timeout,
                    cwd=work_dir,
                    env=_child_environment(work_dir),
                    preexec_fn=_limit_resources(self.timeout) if os.name == 'posix' else None,
                )
        except subprocess.TimeoutExpired:
            return {**failed, 'error': f'{TIMEOUT_PREFIX} after {self.timeout:g}s'}

        lines = (completed.stdout or '').strip().splitlines()
        try:
            output = json.loads(lines[-1])
        except (IndexError, json.JSONDecodeError):
            stderr_lines = (completed.stderr or '').strip().splitlines()
            return {**failed, 'error': stderr_lines[-1] if stderr_lines else 'The program produced no result'}

        if not output.get('ok'):
            return {**failed, 'error': output.get('error', 'Unknown error')}
        return {'input_size': n, 'execution_time': output['time'], 'memory_peak_mb': output['memory_mb'],
                'success': True, 'error': None}
