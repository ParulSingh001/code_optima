"""
Static complexity analysis: estimates Big-O *without running the code*.

* Python   -> parsed with the standard-library `ast` module (a real parser).
* Java/C++ -> there is no parser for them in the standard library, so we use a
              small scanner: comments and strings are blanked out, then
              brackets are matched to find which loop sits inside which.

The exact Big-O of arbitrary code cannot be computed (that would solve the
halting problem), so every result here is a heuristic. That is why each
result also carries `reasons`: plain-English notes on how it was reached.
"""

import ast
import logging
import re
from dataclasses import dataclass
from typing import List, Optional, Tuple

logger = logging.getLogger(__name__)

LONG_CODE_LINES = 100


# ---------------------------------------------------------------------------
# Cost: one growth rate, e.g. O(n² log n) or O(2^n)
# ---------------------------------------------------------------------------

@dataclass(frozen=True, order=True)
class Cost:
    """n^n_pow * (log n)^log_pow, or 2^n when `exponential` is 1.

    order=True compares the fields left to right, so every exponential cost
    is bigger than every polynomial one, and O(n²) > O(n log n) > O(n).
    """
    exponential: int = 0
    n_pow: int = 0
    log_pow: int = 0

    def times(self, other: 'Cost') -> 'Cost':
        """Cost of doing `other` once per step of `self` (a loop inside a loop)."""
        return Cost(max(self.exponential, other.exponential),
                    self.n_pow + other.n_pow,
                    self.log_pow + other.log_pow)

    def __str__(self) -> str:
        if self.exponential:
            return 'O(2^n)'
        n_part = {0: '', 1: 'n', 2: 'n²', 3: 'n³'}.get(self.n_pow, f'n^{self.n_pow}')
        log_part = {0: '', 1: 'log n'}.get(self.log_pow, f'log^{self.log_pow} n')
        return f"O({' '.join(p for p in (n_part, log_part) if p) or '1'})"


CONSTANT = Cost()
LOG = Cost(log_pow=1)
LINEAR = Cost(n_pow=1)
N_LOG_N = Cost(n_pow=1, log_pow=1)
EXPONENTIAL = Cost(exponential=1)


# ---------------------------------------------------------------------------
# Recursion: the same rules for every language
# ---------------------------------------------------------------------------

@dataclass
class RecursionFacts:
    name: str
    line: int
    call_sites: int            # how many times the function's body names itself
    branching: int             # most self-calls that can run in ONE invocation
    memoized: bool             # results are cached (lru_cache, memo dict, dp table)
    halves_input: bool         # computes a midpoint / divides by 2
    shrinks_by_constant: bool  # calls itself with n-1, n-2, ...
    walks_structure: bool      # calls itself on node.left / node.next ...
    inner_loops: Cost          # cost of the loops inside the function body


def classify_recursion(f: RecursionFacts) -> Tuple[Cost, Cost, str]:
    """Return (time, call-stack space, reason) for one recursive function."""
    if f.memoized:
        return (LINEAR.times(f.inner_loops), LINEAR,
                f"'{f.name}' caches its results (memoization), so each input is solved once")
    if f.walks_structure:
        return (LINEAR, LINEAR,
                f"'{f.name}' visits each node of a tree or linked list once")
    if f.branching >= 2 and f.shrinks_by_constant and not f.halves_input:
        return (EXPONENTIAL, LINEAR,
                f"'{f.name}' calls itself {f.branching} times on an input only slightly "
                f"smaller (n-1, n-2...), so the number of calls doubles at every level")
    if f.branching >= 2:
        return (N_LOG_N, LOG,
                f"'{f.name}' splits the input and recurses on each part (divide and conquer): "
                f"about log n levels with O(n) work per level")
    if f.halves_input:
        return (LOG.times(f.inner_loops), LOG,
                f"'{f.name}' makes one recursive call on half of the input, so it goes about log n calls deep")
    return (LINEAR.times(f.inner_loops), LINEAR,
            f"'{f.name}' makes one recursive call on a smaller input, so it goes about n calls deep")


