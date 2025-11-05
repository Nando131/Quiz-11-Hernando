import fs from "fs";
import path from "path";

const dataFile = path.join(process.cwd(), "data", "students.json");

function readData() {
  try {
    const raw = fs.readFileSync(dataFile, "utf8");
    return JSON.parse(raw || "[]");
  } catch (e) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, "[]");
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

export default function handler(req, res) {
  const simulate = req.query.simulate === "1";
  if (simulate) {
    return res.status(500).json({ error: "Simulated server error" });
  }

  if (req.method === "GET") {
    try {
      const students = readData();
      return res.status(200).json(students);
    } catch (err) {
      return res.status(500).json({ error: "Failed to read data" });
    }
  }

  if (req.method === "POST") {
    try {
      const students = readData();
      const { name, age, major } = req.body;

      if (!name) {
        return res.status(400).json({ error: "Name is required" });
      }

      const id = Date.now(); // simple unique id
      const newStudent = { id, name, age: age || null, major: major || "" };
      students.push(newStudent);
      writeData(students);
      return res.status(201).json(newStudent);
    } catch (err) {
      return res.status(500).json({ error: "Failed to save student" });
    }
  }

  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
