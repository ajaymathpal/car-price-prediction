from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd
import numpy as np

app = Flask(__name__)
CORS(app)

model = pickle.load(open("LinearRegressionModel.pkl", "rb"))
car = pd.read_csv("Cleaned_Car_data.csv")

@app.route("/")
def index():
    companies = sorted(car["company"].dropna().unique())
    years = sorted(car["year"].dropna().unique(), reverse=True)
    fuel_types = sorted(car["fuel_type"].dropna().unique())

    return render_template(
        "index.html",
        companies=companies,
        years=years,
        fuel_types=fuel_types
    )

# 🔥 API to get models by company (NO tojson in HTML)
@app.route("/get_models/<company>")
def get_models(company):
    models = car[car["company"] == company]["name"].dropna().unique()
    models = sorted([str(m) for m in models])
    return jsonify(models)

@app.route("/predict", methods=["POST"])
def predict():
    try:
        df = pd.DataFrame(
            [[
                request.form["car_model"],
                request.form["company"],
                int(request.form["year"]),
                int(request.form["kms_driven"]),
                request.form["fuel_type"]
            ]],
            columns=["name", "company", "year", "kms_driven", "fuel_type"]
        )

        price = model.predict(df)[0]

        if price <= 0:
            return jsonify({"price": None})

        return jsonify({"price": round(float(price), 2)})

    except Exception as e:
        print("Prediction error:", e)
        return jsonify({"price": None})

if __name__ == "__main__":
    app.run(debug=True)