# ---------------------------------------------------------------------------
# Python helpers (AST based)
# ---------------------------------------------------------------------------

_COPYING_CALLS = {'list', 'set', 'tuple', 'dict', 'sorted', 'frozenset', 'Counter', 'deque'}
_GROWING_METHODS = {'append', 'add', 'extend', 'insert', 'update', 'appendleft', 'setdefault'}
_DICT_FACTORIES = {'dict', 'defaultdict', 'Counter', 'OrderedDict'}
_NEW_SCOPE = (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda, ast.ClassDef)
_LOOPS = (ast.For, ast.AsyncFor, ast.While)


def _int_const(node) -> Optional[int]:
    """Value of an integer literal such as 2 or -1, else None."""
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        inner = _int_const(node.operand)
        return -inner if inner is not None else None
    if isinstance(node, ast.Constant) and type(node.value) is int:
        return node.value
    return None


def _call_name(node) -> Optional[str]:
    if not isinstance(node, ast.Call):
        return None
    if isinstance(node.func, ast.Name):
        return node.func.id
    if isinstance(node.func, ast.Attribute):
        return node.func.attr
    return None


def _is_geometric_step(op, operand) -> bool:
    """True for `* 2`, `// 2`, `>> 1`...: the value is multiplied or divided."""
    value = _int_const(operand)
    if value is None:
        return False
    if isinstance(op, (ast.LShift, ast.RShift)):
        return value >= 1
    return isinstance(op, (ast.Mult, ast.Div, ast.FloorDiv)) and value >= 2


def _is_midpoint(node) -> bool:
    """`(lo + hi) // 2`, `len(a) // 2`, `x >> 1`: dividing by a constant."""
    return (isinstance(node, ast.BinOp)
            and isinstance(node.op, (ast.Div, ast.FloorDiv, ast.RShift))
            and _is_geometric_step(node.op, node.right))


def _walk_own_body(statements):
    """Yield every node of a loop body, but do not go inside nested loops or functions."""
    stack = list(statements)
    while stack:
        node = stack.pop()
        yield node
        if not isinstance(node, _LOOPS + _NEW_SCOPE):
            stack.extend(ast.iter_child_nodes(node))


def _while_is_logarithmic(loop: ast.While) -> bool:
    """`i //= 2`, `i = i * 2` or `mid = (lo + hi) // 2` inside the loop body."""
    for node in _walk_own_body(loop.body):
        if isinstance(node, ast.AugAssign) and _is_geometric_step(node.op, node.value):
            return True
        if isinstance(node, ast.Assign) and isinstance(node.value, ast.BinOp) \
                and _is_geometric_step(node.value.op, node.value.right):
            return True
    return False


def _iteration_factor(iterable) -> Tuple[Cost, Optional[str]]:
    """How many times does `for x in <iterable>` run?"""
    if isinstance(iterable, (ast.List, ast.Tuple, ast.Set)):
        return CONSTANT, 'loops over a fixed literal collection (constant iterations)'
    if (_call_name(iterable) == 'range' and isinstance(iterable.func, ast.Name)
            and iterable.args and all(_int_const(a) is not None for a in iterable.args)):
        return CONSTANT, 'range() with fixed numbers runs a constant number of times'
    return LINEAR, None


def _dict_variable_names(tree) -> set:
    """Names that hold a dictionary, e.g. `counts = {}` or `seen = defaultdict(int)`."""
    names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            value, targets = node.value, node.targets
        elif isinstance(node, ast.AnnAssign) and node.value is not None:
            value, targets = node.value, [node.target]
        else:
            continue
        if isinstance(value, (ast.Dict, ast.DictComp)) or _call_name(value) in _DICT_FACTORIES:
            names.update(t.id for t in targets if isinstance(t, ast.Name))
    return names


