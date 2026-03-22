from flask import Blueprint, request, jsonify
from analyzers.static_analyzer import StaticAnalyzer
from analyzers.dynamic_analyzer import DynamicAnalyzer
from analyzers.ai_optimizer import AIOptimizer
import logging

logger = logging.getLogger(__name__)
analysis_bp = Blueprint('analysis', __name__)

@analysis_bp.route('/analyze', methods=['POST'])
def analyze_code():
    """Main endpoint for comprehensive code analysis"""
    try:
        data = request.json
        code = data.get('code', '').strip()
        language = data.get('language', 'python').lower()
        
        if not code:
            return jsonify({'error': 'Code parameter is required'}), 400
        
        if language not in ['python', 'java', 'cpp', 'c++']:
            return jsonify({'error': f'Unsupported language: {language}'}), 400
        
        # Static Analysis
        logger.info(f"Starting static analysis for {language}")
        static = StaticAnalyzer(code, language)
        
        if not static.parse_code():
            return jsonify({"error": f'Failed to parse {language} code'}), 400
        
        static_results = {
            'time_complexity': static.analyze_time_complexity(),
            'space_complexity': static.analyze_space_complexity(),
            'bottlenecks': static.detect_bottlenecks(),
            'suggestions': static.suggest_optimizations()
        }
        
        response_payload = {
            'status': 'success',
            'static_analysis': static_results,
            'dynamic_analysis': {
                'status': 'pending'
            },
            'ai_suggestions': [],
            'ai_status': 'pending'
        }

        return jsonify(response_payload), 200
    
    except Exception as e:
        logger.error(f"Analysis error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@analysis_bp.route('/dynamic', methods=['POST'])
def analyze_dynamic():
    """Manual endpoint for dynamic analysis"""
    try:
        data = request.json
        code = data.get('code', '').strip()
        language = data.get('language', 'python').lower()

        if not code:
            return jsonify({'error': 'Code parameter is required'}), 400

        if language not in ['python', 'java', 'cpp', 'c++']:
            return jsonify({'error': f'Unsupported language: {language}'}), 400

        logger.info("Starting dynamic analysis")
        dynamic = DynamicAnalyzer(code, language)
        dynamic_results = dynamic.execute_all_test_cases()
        empirical_complexity = dynamic.analyze_complexity_from_data(dynamic_results)

        response_payload = {
            'status': 'success',
            'dynamic_analysis': {
                'test_results': dynamic_results,
                'empirical_complexity': empirical_complexity
            }
        }

        if dynamic.last_error:
            response_payload['dynamic_error'] = dynamic.last_error

        return jsonify(response_payload), 200
    except Exception as e:
        logger.error(f"Dynamic analysis error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@analysis_bp.route('/ai', methods=['POST'])
def analyze_ai():
    """Manual endpoint for AI suggestions"""
    try:
        data = request.json
        code = data.get('code', '').strip()
        language = data.get('language', 'python').lower()
        static_analysis = data.get('static_analysis')

        if not code:
            return jsonify({'error': 'Code parameter is required'}), 400

        if language not in ['python', 'java', 'cpp', 'c++']:
            return jsonify({'error': f'Unsupported language: {language}'}), 400

        if not static_analysis:
            static = StaticAnalyzer(code, language)
            if not static.parse_code():
                return jsonify({"error": f'Failed to parse {language} code'}), 400
            static_analysis = {
                'time_complexity': static.analyze_time_complexity(),
                'space_complexity': static.analyze_space_complexity(),
                'bottlenecks': static.detect_bottlenecks(),
                'suggestions': static.suggest_optimizations()
            }

        logger.info("Generating AI suggestions")
        ai = AIOptimizer(code, language, static_analysis)
        ai_suggestions = ai.generate_optimization_suggestions()

        response_payload = {
            'status': 'success',
            'ai_suggestions': ai_suggestions
        }

        if ai.last_error:
            response_payload['ai_error'] = ai.last_error

        return jsonify(response_payload), 200
    except Exception as e:
        logger.error(f"AI analysis error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@analysis_bp.route('/languages', methods=['GET'])
def get_supported_languages():
    """Get list of supported languages"""
    return jsonify({
        'languages': ['python', 'java', 'cpp'],
        'status': 'success'
    }), 200

# Examining backend structure