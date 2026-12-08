const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = "mongodb://localhost:27017/watchlist";

app.use(cors());
app.use(express.json());

const showSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    platform: { type: String, required: true, trim: true },
    episodesWatched: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Episodes watched must be a whole number.",
      },
    },
    status: {
      type: String,
      required: true,
      enum: ["Watching", "Completed", "Plan to Watch"],
      default: "Plan to Watch",
    },
  },
  { timestamps: true }
);

const Show = mongoose.model("Show", showSchema);

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

function handleDatabaseError(res, error) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }

  console.error(error);
  return res.status(500).json({ message: "Something went wrong on the server." });
}

app.get("/api/shows", async (req, res) => {
  try {
    const shows = await Show.find().sort({ createdAt: -1 });
    return res.json(shows);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.post("/api/shows", async (req, res) => {
  try {
    const show = await Show.create(req.body);
    return res.status(201).json(show);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.put("/api/shows/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid show ID." });
  }

  try {
    const show = await Show.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!show) {
      return res.status(404).json({ message: "Show not found." });
    }

    return res.json(show);
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

app.delete("/api/shows/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid show ID." });
  }

  try {
    const show = await Show.findByIdAndDelete(req.params.id);

    if (!show) {
      return res.status(404).json({ message: "Show not found." });
    }

    return res.json({ message: "Show deleted." });
  } catch (error) {
    return handleDatabaseError(res, error);
  }
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }
}

startServer();