class _PythonVisitor(ast.NodeVisitor):
    """One walk over the syntax tree that tracks two things:

    * loop nesting  -> time cost of the most expensive loop nest
    * allocations   -> how much memory grows with the input
    """

    def __init__(self, dict_names: set):
        self.dict_names = dict_names
        self.loop_costs = [CONSTANT]   # stack: combined cost of the loops we are inside
        self.depth = 0
        self.max_depth = 0
        self.time, self.time_line = CONSTANT, None
        self.space, self.space_reason = CONSTANT, None
        self.loop_notes: List[str] = []
        self.front_operations: List[int] = []   # lines with list.pop(0) / insert(0, x) in a loop

    @property
    def here(self) -> Cost:
        return self.loop_costs[-1]

    def _enter_loop(self, node, factor: Cost, note: Optional[str]):
        cost = self.here.times(factor)
        self.loop_costs.append(cost)
        self.depth += 1
        self.max_depth = max(self.max_depth, self.depth)
        if cost > self.time:
            self.time, self.time_line = cost, node.lineno
        if note:
            self.loop_notes.append(f'Line {node.lineno}: {note}')

    def _exit_loop(self):
        self.loop_costs.pop()
        self.depth -= 1

    def _allocation(self, node, cost: Cost, what: str):
        if cost > self.space:
            self.space = cost
            self.space_reason = f'Line {node.lineno}: {what} → {cost}'

    # -- loops ---------------------------------------------------------------
    def visit_For(self, node):
        factor, note = _iteration_factor(node.iter)
        self._enter_loop(node, factor, note)
        self.generic_visit(node)
        self._exit_loop()

    visit_AsyncFor = visit_For

    def visit_While(self, node):
        if _while_is_logarithmic(node):
            factor, note = LOG, 'the loop variable is halved or doubled each step → about log n iterations'
        else:
            factor, note = LINEAR, None
        self._enter_loop(node, factor, note)
        self.generic_visit(node)
        self._exit_loop()

    def _visit_comprehension(self, node):
        for generator in node.generators:
            self._enter_loop(node, *_iteration_factor(generator.iter))
        if not isinstance(node, ast.GeneratorExp):     # generators are lazy: no collection built
            self._allocation(node, self.here, 'a comprehension builds a new collection')
        self.generic_visit(node)
        for _ in node.generators:
            self._exit_loop()

    visit_ListComp = visit_SetComp = visit_DictComp = visit_GeneratorExp = _visit_comprehension

    # -- memory --------------------------------------------------------------
    def visit_BinOp(self, node):
        # [0] * n builds a list of n items
        if isinstance(node.op, ast.Mult) and (isinstance(node.left, ast.List) or isinstance(node.right, ast.List)):
            count = node.right if isinstance(node.left, ast.List) else node.left
            size = CONSTANT if _int_const(count) is not None else LINEAR
            self._allocation(node, self.here.times(size), 'list repetition [x] * n')
        self.generic_visit(node)

    def visit_Subscript(self, node):
        if isinstance(node.slice, ast.Slice) and isinstance(node.ctx, ast.Load):
            self._allocation(node, LINEAR, 'slicing (a[i:j]) copies part of the list')
        self.generic_visit(node)

    def visit_Call(self, node):
        name = _call_name(node)
        if name in _COPYING_CALLS and node.args:
            self._allocation(node, LINEAR, f'{name}(...) builds a new collection')
        if isinstance(node.func, ast.Attribute):
            if name in _GROWING_METHODS:
                self._allocation(node, self.here, f'.{name}() inside a loop grows a collection')
            first_arg_is_zero = bool(node.args) and _int_const(node.args[0]) == 0
            if self.depth and first_arg_is_zero and (
                    (name == 'pop' and len(node.args) == 1) or name == 'insert'):
                self.front_operations.append(node.lineno)
        self.generic_visit(node)

    def _check_dict_growth(self, node, targets):
        for target in targets:
            if (isinstance(target, ast.Subscript) and isinstance(target.value, ast.Name)
                    and target.value.id in self.dict_names):
                self._allocation(node, self.here, f"adding keys to '{target.value.id}' inside a loop")

    def visit_Assign(self, node):
        self._check_dict_growth(node, node.targets)
        self.generic_visit(node)

    def visit_AugAssign(self, node):
        self._check_dict_growth(node, [node.target])
        self.generic_visit(node)


