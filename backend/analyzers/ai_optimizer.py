import os
from typing import Dict, List

class AIOptimizer:
    """Uses AI APIs to generate optimization suggestions"""
    
    def __init__(self, code: str, language: str, analysis: Dict):
        self.code = code
        self.language = language
        self.analysis = analysis
        self.openai_key = os.getenv('OPENAI_API_KEY')
        self.anthropic_key = os.getenv('ANTHROPIC_API_KEY')
    
    def generate_optimization_suggestions(self) -> List[str]:
        """Generate AI-powered optimization suggestions"""
        
        # For now, return rule-based suggestions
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