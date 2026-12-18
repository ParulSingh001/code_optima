"""Runs real code in subprocesses (no AI calls). Takes a few seconds."""

import ast
import textwrap

import pytest

from analyzers.dynamic_analyzer import (
    LIST_EXPRESSION, NUMBER_EXPRESSION, STDIN_EXPRESSION, DynamicAnalyzer,
)


@pytest.fixture(autouse=True)
def no_ai(monkeypatch):
    """Tests must not call a paid API, so hide the keys."""
    for key in ('OPENROUTER_API_KEY', 'GEMINI_API_KEY'):
        monkeypatch.delenv(key, raising=False)


def run(code, timeout=3):
    analyzer = DynamicAnalyzer(textwrap.dedent(code), 'python', timeout=timeout)
    results = analyzer.execute_all_test_cases()
    return analyzer, results, analyzer.analyze_complexity_from_data(results)


def test_linear_function():
    analyzer, results, label = run('''
        def solve(nums):
            total = 0
            for x in nums:
                total += x
            return total
    ''')
    assert all(r['success'] for r in results)
    assert label == 'O(n) / O(n log n)', analyzer.growth_exponent
    assert analyzer.input_source == 'default'


def test_quadratic_function():
    analyzer, _, label = run('''
        def solve(nums):
            count = 0
            for a in nums:
                for b in nums:
                    if a < b:
                        count += 1
            return count
    ''')
    assert label == 'O(n²)', analyzer.growth_exponent


def test_constant_function_is_too_fast_to_measure():
    _, results, label = run('''
        def solve(nums):
            return nums[0]
    ''')
    assert all(r['success'] for r in results)
    assert label.startswith('Too fast')


def test_exponential_function_is_detected():
    _, _, label = run('''
        def solve(n):
            return n if n < 2 else solve(n - 1) + solve(n - 2)
    ''', timeout=2)
    # Either enough sizes were measured to see the huge slope, or it timed out almost at once.
    assert label == 'Exponential or worse' or label.startswith('Too slow')


def test_crash_is_reported_as_failure():
    analyzer, results, label = run('''
        def solve(nums):
            raise ValueError('boom')
    ''')
    assert results[0]['success'] is False
    assert 'ValueError: boom' in analyzer.last_error
    assert label == 'Unable to determine'


def test_stdin_script_is_supported():
    _, results, _ = run('''
        n = int(input())
        nums = list(map(int, input().split()))
        print(sum(nums))
    ''')
    assert results and all(r['success'] for r in results)


def test_code_without_entry_point_explains_what_to_do():
    analyzer, results, _ = run('x = 1 + 2\n')
    assert results == []
    assert 'solve(data)' in analyzer.last_error


def test_user_code_cannot_read_server_secrets(monkeypatch):
    monkeypatch.setenv('OPENROUTER_API_KEY', '')    # empty: keeps the AI call switched off
    monkeypatch.setenv('SUPER_SECRET_TOKEN', 'do-not-leak')
    analyzer, results, _ = run('''
        import os
        def solve(nums):
            if 'SUPER_SECRET_TOKEN' in os.environ or 'OPENROUTER_API_KEY' in os.environ:
                raise RuntimeError('secret visible')
            return len(nums)
    ''')
    assert results[0]['success'], analyzer.last_error


def test_files_written_by_user_code_do_not_stay(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)          # the "server folder" for this test
    _, results, _ = run('''
        def solve(nums):
            with open('leftover.txt', 'w') as f:
                f.write('x')
            return len(nums)
    ''')
    assert results[0]['success']
    assert not (tmp_path / 'leftover.txt').exists()


def test_other_languages_are_not_executed():
    analyzer = DynamicAnalyzer('int main() { return 0; }', 'java')
    assert analyzer.execute_all_test_cases() == []
    assert 'Python' in analyzer.last_error


@pytest.mark.parametrize('code,expected', [
    ('def solve(nums):\n    return len(nums)', LIST_EXPRESSION),
    ('def solve(nums):\n    for x in nums: pass', LIST_EXPRESSION),
    ('def solve(n):\n    return sum(range(n))', NUMBER_EXPRESSION),
    ('def main():\n    print(input())', STDIN_EXPRESSION),
])
def test_default_input_matches_how_the_parameter_is_used(code, expected):
    function = ast.parse(code).body[0]
    mode = 'argument' if function.args.args else 'stdin-function'
    assert DynamicAnalyzer._default_expression(mode, function) == expected


@pytest.mark.parametrize('text,expected', [
    ('{"input_expression": "list(range(n))"}', 'list(range(n))'),
    ('Sure! {"input_expression": "[0] * n"}', '[0] * n'),
    ('{"input_expression": "[1, 2, 3]"}', None),     # does not grow with n
    ('{"input_expression": "list(range(n)"}', None),  # syntax error
    ('not json at all', None),
])
def test_ai_expression_is_validated(text, expected):
    assert DynamicAnalyzer._parse_expression(text) == expected