def _is_self_call_checker(name: str):
    def is_self_call(node) -> bool:
        if not isinstance(node, ast.Call):
            return False
        func = node.func
        if isinstance(func, ast.Name):
            return func.id == name
        return (isinstance(func, ast.Attribute) and func.attr == name
                and isinstance(func.value, ast.Name) and func.value.id in ('self', 'cls'))
    return is_self_call


def _count_calls(node, is_self_call) -> int:
    """Self-calls inside `node`; for if/else only the bigger branch counts."""
    if isinstance(node, _NEW_SCOPE):
        return 0   # a nested function's body does not run here
    if isinstance(node, ast.If):
        return (_count_calls(node.test, is_self_call)
                + max(_calls_on_one_path(node.body, is_self_call),
                      _calls_on_one_path(node.orelse, is_self_call)))
    if isinstance(node, ast.IfExp):
        return (_count_calls(node.test, is_self_call)
                + max(_count_calls(node.body, is_self_call), _count_calls(node.orelse, is_self_call)))
    own = 1 if is_self_call(node) else 0
    return own + sum(_count_calls(child, is_self_call) for child in ast.iter_child_nodes(node))


def _calls_on_one_path(statements, is_self_call) -> int:
    """Most self-calls that can run during ONE invocation.

    `if x < mid: return f(left)` + `return f(right)`  -> only one runs -> 1
    `return f(n - 1) + f(n - 2)`                       -> both run     -> 2
    """
    total = 0
    for index, stmt in enumerate(statements):
        ends_with_exit = (isinstance(stmt, ast.If) and stmt.body
                          and isinstance(stmt.body[-1], (ast.Return, ast.Raise)))
        if ends_with_exit:
            # Either the if-body runs and the function exits,
            # or the if is skipped and the else-part plus the rest of the block runs.
            taken = _calls_on_one_path(stmt.body, is_self_call)
            skipped = _calls_on_one_path(stmt.orelse + statements[index + 1:], is_self_call)
            return total + _count_calls(stmt.test, is_self_call) + max(taken, skipped)
        total += _count_calls(stmt, is_self_call)
    return total


def _is_memoized(fn) -> bool:
    for decorator in fn.decorator_list:
        target = decorator.func if isinstance(decorator, ast.Call) else decorator
        name = target.id if isinstance(target, ast.Name) else getattr(target, 'attr', None)
        if name in ('lru_cache', 'cache'):
            return True
    # memo-dict pattern: `if n in memo: return memo[n]` ... `memo[n] = result`
    stored = {target.value.id
              for node in ast.walk(fn) if isinstance(node, ast.Assign)
              for target in node.targets
              if isinstance(target, ast.Subscript) and isinstance(target.value, ast.Name)}
    return any(isinstance(node, ast.Compare)
               and any(isinstance(op, (ast.In, ast.NotIn)) for op in node.ops)
               and any(isinstance(c, ast.Name) and c.id in stored for c in node.comparators)
               for node in ast.walk(fn))


def _python_recursion(tree) -> List[RecursionFacts]:
    facts = []
    for fn in ast.walk(tree):
        if not isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
            continue
        is_self_call = _is_self_call_checker(fn.name)
        calls = [node for node in ast.walk(fn) if is_self_call(node)]
        if not calls:
            continue
        inner = _PythonVisitor(set())
        for stmt in fn.body:
            inner.visit(stmt)
        call_args = [arg for call in calls for arg in call.args]
        facts.append(RecursionFacts(
            name=fn.name,
            line=fn.lineno,
            call_sites=len(calls),
            branching=_calls_on_one_path(fn.body, is_self_call),
            memoized=_is_memoized(fn),
            halves_input=any(_is_midpoint(node) for node in ast.walk(fn)),
            shrinks_by_constant=any(
                isinstance(node, ast.BinOp) and isinstance(node.op, ast.Sub) and _int_const(node.right) is not None
                for arg in call_args for node in ast.walk(arg)),
            walks_structure=all(call.args and isinstance(call.args[0], ast.Attribute) for call in calls),
            inner_loops=inner.time,
        ))
    return facts


