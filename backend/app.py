import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.exceptions import HTTPException
from config import config
import database
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_app(config_name='development', overrides=None):
    """Application factory. `overrides` lets tests change settings, e.g. use a temporary database."""
    app = Flask(__name__)
    app.config.from_object(config.get(config_name, config['default']))
    # SQLite file in Flask's instance/ folder (ignored by git) unless DATABASE_PATH is set.
    app.config['DATABASE_PATH'] = os.getenv('DATABASE_PATH') or os.path.join(app.instance_path, 'codeoptima.db')
    app.config.update(overrides or {})
    database.init_app(app)

    # CORS: only the listed frontends may call this API from a browser.
    # (CORS is enforced by browsers; it does not stop tools like curl.)
    allowed_origins = [origin.strip() for origin in app.config['CORS_ORIGINS'].split(',') if origin.strip()]
    CORS(app, resources={r"/api/*": {"origins": allowed_origins}})
    
    # Register blueprints
    from routes.analysis_routes import analysis_bp
    from routes.history_routes import history_bp
    
    app.register_blueprint(analysis_bp, url_prefix='/api')
    app.register_blueprint(history_bp, url_prefix='/api')
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health():
        return jsonify({
            'status': 'healthy',
            'service': 'CodeOptima API',
            'version': '1.0.0'
        }), 200

    @app.errorhandler(HTTPException)
    def http_error(error):
        """404, 405, 413 ... as JSON instead of Flask's default HTML page."""
        messages = {
            404: 'Endpoint not found.',
            405: f'Method {request.method} is not allowed for this endpoint.',
            413: 'Request body is too large.',
        }
        return jsonify({'status': 'error', 'error': messages.get(error.code, error.description)}), error.code

    @app.errorhandler(Exception)
    def unexpected_error(error):
        """A bug on our side: log the full traceback, but never send internals to the client."""
        logger.exception('Unhandled error on %s %s', request.method, request.path)
        return jsonify({'status': 'error', 'error': 'Internal server error. Please try again.'}), 500

    return app

if __name__ == '__main__':
    env = os.getenv('FLASK_ENV', 'development')
    app = create_app(env)
    
    port = int(os.getenv('PORT', 5000))
    # 127.0.0.1 = reachable only from this computer. This API runs submitted code,
    # so it must not be exposed to the network (0.0.0.0) without a real sandbox.
    host = os.getenv('HOST', '127.0.0.1')
    # Debug mode shows an interactive debugger on errors: opt in explicitly with FLASK_DEBUG=1.
    debug = os.getenv('FLASK_DEBUG') == '1'

    logger.info(f"Starting server in {env} mode on http://{host}:{port} (debug={debug})")
    app.run(debug=debug, host=host, port=port)