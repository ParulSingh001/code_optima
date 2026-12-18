"""Known algorithms with known complexities: the analyzer must get these right."""

import textwrap

import pytest

from analyzers.static_analyzer import StaticAnalyzer


def analyze(code, language='python'):
    analyzer = StaticAnalyzer(textwrap.dedent(code), language)
    assert analyzer.parse_code(), analyzer.parse_error
    return analyzer.run_full_analysis()


def time_of(code, language='python'):
    return analyze(code, language)['time_complexity']['estimated_complexity']


def space_of(code, language='python'):
    return analyze(code, language)['space_complexity']['estimated_complexity']


# ----------------------------------------------------------------- Python: time

PYTHON_TIME_CASES = {
    'no loops': ('''
        def add(a, b):
            return a + b
    ''', 'O(1)'),
    'single loop': ('''
        def total(nums):
            s = 0
            for x in nums:
                s += x
            return s
    ''', 'O(n)'),
    'two sequential loops are still linear': ('''
        def f(nums):
            for x in nums:
                print(x)
            for y in nums:
                print(y)
    ''', 'O(n)'),
    'two nested loops': ('''
        def pairs(nums):
            for i in range(len(nums)):
                for j in range(len(nums)):
                    print(i, j)
    ''', 'O(n²)'),
    'three nested loops': ('''
        def three_sum(nums):
            n = len(nums)
            for i in range(n):
                for j in range(i + 1, n):
                    for k in range(j + 1, n):
                        pass
    ''', 'O(n³)'),
    'fixed range loop is constant': ('''
        def f():
            for i in range(10):
                print(i)
    ''', 'O(1)'),
    'iterative binary search': ('''
        def binary_search(arr, target):
            lo, hi = 0, len(arr) - 1
            while lo <= hi:
                mid = (lo + hi) // 2
                if arr[mid] == target:
                    return mid
                if arr[mid] < target:
                    lo = mid + 1
                else:
                    hi = mid - 1
            return -1
    ''', 'O(log n)'),
    'loop with halving inner loop': ('''
        def f(n):
            for i in range(n):
                j = n
                while j > 1:
                    j //= 2
    ''', 'O(n log n)'),
    'recursive binary search (early returns)': ('''
        def search(arr, lo, hi, target):
            if lo > hi:
                return -1
            mid = (lo + hi) // 2
            if arr[mid] == target:
                return mid
            if arr[mid] < target:
                return search(arr, mid + 1, hi, target)
            return search(arr, lo, mid - 1, target)
    ''', 'O(log n)'),
    'naive fibonacci': ('''
        def fib(n):
            if n < 2:
                return n
            return fib(n - 1) + fib(n - 2)
    ''', 'O(2^n)'),
    'memoized fibonacci (dict)': ('''
        def fib(n, memo={}):
            if n in memo:
                return memo[n]
            if n < 2:
                return n
            memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
            return memo[n]
    ''', 'O(n)'),
    'memoized fibonacci (lru_cache)': ('''
        from functools import lru_cache

        @lru_cache(maxsize=None)
        def fib(n):
            if n < 2:
                return n
            return fib(n - 1) + fib(n - 2)
    ''', 'O(n)'),
    'factorial': ('''
        def fact(n):
            if n <= 1:
                return 1
            return n * fact(n - 1)
    ''', 'O(n)'),
    'merge sort': ('''
        def merge_sort(arr):
            if len(arr) <= 1:
                return arr
            mid = len(arr) // 2
            left = merge_sort(arr[:mid])
            right = merge_sort(arr[mid:])
            result = []
            i = j = 0
            while i < len(left) and j < len(right):
                if left[i] < right[j]:
                    result.append(left[i]); i += 1
                else:
                    result.append(right[j]); j += 1
            return result + left[i:] + right[j:]
    ''', 'O(n log n)'),
    'tree traversal': ('''
        def inorder(node):
            if node is None:
                return
            inorder(node.left)
            print(node.val)
            inorder(node.right)
    ''', 'O(n)'),
}


@pytest.mark.parametrize('code,expected', PYTHON_TIME_CASES.values(), ids=PYTHON_TIME_CASES.keys())
def test_python_time_complexity(code, expected):
    assert time_of(code) == expected


# ---------------------------------------------------------------- Python: space

PYTHON_SPACE_CASES = {
    'tuple unpacking is not a collection': ('''
        def f(n):
            lo, hi = 0, n
            return lo + hi
    ''', 'O(1)'),
    'small literal list is constant': ('''
        def f():
            days = [1, 2, 3]
            return days
    ''', 'O(1)'),
    'append inside a loop': ('''
        def evens(nums):
            out = []
            for x in nums:
                out.append(x)
            return out
    ''', 'O(n)'),
    'recursion uses the call stack': ('''
        def fib(n):
            if n < 2:
                return n
            return fib(n - 1) + fib(n - 2)
    ''', 'O(n)'),
    '2D table': ('''
        def grid(n):
            return [[0] * n for _ in range(n)]
    ''', 'O(n²)'),
    'counting with a dict': ('''
        def count(words):
            counts = {}
            for w in words:
                counts[w] = counts.get(w, 0) + 1
            return counts
    ''', 'O(n)'),
}