# ---------------------------------------------------------------------------
# Java / C++ helpers (text scanner)
# ---------------------------------------------------------------------------

_C_COMMENT_OR_STRING = re.compile(r'//[^\n]*|/\*.*?\*/|"(?:\\.|[^"\\\n])*"|\'(?:\\.|[^\'\\\n])*\'', re.S)
_C_LOOP = re.compile(r'\b(for|while)\s*\(')
_C_DO = re.compile(r'\bdo\s*\{')
_C_FUNCTION = re.compile(
    r'\b([A-Za-z_]\w*)\s*\(([^()]*)\)\s*(?:const\s*)?(?:noexcept\s*)?(?:throws\s+[\w.,\s]+?)?\{')
_C_NOT_FUNCTIONS = {'if', 'for', 'while', 'switch', 'catch', 'synchronized', 'return', 'new', 'else', 'do', 'sizeof', 'try'}
_C_GROWING_CALL = re.compile(r'\.\s*(add|put|push_back|emplace_back|push|offer|insert|append|addLast|addFirst)\s*\(')
_C_FRONT_OPERATION = re.compile(r'\.\s*remove\s*\(\s*0\s*\)|\.\s*erase\s*\(\s*\w+\s*\.\s*begin\s*\(\s*\)\s*\)|\.\s*add\s*\(\s*0\s*,')
_C_HALVING = re.compile(r'(\*|/|<<|>>>?)=\s*\d+|/\s*2\b|>>>?\s*1\b')


def _blank_comments_and_strings(code: str) -> str:
    """Replace comments and string literals with spaces (newlines are kept so line numbers stay correct)."""
    return _C_COMMENT_OR_STRING.sub(lambda m: re.sub(r'[^\n]', ' ', m.group(0)), code)


def _matching_bracket(text: str, open_index: int) -> int:
    open_char = text[open_index]
    close_char = {'(': ')', '{': '}', '[': ']'}[open_char]
    depth = 0
    for i in range(open_index, len(text)):
        if text[i] == open_char:
            depth += 1
        elif text[i] == close_char:
            depth -= 1
            if depth == 0:
                return i
    return len(text) - 1


def _skip_spaces(text: str, i: int) -> int:
    while i < len(text) and text[i].isspace():
        i += 1
    return i


def _statement_end(text: str, pos: int) -> int:
    """Index where the statement starting at `pos` ends (used for loop bodies without braces)."""
    pos = _skip_spaces(text, pos)
    if pos >= len(text):
        return len(text) - 1
    if text[pos] == '{':
        return _matching_bracket(text, pos)
    header = re.match(r'(for|while|if)\s*\(', text[pos:])
    if header:
        close = _matching_bracket(text, pos + header.end() - 1)
        end = _statement_end(text, close + 1)
        if header.group(1) == 'if':
            after = _skip_spaces(text, end + 1)
            if re.match(r'else\b', text[after:]):
                return _statement_end(text, after + 4)
        return end
    semicolon = text.find(';', pos)
    return semicolon if semicolon != -1 else len(text) - 1


def _line_of(text: str, index: int) -> int:
    return text.count('\n', 0, index) + 1


@dataclass
class _CLoop:
    start: int
    body_start: int
    body_end: int
    line: int
    kind: str
    header: str
    factor: Cost = LINEAR
    cost: Cost = LINEAR
    depth: int = 1


def _find_c_loops(text: str) -> List[_CLoop]:
    loops = []
    for match in _C_LOOP.finditer(text):
        open_paren = match.end() - 1
        close_paren = _matching_bracket(text, open_paren)
        body_start = _skip_spaces(text, close_paren + 1)
        if match.group(1) == 'while' and text.startswith(';', body_start):
            continue   # the `while (...);` that closes a do-while, not a new loop
        loops.append(_CLoop(match.start(), body_start, _statement_end(text, body_start),
                            _line_of(text, match.start()), match.group(1),
                            text[open_paren + 1:close_paren]))
    for match in _C_DO.finditer(text):
        brace = match.end() - 1
        loops.append(_CLoop(match.start(), brace, _matching_bracket(text, brace),
                            _line_of(text, match.start()), 'do', ''))
    loops.sort(key=lambda loop: loop.start)
    return loops


