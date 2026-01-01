import os
import json
import traceback

from dotenv import load_dotenv
from openai import OpenAI

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Load environment variables
load_dotenv()

# OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# FastAPI app
app = FastAPI(title="TableTop.ai Backend")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
@app.get("/")
def read_root():
    return {
        "message": "Welcome to TableTop.ai 🚀",
        "status": "Backend is running successfully",
    }


@app.get("/health")
def health_check():
    return {
        "service": "TableTop.ai Backend",
        "status": "healthy",
        "version": "0.1.0",
    }


# Request model
class IngredientsRequest(BaseModel):
    ingredients: str
    diet: str
    cuisine: str
    time: str


# AI Recipe Endpoint
@app.post("/ingredients")
def generate_recipe(data: IngredientsRequest):
    prompt = f"""
Return ONLY valid JSON.
DO NOT include markdown.
DO NOT include explanations.
DO NOT include backticks.

The JSON MUST follow this structure exactly:
{{
  "title": "string",
  "time": "string",
  "ingredients": ["string"],
  "steps": ["string"]
}}

User inputs:
Ingredients: {data.ingredients}
Diet: {data.diet}
Cuisine: {data.cuisine}
Time available: {data.time} minutes
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
        )

        raw_text = response.choices[0].message.content
        print("\n=== RAW AI RESPONSE ===\n", raw_text)

        # Clean common markdown artifacts just in case
        cleaned = raw_text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.replace("```json", "").replace("```", "").strip()

        recipe = json.loads(cleaned)

        return {"recipe": recipe}

    except Exception as e:
        print("\n❌ ERROR GENERATING RECIPE")
        traceback.print_exc()

        return {
            "recipe": None,
            "error": "Failed to generate recipe"
        }
