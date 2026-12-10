// =====================================================
// CAREBRIDGE - IMPORT COIMBATORE HOSPITALS FROM CSV
// =====================================================

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

// MongoDB connection
const MONGODB_URI =
  "mongodb://127.0.0.1:27017/carebridge";

// CSV file path
const CSV_FILE = path.join(
  __dirname,
  "coimbatore_hospitals.csv"
);

// =====================================================
// READ CSV FILE
// =====================================================

function readCSV() {
  return new Promise((resolve, reject) => {

    const records = [];

    if (!fs.existsSync(CSV_FILE)) {
      return reject(
        new Error("CSV file not found: " + CSV_FILE)
      );
    }

    fs.createReadStream(CSV_FILE)
      .pipe(csv())
      .on("data", (row) => {
        records.push(row);
      })
      .on("end", () => {
        resolve(records);
      })
      .on("error", reject);

  });
}

// =====================================================
// IMPORT FUNCTION
// =====================================================

async function importHospitals() {

  try {

    // 1. Connect MongoDB

    await mongoose.connect(MONGODB_URI);

    console.log("MongoDB connected successfully.");

    // 2. Read CSV

    const records = await readCSV();

    console.log(
      "CSV records found:",
      records.length
    );

    if (records.length === 0) {
      throw new Error("CSV file contains no records.");
    }

    // 3. Access existing hospitals collection
    // Uses the collection directly.
    // No duplicate schema or model.

    const hospitalCollection =
      mongoose.connection.collection("hospitals");

    // 4. Convert CSV rows into MongoDB records

    const operations = records.map((row) => {

      const latitude = Number(row.latitude);
      const longitude = Number(row.longitude);

      const id = String(row.id).trim();

      if (
        !id ||
        !row.facility_name ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new Error(
          `Invalid CSV record: ${JSON.stringify(row)}`
        );
      }

      const hospital = {

        // Unique identifier
        osmId: `TN-COIMBATORE-${id}`,

        // Facility information
        name: row.facility_name.trim(),

        type: row.facility_type || "Healthcare Facility",

        address: `Coimbatore, Tamil Nadu, PIN ${row.pincode || ""}`,

        phone: "",

        website: "",

        // GPS coordinates
        latitude,
        longitude,

        // GeoJSON: longitude first, latitude second
        location: {
          type: "Point",
          coordinates: [
            longitude,
            latitude
          ]
        },

        // Additional dataset information
        operator: row.operator || "",

        operatorRaw: row.operator_raw || "",

        facilityCategory: row.facility_type || "",

        ashaVhnTier: row.asha_vhn_tier || "",

        pincode: row.pincode || "",

        openingHours: row.opening_hours || "",

        sourceRecordId: Number(id),

        lastFetched: new Date()

      };

      return {
        updateOne: {
          filter: {
            osmId: hospital.osmId
          },

          update: {
            $set: hospital
          },

          upsert: true
        }
      };

    });

    // 5. Insert or update records

    const result = await hospitalCollection.bulkWrite(
      operations,
      {
        ordered: true
      }
    );

    // 6. Create geospatial index

    await hospitalCollection.createIndex({
      location: "2dsphere"
    });

    // 7. Verify total records

    const total = await hospitalCollection.countDocuments();

    console.log("\n================================");
    console.log("CAREBRIDGE IMPORT SUCCESS");
    console.log("================================");

    console.log("CSV records:", records.length);
    console.log("Inserted:", result.upsertedCount);
    console.log("Updated:", result.modifiedCount);
    console.log("Matched:", result.matchedCount);
    console.log("Total MongoDB records:", total);

    console.log("================================");

  } catch (error) {

    console.error("\nIMPORT FAILED:");
    console.error(error);

    process.exitCode = 1;

  } finally {

    await mongoose.disconnect();

    console.log("MongoDB connection closed.");

  }

}

// =====================================================
// START IMPORT
// =====================================================

importHospitals();