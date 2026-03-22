import time
import sys
import subprocess
import json
import tracemalloc
from typing import Dict, List

class DynamicAnalyzer:
    """Runs code with different input sizes and measures performance"""
    
    def __init__(self, code: str, language: str, timeout: int = 5):
        self.code = code
        self.language = language.lower()
        self.timeout = timeout
        self.results = []
    
    def generate_test_cases(self, max_size: int = 1000) -> List[int]:
        """Generate test input sizes"""
        return [10, 50, 100, 500, 1000]
    
    def execute_python(self, input_size: int) -> Dict:
        """Execute Python code and measure performance"""
        try:
            # Create test environment
            test_code = f"""
import sys
import time
import json
import tracemalloc

{self.code}

tracemalloc.start()
start = time.perf_counter()

# Assume there's a function called 'solve' or 'main'
try:
    result = solve({input_size})
except:
    try:
        result = main({input_size})
    except:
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
            
            # Execute in subprocess
            process = subprocess.Popen(
                [sys.executable, '-c', test_code],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                timeout=self.timeout
            )
            
            stdout, stderr = process.communicate()
            output = json.loads(stdout.decode())
            
            return {
                'input_size': input_size,
                'execution_time': output['time'],
                'memory_peak_mb': output['memory'],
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
        test_sizes = self.generate_test_cases()
        results = []
        
        for size in test_sizes:
            result = self.execute_python(size)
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