@pytest.mark.parametrize('code,expected', PYTHON_SPACE_CASES.values(), ids=PYTHON_SPACE_CASES.keys())
def test_python_space_complexity(code, expected):
    assert space_of(code) == expected


# ------------------------------------------------------------ Java / C++: time

C_TIME_CASES = {
    'java sequential loops': ('java', '''
        for (int i = 0; i < n; i++) { a += i; }
        for (int j = 0; j < n; j++) { b += j; }
    ''', 'O(n)'),
    'java nested loops': ('java', '''
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) { sum += i * j; }
        }
    ''', 'O(n²)'),
    'java triple nested loops (used to say O(2^n))': ('java', '''
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                for (int k = 0; k < n; k++) { sum++; }
            }
        }
    ''', 'O(n³)'),
    'nested loops without braces': ('cpp', '''
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                sum++;
    ''', 'O(n²)'),
    'loop words inside comments and strings are ignored': ('java', '''
        // for (int i = 0; i < n; i++) {
        String s = "while (true) {";
        for (int i = 0; i < n; i++) { x++; }
    ''', 'O(n)'),
    'java binary search': ('java', '''
        int search(int[] a, int t) {
            int lo = 0, hi = a.length - 1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (a[mid] == t) return mid;
                if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
            }
            return -1;
        }
    ''', 'O(log n)'),
    'doubling for loop': ('cpp', '''
        for (int i = 1; i < n; i *= 2) { cout << i; }
    ''', 'O(log n)'),
    'fixed bound loop': ('java', '''
        for (int i = 0; i < 10; i++) { System.out.println(i); }
    ''', 'O(1)'),
    'java fibonacci': ('java', '''
        int fib(int n) {
            if (n < 2) return n;
            return fib(n - 1) + fib(n - 2);
        }
    ''', 'O(2^n)'),
    'java recursive binary search': ('java', '''
        int bs(int[] a, int lo, int hi, int t) {
            if (lo > hi) return -1;
            int mid = (lo + hi) / 2;
            if (a[mid] == t) return mid;
            if (a[mid] < t) return bs(a, mid + 1, hi, t);
            return bs(a, lo, mid - 1, t);
        }
    ''', 'O(log n)'),
    'cpp merge sort': ('cpp', '''
        void mergeSort(vector<int>& a, int l, int r) {
            if (l >= r) return;
            int m = l + (r - l) / 2;
            mergeSort(a, l, m);
            mergeSort(a, m + 1, r);
            merge(a, l, m, r);
        }
    ''', 'O(n log n)'),
    'cpp memoized fibonacci': ('cpp', '''
        long long fib(int n) {
            if (n < 2) return n;
            if (dp[n] != -1) return dp[n];
            return dp[n] = fib(n - 1) + fib(n - 2);
        }
    ''', 'O(n)'),
}


@pytest.mark.parametrize('language,code,expected', C_TIME_CASES.values(), ids=C_TIME_CASES.keys())
def test_c_like_time_complexity(language, code, expected):
    assert time_of(code, language) == expected


def test_java_space_new_array():
    assert space_of('int[] a = new int[n];', 'java') == 'O(n)'
    assert space_of('int[][] g = new int[n][m];', 'java') == 'O(n²)'
    assert space_of('int[] a = new int[26];', 'java') == 'O(1)'


# ---------------------------------------------------------- bottlenecks & misc

def test_builtin_sort_is_not_reported_as_a_problem():
    result = analyze('''
        def f(a):
            a.sort()
            return a
    ''')
    assert result['bottlenecks'] == []
    assert result['time_complexity']['estimated_complexity'] == 'O(1)'


def test_nested_loop_bottleneck_points_to_the_outer_loop():
    result = analyze('''
        def f(a):
            x = 1
            for i in a:
                for j in a:
                    for k in a:
                        x += 1
    ''')
    [bottleneck] = result['bottlenecks']
    assert bottleneck['type'] == 'nested_loops'
    assert bottleneck['severity'] == 'high'
    assert result['suggestions']


def test_pop_front_in_loop_is_reported():
    result = analyze('''
        def drain(queue):
            while queue:
                item = queue.pop(0)
    ''')
    assert [b['type'] for b in result['bottlenecks']] == ['list_front_operation']


def test_exponential_recursion_is_reported():
    result = analyze('''
        def fib(n):
            if n < 2:
                return n
            return fib(n - 1) + fib(n - 2)
    ''')
    assert 'exponential_recursion' in [b['type'] for b in result['bottlenecks']]


def test_every_result_explains_itself():
    result = analyze('''
        def f(nums):
            for x in nums:
                print(x)
    ''')
    assert result['time_complexity']['reasons']
    assert result['space_complexity']['reasons']


def test_python_syntax_error_reports_the_line():
    analyzer = StaticAnalyzer('def f(:\n    pass', 'python')
    assert analyzer.parse_code() is False
    assert 'line 1' in analyzer.parse_error


def test_cpp_alias_is_accepted():
    analyzer = StaticAnalyzer('for (int i = 0; i < n; i++) {}', 'c++')
    assert analyzer.parse_code()
    assert analyzer.run_full_analysis()['time_complexity']['estimated_complexity'] == 'O(n)'
