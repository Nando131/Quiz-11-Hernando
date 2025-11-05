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
  const { id } = req.query;
  const simulate = req.query.simulate === "1";
  if (simulate) {
    return res.status(500).json({ error: "Simulated server error" });
  }

  if (req.method === "PUT") {
    try {
      const students = readData();
      const idx = students.findIndex((s) => String(s.id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Not found" });

      const { name, age, major } = req.body;
      students[idx] = { ...students[idx], name, age, major };
      writeData(students);
      return res.status(200).json(students[idx]);
    } catch (err) {
      return res.status(500).json({ error: "Failed to update" });
    }
  }

  if (req.method === "DELETE") {
    try {
      const students = readData();
      const idx = students.findIndex((s) => String(s.id) === String(id));
      if (idx === -1) return res.status(404).json({ error: "Not found" });

      const removed = students.splice(idx, 1);
      writeData(students);
      return res.status(200).json({ deleted: removed[0] });
    } catch (err) {
      return res.status(500).json({ error: "Failed to delete" });
    }
  }

  res.setHeader("Allow", ["PUT", "DELETE"]);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
