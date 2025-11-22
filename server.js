const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');


const app = express();
app.use(bodyParser.json());
app.use(express.static('public'));

app.post('/recommend', (req, res) => {
  const { ph, nitrogen, potassium, phosphorus, temperature } = req.body;
  const csvPath = path.join(__dirname, 'crop data.csv');
  console.log("Received data:", req.body);
  let closestCrop = null;
  let smallestDifference = Infinity;

  fs.createReadStream(csvPath)
    .pipe(csv())
    .on('data', (row) => {
      const cropPH = parseFloat(row.pH);
      const cropN = parseFloat(row.Nitrogen);
      const cropK = parseFloat(row.Potassium);
      const cropP = parseFloat(row.Phosphorus);
      const cropTemp = parseFloat(row.Temperature);

      // Calculate total difference
      const totalDifference =
        Math.abs(ph - cropPH) +
        Math.abs(nitrogen - cropN) +
        Math.abs(potassium - cropK) +
        Math.abs(phosphorus - cropP) +
        Math.abs(temperature - cropTemp);

      // Keep the crop with the smallest total difference
      if (totalDifference < smallestDifference) {
        smallestDifference = totalDifference;
        closestCrop = row.Crop;
      }
    })
    .on('end', () => {
      if (closestCrop) {
        res.json({ crops: [closestCrop] });
      } else {
        res.json({ crops: [] });
      }
    })
    .on('error', (err) => {
      console.error("CSV Read Error:", err);
      res.status(500).json({ error: "Failed to process CSV" });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});