def _c_loop_factor(loop: _CLoop, own_body: str) -> Tuple[Cost, Optional[str]]:
    if loop.kind == 'for':
        parts = loop.header.split(';')
        if len(parts) == 3:
            init, condition, update = parts
            if re.search(r'(\*|/|<<|>>>?)=\s*\d+|=\s*\w+\s*[*/]\s*\d+', update):
                return LOG, 'the loop variable is multiplied or divided each step → about log n iterations'
            if (re.fullmatch(r'\s*\w+\s*(<=?|>=?|!=)\s*\d+\s*', condition)
                    and re.search(r'=\s*-?\d+\s*$', init)):
                return CONSTANT, 'loop bounds are fixed numbers → constant iterations'
        return LINEAR, None   # classic counting loop or for-each loop
    if _C_HALVING.search(own_body):
        return LOG, 'the search range is halved each step (midpoint / divide by 2) → about log n iterations'
    return LINEAR, None


def _measure_c_loops(text: str, loops: List[_CLoop]) -> List[str]:
    """Fill in factor, cost and depth of every loop; return notes for unusual loops."""
    notes = []
    for loop in loops:
        inner = [other for other in loops
                 if other is not loop and loop.body_start <= other.start <= loop.body_end]
        own_body = list(text[loop.body_start:loop.body_end + 1])
        for other in inner:   # blank out nested loops so only this loop's own body is checked
            for i in range(other.start - loop.body_start, other.body_end - loop.body_start + 1):
                if 0 <= i < len(own_body):
                    own_body[i] = ' '
        loop.factor, note = _c_loop_factor(loop, ''.join(own_body))
        if note:
            notes.append(f'Line {loop.line}: {note}')
    for loop in loops:   # loops are sorted by position, so parents are measured first
        parents = [other for other in loops
                   if other is not loop and other.body_start <= loop.start <= other.body_end]
        loop.depth = len(parents) + 1
        loop.cost = loop.factor
        for parent in parents:
            loop.cost = loop.cost.times(parent.factor)
    return notes


def _c_recursion(text: str, loops: List[_CLoop]) -> List[RecursionFacts]:
    facts = []
    for match in _C_FUNCTION.finditer(text):
        name = match.group(1)
        if name in _C_NOT_FUNCTIONS:
            continue
        brace = match.end() - 1
        end = _matching_bracket(text, brace)
        body = text[brace + 1:end]
        calls = list(re.finditer(rf'\b{re.escape(name)}\s*\(', body))
        if not calls:
            continue
        after_return = [bool(re.search(r'\breturn\s*$', body[max(0, c.start() - 20):c.start()])) for c in calls]
        args = [body[c.end() - 1:_matching_bracket(body, c.end() - 1) + 1] for c in calls]
        inner_loops = [loop.cost for loop in loops if brace < loop.start < end]
        facts.append(RecursionFacts(
            name=name,
            line=_line_of(text, match.start()),
            call_sites=len(calls),
            # `return f(a)` in different branches: only one of them runs per call
            branching=after_return.count(False) + (1 if any(after_return) else 0),
            memoized=bool(re.search(r'\b(memo|dp|cache)\w*\s*(\[|\.)|containsKey\s*\(', body)),
            halves_input=bool(re.search(r'/\s*2\b|>>>?\s*1\b', body)),
            shrinks_by_constant=any(re.search(r'\w\s*-\s*\d+', a) for a in args),
            walks_structure=all(re.match(r'\(\s*\w+\s*(\.|->)\s*(left|right|next|child\w*)\b', a) for a in args),
            inner_loops=max(inner_loops, default=CONSTANT),
        ))
    return facts


# ---------------------------------------------------------------------------
# Public class used by the API routes
# ---------------------------------------------------------------------------

