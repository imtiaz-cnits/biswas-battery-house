const mongoose = require('mongoose');

const nonSrvUri = 'mongodb://ia64744_db_user:UpqDoyYDVQO900ku@ac-knoos6y-shard-00-00.eckhqah.mongodb.net:27017,ac-knoos6y-shard-00-01.eckhqah.mongodb.net:27017,ac-knoos6y-shard-00-02.eckhqah.mongodb.net:27017/biswas_battery_house?ssl=true&replicaSet=atlas-13buxw-shard-0&authSource=admin&retryWrites=true&w=majority';

console.log('Testing connection with ssl=true & authSource=admin...');

mongoose.connect(nonSrvUri, { serverSelectionTimeoutMS: 8000 })
  .then(() => {
    console.log('SUCCESS: Connected to Atlas via SSL seedlist!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Non-SRV SSL Error:', err);
    process.exit(1);
  });
