const app = require("./app");
const sequelize = require("./config/db");
const db = require("./models");
require('dotenv').config();

const PORT = process.env.PORT || 3000;

// Sync all models (tables)
sequelize.sync() // fixed: using sequelize.sync instead of db.sequelize.sync twice
  .then(() => {
    console.log("✅ Database synced");

    // Start server after DB is ready
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Database sync failed:", err.message);
  });

