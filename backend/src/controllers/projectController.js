
import mongoose from "mongoose";
import Project from "../models/Project.js";

const allowedStatuses = [
  "Planning",
  "In Progress",
  "Completed",
  "On Hold"
];

const allowedPriorities = ["Low", "Medium", "High"];

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    const { title, description, clientName, status, priority } = req.body;

    if (!title || title.trim().length < 2) {
      return res.status(400).json({
        message: "Project title must contain at least 2 characters."
      });
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid project status." });
    }

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid project priority." });
    }

    const project = await Project.create({
      title: title.trim(),
      description,
      clientName,
      status,
      priority,
      createdBy: req.user._id
    });

    res.status(201).json({
      message: "Project created successfully.",
      project
    });
  } catch (error) {
    res.status(500).json({ message: "Could not create project." });
  }
};

// GET ALL USER PROJECTS
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      createdBy: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: projects.length,
      projects
    });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch projects." });
  }
};

// GET SINGLE PROJECT
export const getProjectById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: "Could not fetch project." });
  }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const { title, description, clientName, status, priority } = req.body;

    if (title !== undefined && title.trim().length < 2) {
      return res.status(400).json({
        message: "Project title must contain at least 2 characters."
      });
    }

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid project status." });
    }

    if (priority !== undefined && !allowedPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid project priority." });
    }

    const updates = {};

    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description;
    if (clientName !== undefined) updates.clientName = clientName;
    if (status !== undefined) updates.status = status;
    if (priority !== undefined) updates.priority = priority;

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user._id
      },
      updates,
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({
      message: "Project updated successfully.",
      project
    });
  } catch (error) {
    res.status(500).json({ message: "Could not update project." });
  }
};

// DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid project ID." });
    }

    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.json({ message: "Project deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Could not delete project." });
  }
};
