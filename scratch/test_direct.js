const mongoose = require('mongoose');

const uri = 'mongodb://ia64744_db_user:UpqDoyYDVQO900ku@ac-knoos6y-shard-00-00.eckhqah.mongodb.net:27017,ac-knoos6y-shard-00-01.eckhqah.mongodb.net:27017,ac-knoos6y-shard-00-02.eckhqah.mongodb.net:27017/biswas_battery_house?ssl=true&replicaSet=atlas-13buxw-shard-0&authSource=admin&retryWrites=true&w=majority';

console.log('Testing direct seedlist MongoDB Atlas connection (No SRV required)...');

mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('DIRECT CONNECTION SUCCESS: Connected to MongoDB Atlas!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('DIRECT CONNECTION FAILURE:', err);
    process.exit(1);
  });