SUGGESTIONS = {
    'nested_loops': 'Nested loops dominate the running time. If the inner loop searches for a value, '
                    'a hash set or hash map lookup (O(1) on average) can remove a whole level of nesting.',
    'exponential_recursion': 'Cache results with memoization (functools.lru_cache in Python, an array or '
                             'HashMap in Java/C++) or rewrite it bottom-up with dynamic programming to reach O(n).',
    'list_front_operation': 'Use a deque (collections.deque, ArrayDeque, std::deque): adding or removing '
                            'at the front is O(1) instead of O(n).',
}


class StaticAnalyzer:
    """Estimates time/space complexity and finds bottlenecks without running the code."""

    def __init__(self, code: str, language: str):
        self.code = code
        self.language = 'cpp' if language.lower() == 'c++' else language.lower()
        self.tree = None
        self.parse_error: Optional[str] = None
        self._result: Optional[dict] = None

    def parse_code(self) -> bool:
        """Python: build the syntax tree. Java/C++: nothing to parse. Returns False on failure."""
        if self.language == 'python':
            try:
                self.tree = ast.parse(self.code)
                return True
            except SyntaxError as error:
                self.parse_error = f'Python syntax error on line {error.lineno}: {error.msg}'
            except (ValueError, RecursionError) as error:
                self.parse_error = f'Could not parse the code: {error}'
            logger.info('Parse failed: %s', self.parse_error)
            return False
        if self.language in ('java', 'cpp'):
            return True
        self.parse_error = f'Unsupported language: {self.language}'
        return False

    def run_full_analysis(self) -> dict:
        """Run every check once and cache the result (parse_code() must have succeeded)."""
        if self._result is None:
            if self.language == 'python':
                self._result = self._analyze_python()
            else:
                self._result = self._analyze_c_like()
        return self._result

    # Small accessors kept for callers that only need one part.
    def analyze_time_complexity(self) -> dict:
        return self.run_full_analysis()['time_complexity']

    def analyze_space_complexity(self) -> dict:
        return self.run_full_analysis()['space_complexity']

    def detect_bottlenecks(self) -> list:
        return self.run_full_analysis()['bottlenecks']

    def suggest_optimizations(self) -> list:
        return self.run_full_analysis()['suggestions']

    # -- Python --------------------------------------------------------------
    def _analyze_python(self) -> dict:
        visitor = _PythonVisitor(_dict_variable_names(self.tree))
        visitor.visit(self.tree)

        time, time_reasons = visitor.time, list(visitor.loop_notes)
        if visitor.max_depth:
            time_reasons.append(f'Most expensive loop nest starts at line {visitor.time_line} → {visitor.time}')
        space = visitor.space
        space_reasons = [visitor.space_reason] if visitor.space_reason else []

        bottlenecks = []
        if visitor.time.n_pow >= 2:
            bottlenecks.append(self._bottleneck('nested_loops', visitor.time_line, visitor.time))
        for line in visitor.front_operations:
            bottlenecks.append({'type': 'list_front_operation', 'line': line, 'severity': 'medium',
                                'message': 'list.pop(0) / list.insert(0, x) inside a loop shifts every element (O(n) each time)'})

        recursion = _python_recursion(self.tree)
        time, space = self._add_recursion(recursion, time, space, time_reasons, space_reasons, bottlenecks)
        return self._result_dict(time, space, visitor.max_depth, recursion,
                                 time_reasons, space_reasons, bottlenecks, 'python-ast')

    # -- Java / C++ ----------------------------------------------------------
    def _analyze_c_like(self) -> dict:
        text = _blank_comments_and_strings(self.code)
        loops = _find_c_loops(text)
        time_reasons = _measure_c_loops(text, loops)

        worst = max(loops, key=lambda loop: loop.cost, default=None)
        time = worst.cost if worst else CONSTANT
        if worst:
            time_reasons.append(f'Most expensive loop nest reaches line {worst.line} → {time}')

        space, space_reasons = CONSTANT, []

        def allocation(index, cost, what):
            nonlocal space, space_reasons
            if cost > space:
                space, space_reasons = cost, [f'Line {_line_of(text, index)}: {what} → {cost}']

        def loop_cost_at(index):
            return max((l.cost for l in loops if l.body_start <= index <= l.body_end), default=CONSTANT)

        for match in re.finditer(r'\bnew\s+[\w<>]+\s*((?:\[[^\]]*\]\s*)+)', text):
            sizes = re.findall(r'\[([^\]]*)\]', match.group(1))
            variable = sum(1 for size in sizes if size.strip() and not size.strip().isdigit())
            allocation(match.start(), Cost(n_pow=variable), 'new array sized by the input')
        for match in re.finditer(r'\bvector\s*<[^;{]*?>\s*\w+\s*\(([^;]*)\)\s*;', text):
            if not match.group(1).strip().isdigit():
                dimensions = len(re.findall(r'vector\s*<[^()]*?>\s*\w*\s*\(', match.group(0)))
                allocation(match.start(), Cost(n_pow=max(1, dimensions)), 'vector sized by the input')
        for match in _C_GROWING_CALL.finditer(text):
            allocation(match.start(), loop_cost_at(match.start()),
                       f'.{match.group(1)}() inside a loop grows a collection')

        bottlenecks = []
        if worst and worst.cost.n_pow >= 2:
            bottlenecks.append(self._bottleneck('nested_loops', worst.line, worst.cost))
        for match in _C_FRONT_OPERATION.finditer(text):
            if loop_cost_at(match.start()) != CONSTANT:
                bottlenecks.append({'type': 'list_front_operation', 'line': _line_of(text, match.start()),
                                    'severity': 'medium',
                                    'message': 'Removing or inserting at the front of a list/vector inside a loop shifts every element'})

        recursion = _c_recursion(text, loops)
        time, space = self._add_recursion(recursion, time, space, time_reasons, space_reasons, bottlenecks)
        max_depth = max((loop.depth for loop in loops), default=0)
        return self._result_dict(time, space, max_depth, recursion,
                                 time_reasons, space_reasons, bottlenecks, 'pattern-scan')

    # -- shared --------------------------------------------------------------
    @staticmethod
    def _bottleneck(kind: str, line: int, cost: Cost) -> dict:
        return {'type': kind, 'line': line, 'severity': 'high' if cost.n_pow >= 3 else 'medium',
                'message': f'Nested loops starting here cost {cost}'}

    @staticmethod
    def _add_recursion(recursion, time, space, time_reasons, space_reasons, bottlenecks):
        for facts in recursion:
            rec_time, rec_stack, why = classify_recursion(facts)
            time_reasons.append(f'Line {facts.line}: {why} → {rec_time}')
            time = max(time, rec_time)
            if rec_stack > space:
                space = rec_stack
                space_reasons.append(f"Line {facts.line}: each pending call of '{facts.name}' "
                                     f'uses call-stack memory → {rec_stack}')
            if rec_time.exponential:
                bottlenecks.append({'type': 'exponential_recursion', 'line': facts.line, 'severity': 'high',
                                    'message': f"'{facts.name}' solves the same subproblems again and again → O(2^n)"})
        return time, space

    def _result_dict(self, time, space, max_depth, recursion, time_reasons, space_reasons, bottlenecks, method):
        if not time_reasons:
            time_reasons.append('No loops or recursion found → runs in constant time')
        if not space_reasons:
            space_reasons.append('No data structure grows with the input → constant extra memory')

        suggestions = []
        for kind in dict.fromkeys(b['type'] for b in bottlenecks):   # unique, in order
            suggestions.append(SUGGESTIONS[kind])
        if self.code.count('\n') + 1 > LONG_CODE_LINES:
            suggestions.append(f'The code is over {LONG_CODE_LINES} lines; splitting it into smaller '
                               'functions makes it easier to analyze and test.')

        return {
            'time_complexity': {
                'estimated_complexity': str(time),
                'nested_loops': max_depth,
                'has_recursion': bool(recursion),
                'recursive_call_sites': sum(f.call_sites for f in recursion),
                'method': method,
                'reasons': time_reasons,
            },
            'space_complexity': {
                'estimated_complexity': str(space),
                'reasons': space_reasons,
            },
            'bottlenecks': bottlenecks,
            'suggestions': suggestions,
        }
