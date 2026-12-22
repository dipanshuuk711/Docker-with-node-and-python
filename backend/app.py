from flask import Flask, jsonify
from business import get_Data

app = Flask(__name__)

@app.route('/')
def hello():
    return 'Hello From Python Backend'

@app.route('/api', methods=['GET'])
def api():
    data = get_Data()
    
    data = {
        'data': data
    }
    return jsonify(data)

if __name__ == '__main__':
    app.run(port = 8000, host='0.0.0.0', debug=True)