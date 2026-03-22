import os
import re
from typing import Dict, List
from dotenv import load_dotenv

load_dotenv()

class StaticAnalyzer:
    """Analyzes code using AST and pattern detection"""
    
    def __init__(self, code: str, language: str):
        self.code = code
        self.language = language.lower()
        self.ast = None
        self.functions = []
        self.loops = []
        self.recursion_depth = 0
        
    def parse_code(self) -> bool:
        """Parse code into AST"""
        try:
            if self.language == 'python':
                import ast
                self.ast = ast.parse(self.code)
                return True
            elif self.language in ['java', 'cpp', 'c++']:
                # For Java and C++, use regex-based pattern detection
                return True
            else:
                return False
        except SyntaxError as e:
            print(f"Parse error: {e}")
            return False
    
    def analyze_time_complexity(self) -> dict:
        """Estimate time complexity"""
        if self.language == 'python':
            return self._analyze_python_time_complexity()
        else:
            return self._analyze_regex_time_complexity()
    
    def _analyze_python_time_complexity(self) -> dict:
        """Analyze Python code time complexity"""
        import ast

        loop_info = self._get_python_loop_depth_info()
        max_loop_depth = loop_info['max_depth']

        recursion_info = self._get_python_recursion_info()
        has_recursion = recursion_info['has_recursion']
        recursive_calls = recursion_info['recursive_calls']
        recursion_branching = recursion_info['max_calls_per_function']

        # Estimate complexity based on nesting and recursion branching.
        if max_loop_depth == 0 and not has_recursion:
            complexity = "O(1)"
        elif max_loop_depth == 1 and not has_recursion:
            complexity = "O(n)"
        elif max_loop_depth == 2 and not has_recursion:
            complexity = "O(n²)"
        elif max_loop_depth >= 3 and not has_recursion:
            complexity = f"O(n^{max_loop_depth})"
        elif has_recursion and recursion_branching >= 2:
            complexity = "O(2^n)"
        elif has_recursion:
            complexity = "O(n)"
        else:
            complexity = "O(n)"
        
        return {
            'estimated_complexity': complexity,
            'nested_loops': max_loop_depth,
            'has_recursion': has_recursion,
            'recursive_depth': recursive_calls,
            'confidence': 0.72
        }
    
    def _analyze_regex_time_complexity(self) -> dict:
        """Analyze Java/C++ using regex patterns"""
        import re
        loop_count = len(re.findall(r'(for|while)\s*\(', self.code))
        recursion_count = len(re.findall(r'(\w+)\s*\([^)]*\)\s*\{[^}]*\1\s*\(', self.code))
        
        if loop_count == 0 and recursion_count == 0:
            complexity = "O(1)"
        elif loop_count == 1:
            complexity = "O(n)"
        elif loop_count == 2:
            complexity = "O(n²)"
        elif recursion_count > 0:
            complexity = "O(2^n)"
        else:
            complexity = "O(n)"
        
        return {
            'estimated_complexity': complexity,
            'nested_loops': loop_count,
            'has_recursion': recursion_count > 0,
            'confidence': 0.65
        }
    
    def analyze_space_complexity(self) -> dict:
        """Estimate space complexity"""
        import re
        if self.language == 'python':
            import ast
            variables = len(re.findall(r'^\s*\w+\s*=', self.code, re.MULTILINE))
            alloc_in_loop = False
            has_collection_alloc = False

            class _AllocVisitor(ast.NodeVisitor):
                def __init__(self):
                    self.loop_depth = 0
                    self.alloc_in_loop = False

                def visit_For(self, node):
                    self.loop_depth += 1
                    self.generic_visit(node)
                    self.loop_depth -= 1

                def visit_While(self, node):
                    self.loop_depth += 1
                    self.generic_visit(node)
                    self.loop_depth -= 1

                def visit_ListComp(self, node):
                    if self.loop_depth > 0:
                        self.alloc_in_loop = True
                    self.generic_visit(node)

                def visit_DictComp(self, node):
                    if self.loop_depth > 0:
                        self.alloc_in_loop = True
                    self.generic_visit(node)

                def visit_SetComp(self, node):
                    if self.loop_depth > 0:
                        self.alloc_in_loop = True
                    self.generic_visit(node)

                def visit_Call(self, node):
                    if self.loop_depth > 0 and isinstance(node.func, ast.Attribute):
                        if node.func.attr in {'append', 'add', 'extend', 'update'}:
                            self.alloc_in_loop = True
                    self.generic_visit(node)

            class _CollectionAllocVisitor(ast.NodeVisitor):
                def __init__(self):
                    self.collection_alloc = False

                def visit_List(self, node):
                    if node.elts:
                        self.collection_alloc = True
                    self.generic_visit(node)

                def visit_Tuple(self, node):
                    if node.elts:
                        self.collection_alloc = True
                    self.generic_visit(node)

                def visit_Set(self, node):
                    if node.elts:
                        self.collection_alloc = True
                    self.generic_visit(node)

                def visit_Dict(self, node):
                    if node.keys:
                        self.collection_alloc = True
                    self.generic_visit(node)

                def visit_ListComp(self, node):
                    self.collection_alloc = True
                    self.generic_visit(node)

                def visit_SetComp(self, node):
                    self.collection_alloc = True
                    self.generic_visit(node)

                def visit_DictComp(self, node):
                    self.collection_alloc = True
                    self.generic_visit(node)

                def visit_GeneratorExp(self, node):
                    self.collection_alloc = True
                    self.generic_visit(node)

                def visit_Call(self, node):
                    if isinstance(node.func, ast.Name) and node.func.id in {'list', 'set', 'dict', 'tuple'}:
                        self.collection_alloc = True
                    self.generic_visit(node)

            visitor = _AllocVisitor()
            visitor.visit(self.ast)
            alloc_in_loop = visitor.alloc_in_loop

            collection_visitor = _CollectionAllocVisitor()
            collection_visitor.visit(self.ast)
            has_collection_alloc = collection_visitor.collection_alloc

            loop_info = self._get_python_loop_depth_info()
            max_loop_depth = loop_info['max_depth']

            if max_loop_depth == 0 and not alloc_in_loop and not has_collection_alloc:
                complexity = "O(1)"
            elif alloc_in_loop and max_loop_depth >= 2:
                complexity = "O(n²)"
            elif alloc_in_loop or has_collection_alloc:
                complexity = "O(n)"
            else:
                complexity = "O(1)"
        else:
            complexity = "O(n)"

        return {
            'estimated_complexity': complexity,
            'variable_count': variables if self.language == 'python' else 0,
            'data_structures': 1 if self.language == 'python' else 0
        }
    
    def detect_bottlenecks(self) -> list:
        """Identify performance bottlenecks"""
        import re
        bottlenecks = []

        if self.language == 'python':
            loop_info = self._get_python_loop_depth_info()
            if loop_info['max_depth'] >= 3:
                line = loop_info['deepest_line'] or 1
                bottlenecks.append({
                    'type': 'deeply_nested_loops',
                    'line': line,
                    'severity': 'high',
                    'message': f'Found {loop_info["max_depth"]} nested loops'
                })
        else:
            nested_loop_count = 0
            for i, line in enumerate(self.code.split('\n'), 1):
                if re.search(r'(for|while)\s*\(', line):
                    nested_loop_count += 1
                    if nested_loop_count > 2:
                        bottlenecks.append({
                            'type': 'deeply_nested_loops',
                            'line': i,
                            'severity': 'high',
                            'message': f'Found {nested_loop_count} nested loops'
                        })
        
        # Detect inefficient algorithms
        if 'sort(' in self.code and 'quicksort' not in self.code.lower():
            sort_line = next((i for i, line in enumerate(self.code.split('\n'), 1) if 'sort(' in line), 1)
            bottlenecks.append({
                'type': 'inefficient_sort',
                'line': sort_line,
                'severity': 'medium',
                'message': 'Consider using optimized sorting algorithms'
            })
        
        return bottlenecks
    
    def suggest_optimizations(self) -> list:
        """Suggest optimization strategies"""
        suggestions = []
        
        time_complexity = self.analyze_time_complexity()
        if time_complexity['nested_loops'] > 2:
            suggestions.append('Reduce loop nesting using better algorithms')
        
        if time_complexity['has_recursion']:
            suggestions.append('Consider using memoization or dynamic programming for recursive calls')
        
        if 'substring' in self.code.lower() or 'search' in self.code.lower():
            suggestions.append('Use hash tables or binary search for faster lookups')
        
        if self.code.count('\n') > 100:
            suggestions.append('Consider breaking code into smaller functions')
        
        return suggestions

    def _get_python_loop_depth_info(self) -> dict:
        import ast

        class _LoopDepthVisitor(ast.NodeVisitor):
            def __init__(self):
                self.depth = 0
                self.max_depth = 0
                self.deepest_line = None

            def _enter_loop(self, node):
                self.depth += 1
                if self.depth > self.max_depth:
                    self.max_depth = self.depth
                    self.deepest_line = getattr(node, 'lineno', None)

            def _exit_loop(self):
                self.depth -= 1

            def visit_For(self, node):
                self._enter_loop(node)
                self.generic_visit(node)
                self._exit_loop()

            def visit_While(self, node):
                self._enter_loop(node)
                self.generic_visit(node)
                self._exit_loop()

            def visit_ListComp(self, node):
                self._enter_loop(node)
                self.generic_visit(node)
                self._exit_loop()

            def visit_SetComp(self, node):
                self._enter_loop(node)
                self.generic_visit(node)
                self._exit_loop()

            def visit_DictComp(self, node):
                self._enter_loop(node)
                self.generic_visit(node)
                self._exit_loop()

            def visit_GeneratorExp(self, node):
                self._enter_loop(node)
                self.generic_visit(node)
                self._exit_loop()

        visitor = _LoopDepthVisitor()
        visitor.visit(self.ast)
        return {
            'max_depth': visitor.max_depth,
            'deepest_line': visitor.deepest_line
        }

    def _get_python_recursion_info(self) -> dict:
        import ast
        has_recursion = False
        recursive_calls = 0
        max_calls_per_function = 0

        for node in ast.walk(self.ast):
            if isinstance(node, ast.FunctionDef):
                calls_in_function = 0
                for child in ast.walk(node):
                    if isinstance(child, ast.Call) and isinstance(child.func, ast.Name):
                        if child.func.id == node.name:
                            has_recursion = True
                            recursive_calls += 1
                            calls_in_function += 1
                if calls_in_function > max_calls_per_function:
                    max_calls_per_function = calls_in_function

        return {
            'has_recursion': has_recursion,
            'recursive_calls': recursive_calls,
            'max_calls_per_function': max_calls_per_function,
        }