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
        nested_loops = 0
        has_recursion = False
        recursive_depth = 0
        
        for node in ast.walk(self.ast):
            # Count nested loops
            if isinstance(node, (ast.For, ast.While)):
                nested_loops += 1
            
            # Detect recursion
            if isinstance(node, ast.FunctionDef):
                for child in ast.walk(node):
                    if isinstance(child, ast.Call) and isinstance(child.func, ast.Name):
                        if child.func.id == node.name:
                            has_recursion = True
                            recursive_depth += 1
        
        # Estimate complexity
        if nested_loops == 0 and not has_recursion:
            complexity = "O(1)"
        elif nested_loops == 1 and not has_recursion:
            complexity = "O(n)"
        elif nested_loops == 2:
            complexity = "O(n²)"
        elif nested_loops == 3:
            complexity = "O(n³)"
        elif has_recursion and recursive_depth <= 2:
            complexity = "O(n log n)"
        elif has_recursion:
            complexity = "O(2^n)"
        else:
            complexity = "O(n)"
        
        return {
            'estimated_complexity': complexity,
            'nested_loops': nested_loops,
            'has_recursion': has_recursion,
            'recursive_depth': recursive_depth,
            'confidence': 0.75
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
            variables = len(re.findall(r'^\s*\w+\s*=', self.code, re.MULTILINE))
            arrays = len(re.findall(r'\[\s*\]|\[.*\]', self.code))
            
            if arrays == 0:
                complexity = "O(1)"
            elif arrays == 1:
                complexity = "O(n)"
            else:
                complexity = "O(n²)"
        else:
            complexity = "O(n)"
        
        return {
            'estimated_complexity': complexity,
            'variable_count': variables if self.language == 'python' else 0,
            'data_structures': arrays if self.language == 'python' else 0
        }
    
    def detect_bottlenecks(self) -> list:
        """Identify performance bottlenecks"""
        import re
        bottlenecks = []
        
        # Detect nested loops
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
            bottlenecks.append({
                'type': 'inefficient_sort',
                'line': self.code.find('sort('),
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