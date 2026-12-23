import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from pymongo import MongoClient

load_dotenv()

app = Flask(__name__)
client = MongoClient(os.getenv("MONGO_URL"))
users = client["form_app"]["users"]


@app.route("/")
def hello():
    return jsonify({"message": "Hello, World!"})


@app.route("/api", methods=["GET", "POST"])
def form_data():
    if request.method == "POST":
        data = request.get_json() or request.form
        name = data.get("name")
        password = data.get("password")

        if not name or not password:
            return jsonify({"error": "Name and password are required"}), 400

        users.insert_one({"name": name, "password": password})
        return jsonify({"message": "Saved successfully"}), 201

    names = [{"name": user["name"]} for user in users.find({}, {"name": 1})]
    return jsonify({"users": names})


if __name__ == "__main__":
    app.run(port=8000, host="0.0.0.0", debug=True)
