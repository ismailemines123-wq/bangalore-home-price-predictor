import os
from flask import Flask, request, jsonify
import util

CLIENT_DIR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'client'))

app = Flask(__name__, static_folder=CLIENT_DIR, static_url_path='')

@app.route('/')
def index():
    return app.send_static_file('app.html')

@app.route('/get_location_names', methods=['GET'])
def get_location_names():
    response = jsonify({
        'locations': util.get_location_names()
    })
    response.headers.add('Access-Control-Allow-Origin', '*')

    return response

@app.route('/predict_home_price', methods=['GET', 'POST'])
def predict_home_price():
    total_sqft = float(request.form['total_sqft'])
    location = request.form['location']
    bhk = int(request.form['bhk'])
    bath = int(request.form['bath'])

    response = jsonify({
        'estimated_price': util.get_estimated_price(location,total_sqft,bhk,bath)
    })
    response.headers.add('Access-Control-Allow-Origin', '*')

    return response

util.load_saved_artifacts()

if __name__ == "__main__":
    print("Starting Python Flask Server For Home Price Prediction...")
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)