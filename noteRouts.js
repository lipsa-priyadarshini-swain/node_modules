import express from "express";
import Note from "../models/Note.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all note routes
router.use(authMiddleware);

// CREATE NOTE
router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Note title is required."
      });
    }

    const note = await Note.create({
      title,
      content,
      user: req.userId
    });

    res.status(201).json({
      message: "Note created successfully.",
      note
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create note.",
      error: error.message
    });
  }
});

// READ ALL NOTES
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.userId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      message: "Notes fetched successfully.",
      notes
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch notes.",
      error: error.message
    });
  }
});

// READ SINGLE NOTE
router.get("/:id", async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        message: "Invalid note ID."
      });
    }

    const note = await Note.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found."
      });
    }

    res.status(200).json({ note });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch note."
    });
  }
});

// UPDATE NOTE
router.put("/:id", async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        message: "Invalid note ID."
      });
    }

    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        message: "Note title cannot be empty."
      });
    }

    const note = await Note.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId
      },
      { title, content },
      {
        new: true,
        runValidators: true
      }
    );

    if (!note) {
      return res.status(404).json({
        message: "Note not found."
      });
    }

    res.status(200).json({
      message: "Note updated successfully.",
      note
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update note.",
      error: error.message
    });
  }
});

// DELETE NOTE
router.delete("/:id", async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        message: "Invalid note ID."
      });
    }

    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found."
      });
    }

    res.status(200).json({
      message: "Note deleted successfully."
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete note.",
      error: error.message
    });
  }
});

export default router;