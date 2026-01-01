import "./index.css";
import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  const [health, setHealth] = React.useState(null);
  const [ingredients, setIngredients] = React.useState("");
  const [diet, setDiet] = React.useState("veg");
  const [cuisine, setCuisine] = React.useState("any");
  const [time, setTime] = React.useState("");
  const [recipe, setRecipe] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  // Health check
  React.useEffect(() => {
    fetch("http://127.0.0.1:8000/health")
      .then((res) => res.json())
      .then((data) => setHealth(data))
      .catch((err) => console.error(err));
  }, []);

  // Submit handler
  const handleSubmit = async () => {
    setLoading(true);
    setRecipe(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/ingredients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ingredients,
          diet,
          cuisine,
          time,
        }),
      });

      const data = await response.json();

      // ⏳ Artificial delay (for UX testing only)
      setTimeout(() => {
        setRecipe(data.recipe);
        setLoading(false);
      }, 1200); // 1.2 seconds
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-5xl font-extrabold text-green-600">
            TableTop.ai 🍳
          </h1>
          <p className="text-gray-600 mt-2">
            Your AI-powered cooking companion
          </p>
        </header>

        {/* Input Form */}
        <section>
          <form className="space-y-6">
            {/* Ingredients */}
            <div>
              <label htmlFor="ingredients" className="font-semibold">
                Enter ingredients you have:
              </label>
              <textarea
                id="ingredients"
                rows="4"
                className="w-full mt-2 border rounded p-2"
                placeholder="e.g., rice, tomatoes, onion, garlic"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
              />
            </div>

            {/* Diet */}
            <div>
              <p className="font-semibold mb-1">Diet preference:</p>
              {["veg", "non-veg", "vegan"].map((d) => (
                <label key={d} className="mr-4 capitalize">
                  <input
                    type="radio"
                    name="diet"
                    value={d}
                    checked={diet === d}
                    onChange={(e) => setDiet(e.target.value)}
                  />{" "}
                  {d}
                </label>
              ))}
            </div>

            {/* Cuisine */}
            <div>
              <label className="font-semibold">Cuisine:</label>
              <select
                className="block mt-2 border rounded p-2"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
              >
                <option value="any">Any</option>
                <option value="indian">Indian</option>
                <option value="american">American</option>
                <option value="italian">Italian</option>
              </select>
            </div>

            {/* Time */}
            <div>
              <label className="font-semibold">
                Time available (minutes):
              </label>
              <input
                type="number"
                className="block mt-2 border rounded p-2"
                placeholder="e.g. 30"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>

            {/* Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className={`px-5 py-2 rounded-md transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-black text-white hover:bg-gray-800"
              }`}
            >
              {loading ? "Finding recipes..." : "Find Recipes"}
            </button>
          </form>
        </section>

        {/* Loading Indicator */}
        {loading && (
          <p className="mt-6 text-gray-600 italic">
            🍳 Finding the best recipe for you...
          </p>
        )}

        {/* Recipe Result */}
        {recipe && !loading && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold mb-4">
              🍽️ Suggested Recipe
            </h2>

            <div className="border rounded-lg p-6 bg-gray-50">
              <h3 className="text-lg font-bold">{recipe.title}</h3>
              <p className="text-sm text-gray-600 mb-3">
                ⏱ {recipe.time}
              </p>

              <h4 className="font-semibold mt-4">Ingredients</h4>
              <ul className="list-disc list-inside text-sm">
                {recipe.ingredients.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              <h4 className="font-semibold mt-4">Steps</h4>
              <ol className="list-decimal list-inside text-sm space-y-1">
                {recipe.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* System Status */}
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            System Status
          </h2>

          {health ? (
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
              {JSON.stringify(health, null, 2)}
            </pre>
          ) : (
            <p>Checking backend status...</p>
          )}
        </section>
      </div>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
